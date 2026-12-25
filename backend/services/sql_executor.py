
import sqlite3
import pandas as pd
import json


MAX_RESULT_ROWS = 1000


def execute_sql_query(sql_query, df):

    if df is None or df.empty:
        raise ValueError("No dataset available for SQL execution.")

    if not sql_query or not sql_query.strip():
        raise ValueError("SQL query cannot be empty.")

    connection = None

    try:
        # Step 1: Create an in-memory SQLite database
        connection = sqlite3.connect(":memory:")

        # Step 2: Load uploaded DataFrame into SQLite
        df.to_sql(
            "uploaded_data",
            connection,
            index=False,
            if_exists="replace"
        )

        # Step 3: Enable read-only mode
        connection.execute("PRAGMA query_only = ON")

        # Step 4: Restrict SQLite operations
        allowed_actions = {
            sqlite3.SQLITE_SELECT,
            sqlite3.SQLITE_READ,
            sqlite3.SQLITE_FUNCTION,
            sqlite3.SQLITE_RECURSIVE
        }

        def authorize(action, arg1, arg2, database, trigger):

            if action in allowed_actions:
                return sqlite3.SQLITE_OK

            return sqlite3.SQLITE_DENY

        connection.set_authorizer(authorize)

        # Step 5: Execute SQL query
        cursor = connection.cursor()

        cursor.execute(sql_query)

        # Step 6: Get column names
        if cursor.description is None:
            raise ValueError("Query did not return any results.")

        columns = [
            description[0]
            for description in cursor.description
        ]

        # Step 7: Fetch results (maximum 1000 rows)
        rows = cursor.fetchmany(MAX_RESULT_ROWS + 1)

        truncated = len(rows) > MAX_RESULT_ROWS

        rows = rows[:MAX_RESULT_ROWS]

        # Step 8: Convert results into JSON-safe format
        result_df = pd.DataFrame(
            rows,
            columns=columns
        )

        result_data = json.loads(
            result_df.to_json(
                orient="records",
                date_format="iso"
            )
        )

        # Step 9: Return query results
        return {
            "success": True,
            "columns": columns,
            "rows": result_data,
            "row_count": len(result_data),
            "truncated": truncated,
            "message": "SQL query executed successfully."
        }

    except sqlite3.Error as error:

        raise ValueError(
            f"SQL execution failed: {str(error)}"
        )

    finally:

        if connection is not None:
            connection.close()
