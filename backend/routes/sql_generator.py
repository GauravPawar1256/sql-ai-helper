
import logging

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from google.genai.errors import APIError

from routes.upload import (
    get_current_dataset,
    get_current_dataset_info
)

from services.relevance_service import check_question_relevance
from services.sql_generator import generate_sql_query
from services.sql_validator import validate_sql_query
from services.sql_executor import execute_sql_query


logger = logging.getLogger(__name__)

router = APIRouter()


class SQLQuestionRequest(BaseModel):
    question: str = Field(
        min_length=1,
        max_length=2000
    )


@router.post("/generate-sql")
def generate_sql(request: SQLQuestionRequest):

    question = request.question.strip()

    # Validate question
    if not question:
        raise HTTPException(
            status_code=400,
            detail="Please enter a question."
        )

    # Step 1: Get uploaded dataset
    df = get_current_dataset()
    dataset_info = get_current_dataset_info()

    if df is None or dataset_info is None:
        raise HTTPException(
            status_code=404,
            detail="Please upload a dataset first."
        )

    try:

        # Step 2: Check question relevance
        relevance = check_question_relevance(
            question,
            dataset_info
        )

        if not relevance["relevant"]:

            return {
                "success": True,
                "relevant": False,
                "message": relevance["message"],
                "missing_columns": relevance["missing_columns"],
                "sql_query": None,
                "explanation": None,
                "validation": None,
                "execution": None
            }

        # Step 3: Generate SQL using Gemini
        generated = generate_sql_query(
            question,
            dataset_info
        )

        sql_query = generated["sql_query"]

        if not sql_query:

            return {
                "success": True,
                "relevant": True,
                "message": "Unable to generate SQL for this question.",
                "sql_query": None,
                "explanation": None,
                "validation": None,
                "execution": None
            }

        # Step 4: Validate generated SQL
        validation = validate_sql_query(
            sql_query,
            dataset_info
        )

        if not validation["valid"]:

            return {
                "success": True,
                "relevant": True,
                "message": "Generated SQL failed validation.",
                "sql_query": None,
                "explanation": None,
                "validation": {
                    "valid": False,
                    "message": validation["message"]
                },
                "execution": None
            }

        # Step 5: Execute validated SQL
        execution = execute_sql_query(
            sql_query,
            df
        )

        # Step 6: Return complete response
        return {
            "success": True,
            "relevant": True,
            "question": question,

            "sql_query": sql_query,

            "explanation": generated["explanation"],

            "validation": {
                "valid": True,
                "message": validation["message"]
            },

            "execution": {
                "success": execution["success"],
                "columns": execution["columns"],
                "rows": execution["rows"],
                "row_count": execution["row_count"],
                "truncated": execution["truncated"],
                "message": execution["message"]
            }
        }

    except HTTPException:
        raise

    # Step 7: Handle Gemini API errors
    except APIError as exc:

        logger.warning(
            "Gemini API request failed. HTTP status: %s",
            exc.code
        )

        if exc.code == 503:
            raise HTTPException(
                status_code=503,
                detail=(
                    "Gemini is temporarily unavailable. "
                    "Please try again later."
                )
            ) from exc

        elif exc.code == 429:
            raise HTTPException(
                status_code=429,
                detail=(
                    "Gemini API rate limit reached. "
                    "Please try again later."
                )
            ) from exc

        else:
            raise HTTPException(
                status_code=502,
                detail=(
                    "Gemini API request failed. "
                    "Please try again."
                )
            ) from exc

    # Step 8: Handle unexpected errors
    except Exception as exc:

        logger.exception(
            "SQL generation, validation or execution failed"
        )

        raise HTTPException(
            status_code=502,
            detail="Unable to generate, validate or execute SQL."
        ) from exc
