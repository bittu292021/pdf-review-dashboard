import { useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { API_BASE } from "../api";

// react-pdf needs a worker script to render PDFs off the main thread
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export default function PdfViewer({ pdf }) {
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);

  if (!pdf) return <p className="empty">Select a PDF from the list to view it.</p>;

  const fileUrl = `${API_BASE}${pdf.fileUrl}`;

  return (
    <div className="pdf-viewer">
      <h3>{pdf.originalName}</h3>
      <Document
        file={fileUrl}
        onLoadSuccess={({ numPages }) => {
          setNumPages(numPages);
          setPageNumber(1);
        }}
        loading="Loading PDF..."
        error="Failed to load PDF"
      >
        <Page pageNumber={pageNumber} width={600} />
      </Document>

      {numPages && (
        <div className="pdf-controls">
          <button disabled={pageNumber <= 1} onClick={() => setPageNumber((p) => p - 1)}>
            Previous
          </button>
          <span>
            Page {pageNumber} of {numPages}
          </span>
          <button disabled={pageNumber >= numPages} onClick={() => setPageNumber((p) => p + 1)}>
            Next
          </button>
        </div>
      )}
    </div>
  );
}
