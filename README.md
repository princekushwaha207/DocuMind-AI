# DocuMind AI – AI-Powered PDF Question Answering System

DocuMind AI is an AI-powered document question-answering application that allows users to upload PDF documents and ask questions based on their content.

It uses Retrieval-Augmented Generation (RAG) to retrieve relevant information from uploaded documents and generate context-aware answers using an LLM.

## Features

- PDF document upload
- Automatic text extraction and chunking
- Semantic document retrieval
- AI-powered question answering
- Context-based responses
- React-based interactive interface
- FastAPI backend

## Tech Stack

**Frontend**
- React.js
- Vite
- Axios
- CSS
- Lucide React
- React Markdown

**Backend**
- Python
- FastAPI
- LangChain
- Groq LLM

**AI Architecture**
- Retrieval-Augmented Generation (RAG)
- Document Embeddings
- Vector Similarity Search

## Project Structure

```text
DocuMind-AI/
├── backend/
│   └── main.py
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   └── package.json
├── requirements.txt
└── README.md
```

## Installation and Setup

### 1. Clone Repository

```bash
git clone https://github.com/princekushwaha207/DocuMind-AI.git
cd DocuMind-AI
```

### 2. Backend Setup

```bash
python -m venv venv
```

Activate virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key
```

Never upload your `.env` file or API key to GitHub.

### 4. Run Backend

```bash
uvicorn backend.main:app --reload
```

Backend runs at:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 5. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite.

## How It Works

1. User uploads a PDF document.
2. Backend extracts text from the PDF.
3. Extracted text is divided into smaller chunks.
4. Document chunks are processed for retrieval.
5. User submits a question.
6. Relevant document context is retrieved.
7. Groq-powered LLM generates an answer using the retrieved context.

## Project Status

Core PDF upload, document retrieval and AI question-answering functionality implemented and tested.

## Developer

**Prince Kushwaha**

GitHub: https://github.com/princekushwaha207

---

If you find this project useful, consider giving it a star!
