
import logging

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from routes.upload import get_current_dataset_info

from services.relevance_service import check_question_relevance
from services.sql_generator import generate_sql_query
from services.sql_validator import validate_sql_query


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

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Please enter a question."
        )

    # Step 1: Get uploaded dataset
    dataset_info = get_current_dataset_info()

    if dataset_info is None:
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
                "validation": None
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
                "validation": None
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
                }
            }

        # Step 5: Return validated SQL
        return {
            "success": True,
            "relevant": True,
            "question": question,
            "sql_query": sql_query,
            "explanation": generated["explanation"],
            "validation": {
                "valid": True,
                "message": validation["message"]
            }
        }

    except HTTPException:
        raise

    except Exception:

        logger.exception(
            "SQL generation or validation failed"
        )

        raise HTTPException(
            status_code=502,
            detail="Unable to generate or validate SQL."
        )
