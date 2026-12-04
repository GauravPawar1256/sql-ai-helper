
import os
import json

from dotenv import load_dotenv
from google import genai
from google.genai import types


load_dotenv()


def check_question_relevance(question, dataset_info):

    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise ValueError(
            "GEMINI_API_KEY is missing from the .env file."
        )

    client = genai.Client(api_key=api_key)

    schema = {
        "columns": dataset_info["columns"],
        "data_types": dataset_info["data_types"]
    }

    prompt = f"""
You are the dataset relevance checker for QueryAI.

Your job is to determine whether a user's question
can be answered using the uploaded dataset.

DATASET SCHEMA:
{json.dumps(schema, indent=2)}

USER QUESTION:
{question}

RULES:
1. Check whether the question relates to the dataset.
2. Check whether all required columns are available.
3. Check whether the requested calculation is possible.
4. Never invent columns or information.
5. If the question is unrelated, relevant must be false.
6. If required columns are missing, relevant must be false.
7. If the question is ambiguous, relevant must be false
   and ask the user to clarify.
8. Do not generate SQL.
9. Do not invent dataset values.

Return only JSON using exactly this structure:

{{
    "relevant": true,
    "message": "The question matches the dataset.",
    "missing_columns": []
}}

For an unrelated or unsupported question, return relevant=false
and explain the reason in message.

For an ambiguous question, return relevant=false
and ask for clarification in message.
"""

    response = client.models.generate_content(
        model=os.getenv(
            "GEMINI_MODEL",
            "gemini-3.5-flash-lite"
        ),
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0
        )
    )

    if not response.text:
        raise ValueError(
            "Gemini returned an empty response."
        )

    try:
        result = json.loads(response.text)
    except json.JSONDecodeError:
        raise ValueError(
            "Gemini returned an invalid JSON response."
        )

    if not isinstance(result.get("relevant"), bool):
        raise ValueError(
            "Invalid relevance response from Gemini."
        )

    if not isinstance(result.get("message"), str):
        raise ValueError(
            "Invalid message in Gemini response."
        )

    if not isinstance(result.get("missing_columns"), list):
        raise ValueError(
            "Invalid missing_columns in Gemini response."
        )

    return result
