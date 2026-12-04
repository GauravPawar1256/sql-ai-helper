
from services.sql_validator import validate_sql_query

dataset_info = {
    "columns": ["study_hours", "exam_marks"],
    "data_types": {
        "study_hours": "int64",
        "exam_marks": "int64"
    }
}

# Test 1: Valid query
query1 = """
SELECT AVG(exam_marks)
FROM uploaded_data;
"""

# Test 2: Invalid column
query2 = """
SELECT AVG(salary)
FROM uploaded_data;
"""

# Test 3: Invalid table
query3 = """
SELECT *
FROM employees;
"""

# Test 4: Unsafe query
query4 = """
DELETE FROM uploaded_data;
"""

# Run tests
queries = [query1, query2, query3, query4]

for index, query in enumerate(queries, start=1):

    print(f"\nTest {index}")

    result = validate_sql_query(
        query,
        dataset_info
    )

    print(result)
