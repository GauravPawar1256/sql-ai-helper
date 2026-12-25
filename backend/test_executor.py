
import pandas as pd

from services.sql_executor import execute_sql_query


# Sample dataset
df = pd.DataFrame({
    "study_hours": [2, 4, 6, 8, 10],
    "exam_marks": [40, 50, 60, 80, 90]
})


# Test SQL query
query = """
SELECT AVG(exam_marks) AS average_marks
FROM uploaded_data;
"""


result = execute_sql_query(query, df)

print("\nSQL Execution Result:")
print(result)
