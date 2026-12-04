
import os
import json

from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()


def generate_sql_query(question, dataset_info):

    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise ValueError("GEMINI_API_KEY is missing.")

    client = genai.Client(api_key=api_key)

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
        raise ValueError("Gemini returned an empty response.")

    try:
        result = json.loads(response.text)
    except json.JSONDecodeError:
        raise ValueError("Gemini returned invalid JSON.")

    sql_query = result.get("sql_query")
    explanation = result.get("explanation")

    if not isinstance(sql_query, str):
        raise ValueError("Invalid SQL query response.")

    if not isinstance(explanation, str):
        raise ValueError("Invalid SQL explanation response.")

    return {
        "sql_query": sql_query.strip(),
        "explanation": explanation.strip()
    }
