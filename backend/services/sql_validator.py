
import sqlglot
from sqlglot import exp


def validate_sql_query(sql_query, dataset_info):

    # 1. Check empty SQL
    if not sql_query or not sql_query.strip():
        return {
            "valid": False,
            "message": "SQL query cannot be empty."
        }

    try:
        # 2. Parse SQL using SQLite dialect
        statements = sqlglot.parse(
            sql_query,
            read="sqlite"
        )

        # 3. Check single SQL statement
        if len(statements) != 1:
            return {
                "valid": False,
                "message": "Only one SQL statement is allowed."
            }

        tree = statements[0]

        if tree is None:
            return {
                "valid": False,
                "message": "Invalid SQL query."
            }

        # 4. Allow SELECT queries only
        if not isinstance(tree, exp.Select):
            return {
                "valid": False,
                "message": "Only SELECT queries are allowed."
            }

        # 5. Get available dataset columns
        available_columns = {
            column.lower()
            for column in dataset_info["columns"]
        }

        # 6. Validate table names
        allowed_table = "uploaded_data"

        cte_names = set()

        with_clause = tree.args.get("with")

        if with_clause:
            cte_names = {
                cte.alias_or_name.lower()
                for cte in with_clause.expressions
            }

        for table in tree.find_all(exp.Table):

            table_name = table.name.lower()

            if table_name != allowed_table and table_name not in cte_names:
                return {
                    "valid": False,
                    "message": (
                        f"Invalid table name: {table_name}. "
                        f"Use {allowed_table}."
                    )
                }

        # 7. Validate column names
        allowed_columns = set(available_columns)

        # Include aliases from SELECT expressions
        for select_node in tree.find_all(exp.Select):
            for projection in select_node.expressions:
                if isinstance(projection, exp.Alias):
                    allowed_columns.add(
                        projection.alias.lower()
                    )

        for column in tree.find_all(exp.Column):

            column_name = column.name.lower()

            # Ignore wildcard (*)
            if column_name == "*":
                continue

            if column_name not in allowed_columns:
                return {
                    "valid": False,
                    "message": (
                        f"Invalid column name: {column_name}. "
                        "Column does not exist in the dataset."
                    )
                }

        # 8. Validation successful
        return {
            "valid": True,
            "message": "SQL query validation successful.",
            "sql_query": sql_query
        }

    except sqlglot.errors.ParseError:
        return {
            "valid": False,
            "message": "SQL syntax error. Please check your query."
        }

    except Exception as error:
        return {
            "valid": False,
            "message": f"SQL validation failed: {str(error)}"
        }
