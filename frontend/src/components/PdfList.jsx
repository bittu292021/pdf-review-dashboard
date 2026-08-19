import { deletePdf } from "../api";
export default function PdfList({ pdfs, onSelect, selectedId, onDeleted }) {
    const handleDelete = async (e, pdfId) => {
    e.stopPropagation();
    const confirmed = window.confirm("Delete this PDF and its comments?");
    if (!confirmed) return;
    await deletePdf(pdfId);
    onDeleted(pdfId);
  };
  if (pdfs.length === 0) {
    return <p className="empty">No PDFs uploaded yet. Upload one to get started.</p>;
  }

  return (
    <ul className="pdf-list">
      {pdfs.map((pdf) => (
        <li
          key={pdf._id}
          className={pdf._id === selectedId ? "pdf-item selected" : "pdf-item"}
          onClick={() => onSelect(pdf)}
        >
          <span className="pdf-name">{pdf.originalName}</span>
          <span className="pdf-date">
            {new Date(pdf.createdAt).toLocaleDateString()}
          </span>
                    <button className="delete-btn" onClick={(e) => handleDelete(e, pdf._id)}>✕</button>
        </li>
      ))}
    </ul>
  );
}
