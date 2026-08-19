import { useState } from "react";
import { uploadPdf } from "../api";

export default function UploadForm({ onUploaded }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return setError("Please choose a PDF file first");

    // FormData is required for file uploads (multipart/form-data)
    const formData = new FormData();
    formData.append("pdf", file);
    formData.append("uploadedBy", "Bittu");

    try {
      setUploading(true);
      setError("");
      await uploadPdf(formData);
      setFile(null);
      onUploaded(); // tell parent to refresh the PDF list
    } catch (err) {
      setError(err.response?.data?.error || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="upload-form">
      <input
        type="file"
        accept="application/pdf"
        onChange={(e) => setFile(e.target.files[0])}
      />
      <button type="submit" disabled={uploading}>
        {uploading ? "Uploading..." : "Upload PDF"}
      </button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}
