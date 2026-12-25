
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
                "Primary Gemini SQL generation failed."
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
            "Primary and fallback Gemini SQL generation failed."
        )

        raise


def generate_sql_query(question, dataset_info):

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
You are an expert SQLite SQL developer.

Generate an SQL query for the user's question
using only the uploaded dataset.

DATASET SCHEMA:
{json.dumps(schema, indent=2)}

USER QUESTION:
{question}

RULES:
1. Generate SQLite-compatible SQL.
2. Use only columns present in the dataset schema.
3. Use the correct column names.
4. Generate only SELECT queries.
5. Never generate INSERT, UPDATE, DELETE or DROP.
6. Do not invent columns or tables.
7. Do not generate multiple SQL statements.
8. Use the table name uploaded_data.
9. Do not execute the query.
10. If the question cannot be answered, return an empty SQL query.

Return ONLY valid JSON:

{{
    "sql_query": "SELECT AVG(exam_marks) FROM uploaded_data;",
    "explanation": "This query calculates the average exam marks."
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
            "Gemini returned invalid SQL JSON."
        )

    if not isinstance(result, dict):
        raise ValueError(
            "Gemini returned an invalid SQL response."
        )

    sql_query = result.get("sql_query")
    explanation = result.get("explanation")

    if not isinstance(sql_query, str):
        raise ValueError(
            "Invalid SQL query response."
        )

    if not isinstance(explanation, str):
        raise ValueError(
            "Invalid SQL explanation response."
        )

    return {
        "sql_query": sql_query.strip(),
        "explanation": explanation.strip()
    }
