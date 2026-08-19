import { useEffect, useState } from "react";
import { getComments, addComment } from "../api";

export default function Comments({ pdfId }) {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  // Re-fetch comments whenever the selected PDF changes
  useEffect(() => {
    if (!pdfId) return;
    fetchComments();
  }, [pdfId]);

  const fetchComments = async () => {
    const res = await getComments(pdfId);
    setComments(res.data);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    try {
      setLoading(true);
      await addComment(pdfId, { text, author: "Bittu" });
      setText("");
      fetchComments(); // refresh list after adding
    } finally {
      setLoading(false);
    }
  };

  if (!pdfId) return null;

  return (
    <div className="comments">
      <h4>Comments</h4>
      <form onSubmit={handleAdd} className="comment-form">
        <input
          type="text"
          placeholder="Add a comment..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" disabled={loading}>Post</button>
      </form>

      <ul className="comment-list">
        {comments.map((c) => (
          <li key={c._id}>
            <strong>{c.author}:</strong> {c.text}
            <span className="comment-date">
              {new Date(c.createdAt).toLocaleString()}
            </span>
          </li>
        ))}
        {comments.length === 0 && <li className="empty">No comments yet.</li>}
      </ul>
    </div>
  );
}
