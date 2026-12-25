
import axios from "axios";

// FastAPI backend connection
const API = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  timeout: 60000,
});

// 1. Upload Dataset
export const uploadDataset = async (file) => {
  const formData = new FormData();

  formData.append("file", file);

  const response = await API.post(
    "/upload-dataset",
    formData
  );

  return response.data;
};

// 2. Get Dataset Information
export const getDatasetInfo = async () => {
  const response = await API.get("/dataset-info");

  return response.data;
};

// 3. Generate SQL + Validate SQL + Execute SQL
export const generateSQL = async (question) => {
  const response = await API.post("/generate-sql", {
    question,
  });

  return response.data;
};

// 4. Get Query History
// Implement when the backend history endpoint is available.
export const getQueryHistory = async () => {
  const response = await API.get("/query-history");

  return response.data;
};

// 5. Explain SQL
// Implement when the backend explainer endpoint is available.
export const explainSQL = async (sql_query) => {
  const response = await API.post("/explain-sql", {
    sql_query,
  });

  return response.data;
};

// 6. Debug SQL
// Implement when the backend debugger endpoint is available.
export const debugSQL = async (sql_query, error_message) => {
  const response = await API.post("/debug-sql", {
    sql_query,
    error_message,
  });

  return response.data;
};

export default API;
