
import axios from "axios";

// FastAPI backend connection
const API = axios.create({
  baseURL: "http://127.0.0.1:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

// 1. Generate SQL
export const generateSQL = async (question) => {
  const response = await API.post("/generate-sql", {
    question,
  });

  return response.data;
};

// 2. Execute SQL
export const executeSQL = async (sql_query) => {
  const response = await API.post("/execute-sql", {
    sql_query,
  });

  return response.data;
};

// 3. Get Query History
export const getQueryHistory = async () => {
  const response = await API.get("/query-history");

  return response.data;
};

// 4. Explain SQL
export const explainSQL = async (sql_query) => {
  const response = await API.post("/explain-sql", {
    sql_query,
  });

  return response.data;
};

// 5. Debug SQL
export const debugSQL = async (sql_query, error_message) => {
  const response = await API.post("/debug-sql", {
    sql_query,
    error_message,
  });

  return response.data;
};

export default API;
