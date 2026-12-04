
import logging

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from routes.upload import get_current_dataset_info
from services.relevance_service import check_question_relevance


# Logging configuration
logger = logging.getLogger(__name__)

router = APIRouter()


# Request model
class QuestionRequest(BaseModel):
    question: str = Field(
        min_length=1,
        max_length=2000
    )


# Question relevance API
@router.post("/check-relevance")
def check_relevance(request: QuestionRequest):

    # Get uploaded dataset information
    dataset_info = get_current_dataset_info()

    if dataset_info is None:
        raise HTTPException(
            status_code=404,
            detail="Please upload a dataset first."
        )

    # Validate question
    question = request.question.strip()

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid question."
        )

    try:

        # Check question relevance using Gemini
        result = check_question_relevance(
            question,
            dataset_info
        )

        return {
            "success": True,
            "question": question,
            "relevance": result
        }

    except HTTPException:
        raise

    except Exception:

        # Display actual error in backend terminal
        logger.exception("Relevance checking failed")

        raise HTTPException(
            status_code=502,
            detail="Unable to check question relevance."
        )
