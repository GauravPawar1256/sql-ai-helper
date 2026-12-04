
from fastapi import APIRouter, UploadFile, File, HTTPException

from services.dataset_service import load_dataset

router = APIRouter()

# Stores the currently uploaded dataset for the local prototype
current_dataset = None
current_dataset_info = None


@router.post("/upload-dataset")
async def upload_dataset(file: UploadFile = File(...)):

    global current_dataset, current_dataset_info

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="Please select a file."
        )

    allowed_extensions = (".csv", ".xlsx", ".xls")

    if not file.filename.lower().endswith(allowed_extensions):
        raise HTTPException(
            status_code=400,
            detail="Only CSV and Excel files are supported."
        )

    try:
        df, dataset_info = load_dataset(file)

        current_dataset = df
        current_dataset_info = dataset_info

        return {
            "success": True,
            "message": "Dataset uploaded successfully.",
            "dataset": dataset_info
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Something went wrong while uploading the dataset."
        )

    finally:
        await file.close()


@router.get("/dataset-info")
def get_dataset_info():

    if current_dataset is None:
        raise HTTPException(
            status_code=404,
            detail="No dataset uploaded yet."
        )

    return {
        "success": True,
        "dataset": current_dataset_info
    }



def get_current_dataset():
    return current_dataset


def get_current_dataset_info():
    return current_dataset_info