import { useEffect, useState } from "react";
import UploadForm from "./components/UploadForm";
import PdfList from "./components/PdfList";
import PdfViewer from "./components/PdfViewer";
import Comments from "./components/Comments";
import AiReview from "./components/AiReview";
import { getPdfs } from "./api";
import "./App.css";

export default function App() {
  const [pdfs, setPdfs] = useState([]);
  const [selectedPdf, setSelectedPdf] = useState(null);

  useEffect(() => {
    fetchPdfs();
  }, []);

  const fetchPdfs = async () => {
    const res = await getPdfs();
    setPdfs(res.data);
  };
    const handleDeleted = (deletedId) => {
    setPdfs((prev) => prev.filter((p) => p._id !== deletedId));
    setSelectedPdf((prev) => (prev?._id === deletedId ? null : prev));
  };

  // When analysis completes, update both the selected PDF and the list
  // so the result persists in the UI without needing a full refetch.
  const handleAnalyzed = (analysis) => {
    setSelectedPdf((prev) => ({ ...prev, analysis }));
    setPdfs((prev) =>
      prev.map((p) => (p._id === selectedPdf._id ? { ...p, analysis } : p))
    );
  };

  return (
    <div className="app">
      <header>
        <h1>PDF Review Dashboard</h1>
      </header>

      <div className="layout">
        <aside className="sidebar">
          <UploadForm onUploaded={fetchPdfs} />
          <PdfList pdfs={pdfs} onSelect={setSelectedPdf} selectedId={selectedPdf?._id} onDeleted={handleDeleted} />
        </aside>

        <main className="main-content">
          <PdfViewer pdf={selectedPdf} />
          {selectedPdf && <AiReview pdf={selectedPdf} onAnalyzed={handleAnalyzed} />}
          {selectedPdf && <Comments pdfId={selectedPdf._id} />}
        </main>
      </div>
    </div>
  );
}
