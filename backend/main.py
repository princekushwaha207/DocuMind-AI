
import os
import tempfile
from typing import Optional

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate

from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="DocuMind AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

vector_store = None
document_name = None
embeddings = None


class QuestionRequest(BaseModel):
    question: str


def get_embeddings():
    global embeddings

    if embeddings is None:
        embeddings = HuggingFaceEmbeddings(
            model_name="sentence-transformers/all-MiniLM-L6-v2"
        )

    return embeddings


@app.get("/")
def home():
    return {"message": "DocuMind AI API is running"}


@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    global vector_store, document_name

    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF file."
        )

    content = await file.read()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded PDF is empty."
        )

    temp_path = None

    try:
        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=".pdf"
        ) as temp:
            temp.write(content)
            temp_path = temp.name

        loader = PyPDFLoader(temp_path)
        documents = loader.load()

        if not documents:
            raise HTTPException(
                status_code=400,
                detail="No readable text found in PDF."
            )

        splitter = RecursiveCharacterTextSplitter(
            chunk_size=900,
            chunk_overlap=150
        )

        chunks = splitter.split_documents(documents)

        embedding_model = get_embeddings()

        vector_store = FAISS.from_documents(
            chunks,
            embedding_model
        )

        document_name = file.filename

        return {
            "message": "PDF uploaded and processed successfully!",
            "filename": document_name,
            "chunks": len(chunks)
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)


@app.post("/ask")
async def ask_question(request: QuestionRequest):

    if vector_store is None:
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF first."
        )

    if not request.question.strip():
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty."
        )

    try:
        docs = vector_store.similarity_search(
            request.question,
            k=4
        )

        context_parts = []
        sources = set()

        for doc in docs:
            page = doc.metadata.get("page", 0) + 1
            sources.add(page)

            context_parts.append(
                f"[Page {page}]\n{doc.page_content}"
            )

        context = "\n\n".join(context_parts)

        prompt = ChatPromptTemplate.from_template("""
You are DocuMind AI, a helpful document assistant.

Answer the user's question using ONLY the context below.

If the answer is not available in the context, clearly say:
"The uploaded document does not contain this information."

Do not make up facts.

Context:
{context}

Question:
{question}

Answer:
""")

        llm = ChatGroq(
            model="openai/gpt-oss-120b",
            temperature=0,
            api_key=os.getenv("GROQ_API_KEY")
        )

        chain = prompt | llm

        response = chain.invoke({
            "context": context,
            "question": request.question
        })

        return {
            "answer": response.content,
            "sources": sorted(sources),
            "document": document_name
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
