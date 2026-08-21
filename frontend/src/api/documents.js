import apiClient from "./client";

export function uploadDocument(file) {
  const formData = new FormData();
  formData.append("file", file);

  return apiClient.post("/documents/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
}

export function listDocuments() {
  return apiClient.get("/documents");
}

export function deleteDocument(documentId) {
  return apiClient.delete(`/documents/${documentId}`);
}

export function askQuestion(documentId, question) {
  return apiClient.post(`/documents/${documentId}/ask`, { question });
}
