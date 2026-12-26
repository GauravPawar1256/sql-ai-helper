
import axios from "axios";

const API = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://127.0.0.1:8000/api",
  timeout: 60000,
});

// Upload Dataset
export const uploadDataset = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await API.post("/upload-dataset", formData);
  return response.data;
};

// Get Dataset Information
export const getDatasetInfo = async () => {
  const response = await API.get("/dataset-info");
  return response.data;
};

// Generate SQL
export const generateSQL = async (question) => {
  const response = await API.post("/generate-sql", {
    question,
  });
  return response.data;
};

// Query History
export const getQueryHistory = async () => {
  const response = await API.get("/query-history");
  return response.data;
};

// Explain SQL
export const explainSQL = async (sql_query) => {
  const response = await API.post("/explain-sql", {
    sql_query,
  });
  return response.data;
};

// Debug SQL
export const debugSQL = async (sql_query, error_message) => {
  const response = await API.post("/debug-sql", {
    sql_query,
    error_message,
  });
  return response.data;
};

export default API;
