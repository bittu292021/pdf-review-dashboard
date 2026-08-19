import axios from "axios";

// Change this to your deployed backend URL once you deploy on Render
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const api = axios.create({ baseURL: API_BASE });

export const uploadPdf = (formData) =>
  api.post("/api/pdfs/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const getPdfs = () => api.get("/api/pdfs");

export const deletePdf = (pdfId) => api.delete(`/api/pdfs/${pdfId}`);

export const getComments = (pdfId) => api.get(`/api/pdfs/${pdfId}/comments`);

export const addComment = (pdfId, data) =>
  api.post(`/api/pdfs/${pdfId}/comments`, data);

// Analysis can take a few seconds (PDF parsing + AI call), so give it a longer timeout
export const analyzePdf = (pdfId) =>
  api.post(`/api/pdfs/${pdfId}/analyze`, {}, { timeout: 30000 });

export { API_BASE };
