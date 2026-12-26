
import axios from "axios";

// FastAPI backend connection
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api",
  timeout: 60000,
});

// 1. Upload Dataset
export const uploadDataset = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await API.post("/upload-dataset", formData);
  return response.data;
};

// 2. Get Dataset Information
export const getDatasetInfo = async () => {
  const response = await API.get("/dataset-info");
  return response.data;
};

// 3. Generate SQL
export const generateSQL = async (question) => {
  const response = await API.post("/generate-sql", { question });
  return response.data;
};

// Existing placeholder functions retained
export const getQueryHistory = async () => {
  const response = await API.get("/query-history");
  return response.data;
};

export const explainSQL = async (sql_query) => {
  const response = await API.post("/explain-sql", { sql_query });
  return response.data;
};

export const debugSQL = async (sql_query, error_message) => {
  const response = await API.post("/debug-sql", {
    sql_query,
    error_message,
  });
  return response.data;
};

export default API;
