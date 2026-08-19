# PDF Review Dashboard

A full-stack MERN app to upload PDFs, view them in-browser, and leave comments — built for reviewing and discussing documents in one place.

## Tech Stack
- **Frontend:** React (Vite), react-pdf, Axios
- **Backend:** Node.js, Express, Multer (file uploads)
- **Database:** MongoDB (Mongoose)

## Features
- Upload PDF files (max 10MB, validated as PDF-only)
- Dashboard listing all uploaded PDFs
- In-browser PDF viewer with page navigation
- Comment thread per PDF document

## Project Structure
```
pdf-review-dashboard/
├── backend/
│   ├── models/       # Mongoose schemas (Pdf, Comment)
│   ├── routes/        # API routes
│   ├── uploads/        # Uploaded PDF files stored here
│   └── server.js       # Express app entry point
└── frontend/
    └── src/
        ├── components/  # UploadForm, PdfList, PdfViewer, Comments
        ├── api.js       # Axios API client
        └── App.jsx      # Main app layout
```

## Local Setup

### Backend
```bash
cd backend
npm install
cp .env.example .env   # add your MongoDB Atlas connection string
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Deployment
- **Backend:** Deploy on Render (Node service), add `MONGO_URI` as an environment variable
- **Frontend:** Deploy on Vercel, set `VITE_API_URL` to your deployed backend URL

## API Endpoints
| Method | Endpoint                  | Description             |
|--------|----------------------------|--------------------------|
| POST   | /api/pdfs/upload           | Upload a new PDF         |
| GET    | /api/pdfs                  | List all uploaded PDFs   |
| GET    | /api/pdfs/:id/comments     | Get comments for a PDF   |
| POST   | /api/pdfs/:id/comments     | Add a comment to a PDF   |
