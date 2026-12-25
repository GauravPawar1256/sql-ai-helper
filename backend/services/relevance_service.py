
import os
import json
import logging

from dotenv import load_dotenv
from google import genai
from google.genai import types
from google.genai.errors import APIError

load_dotenv()

logger = logging.getLogger(__name__)


def generate_gemini_response(client, prompt):

    primary_model = os.getenv(
        "GEMINI_MODEL",
        "gemini-3.5-flash-lite"
    ).strip()

    fallback_model = os.getenv(
        "GEMINI_FALLBACK_MODEL",
        "gemini-3.8-flash"
    ).strip()

    config = types.GenerateContentConfig(
        response_mime_type="application/json",
        temperature=0
    )

    # Function to call a selected model
    def call_model(model):

        response = client.models.generate_content(
            model=model,
            contents=prompt,
            config=config
        )

        if not response.text:
            raise ValueError(
                "Gemini returned an empty response."
            )

        return response.text

    # Step 1: Try primary Gemini model
    try:

        return call_model(primary_model)

    except APIError as exc:

        # Only use fallback for temporary server errors
        if exc.code != 503:
            logger.exception(
                "Primary Gemini relevance request failed."
            )
            raise

        if not fallback_model or fallback_model == primary_model:
            raise

        logger.warning(
            "Primary Gemini model %s returned 503. "
            "Trying fallback model %s.",
            primary_model,
            fallback_model
        )

    # Step 2: Try fallback Gemini model
    try:

        return call_model(fallback_model)

    except Exception:

        logger.exception(
            "Primary and fallback Gemini relevance requests failed."
        )

        raise


def check_question_relevance(question, dataset_info):

    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise ValueError(
            "GEMINI_API_KEY is missing."
        )

    client = genai.Client(
        api_key=api_key
    )

    schema = {
        "columns": dataset_info["columns"],
        "data_types": dataset_info["data_types"]
    }

    prompt = f"""
You are an expert data analyst.

Your task is to check whether the user's question
can be answered using the uploaded dataset.

DATASET SCHEMA:
{json.dumps(schema, indent=2)}

USER QUESTION:
{question}

RULES:
1. Check whether the question is related to the dataset.
2. Check whether the required columns exist.
3. Do not invent columns.
4. If the required information is unavailable,
   mark the question as irrelevant.
5. If the question can be answered, mark it relevant.
6. Return only valid JSON.

Return this JSON structure:

{{
    "relevant": true,
    "message": "The question can be answered using the dataset.",
    "missing_columns": []
}}
"""

    response_text = generate_gemini_response(
        client,
        prompt
    )

    try:

        result = json.loads(response_text)

    except json.JSONDecodeError:

        raise ValueError(
            "Gemini returned invalid relevance JSON."
        )

    if not isinstance(result, dict):
        raise ValueError(
            "Gemini returned an invalid relevance response."
        )

    relevant = result.get("relevant")
    message = result.get("message")
    missing_columns = result.get("missing_columns")

    if not isinstance(relevant, bool):
        raise ValueError(
            "Invalid relevance response."
        )

    if not isinstance(message, str):
        raise ValueError(
            "Invalid relevance message."
        )

    if not isinstance(missing_columns, list):
        raise ValueError(
            "Invalid missing columns response."
        )

    return {
        "relevant": relevant,
        "message": message,
        "missing_columns": missing_columns
    }
