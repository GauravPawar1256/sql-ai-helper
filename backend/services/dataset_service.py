
import pandas as pd
from pathlib import Path


def load_dataset(file):

    filename = file.filename.lower()

    try:
        if filename.endswith(".csv"):
            df = pd.read_csv(file.file)

        elif filename.endswith((".xlsx", ".xls")):
            df = pd.read_excel(file.file)

        else:
            raise ValueError(
                "Unsupported file format. Upload CSV or Excel files."
            )

        if df.empty:
            raise ValueError("The uploaded dataset is empty.")

        # Clean column names
        df.columns = [
            str(column).strip().lower().replace(" ", "_")
            for column in df.columns
        ]

        # Dataset information
        dataset_info = {
            "filename": file.filename,
            "total_rows": int(df.shape[0]),
            "total_columns": int(df.shape[1]),
            "columns": list(df.columns),
            "data_types": {
                column: str(dtype)
                for column, dtype in df.dtypes.items()
            },
            "missing_values": {
                column: int(count)
                for column, count in df.isnull().sum().items()
            },
            "preview": df.head(10).fillna("").to_dict(
                orient="records"
            )
        }

        return df, dataset_info

    except Exception as error:
        raise ValueError(f"Dataset loading failed: {error}")
