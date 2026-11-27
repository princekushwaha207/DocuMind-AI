
import { useRef, useState } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import {
  Bot, Send, Paperclip, FileText, Upload,
  Plus, MessageSquare, Sparkles, Loader2,
  Trash2, Menu, PanelLeftClose
} from "lucide-react";
import "./App.css";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function App() {
  const fileInput = useRef(null);

  const [document, setDocument] = useState(null);
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [uploading, setUploading] = useState(false);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");

  const uploadPDF = async (file) => {
    if (!file || file.type !== "application/pdf") {
      setError("Please select a valid PDF file.");
      return;
    }

    setUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await axios.post(
        `${API}/upload`,
        formData
      );

      setDocument({
        name: response.data.filename,
        chunks: response.data.chunks,
      });

      setMessages([]);
    } catch (err) {
      setError(err.response?.data?.detail || "PDF upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const askQuestion = async (e) => {
    e.preventDefault();

    if (!question.trim() || !document || asking) return;

    const userQuestion = question.trim();

    setMessages((prev) => [
      ...prev,
      { role: "user", content: userQuestion },
    ]);

    setQuestion("");
    setAsking(true);
    setError("");

    try {
      const response = await axios.post(`${API}/ask`, {
        question: userQuestion,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: response.data.answer,
          sources: response.data.sources || [],
        },
      ]);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to get answer.");
    } finally {
      setAsking(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setError("");
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Bot size={25} /></div>
          <div>
            <h2>DocuMind<span> AI</span></h2>
            <p>Intelligent Document Chat</p>
          </div>
        </div>

        <button className="new-chat" onClick={clearChat}>
          <Plus size={18} /> New Chat
        </button>

        <div className="side-section">
          <p className="side-label">WORKSPACE</p>

          <div className="side-item active">
            <MessageSquare size={18} />
            <span>Document Chat</span>
          </div>
        </div>

        <div className="side-section documents">
          <div className="section-heading">
            <p className="side-label">YOUR DOCUMENT</p>
          </div>

          {document ? (
            <div className="document-card">
              <FileText size={20} />
              <div className="document-info">
                <strong>{document.name}</strong>
                <small>{document.chunks} chunks processed</small>
              </div>
              <button
                className="icon-button"
                title="Remove document"
                onClick={() => {
                  setDocument(null);
                  setMessages([]);
                  setError("");
                }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ) : (
            <p className="empty-document">No documents uploaded yet.</p>
          )}
        </div>

        <div className="sidebar-bottom">
          <div className="status-dot" />
          <span>AI Engine Ready</span>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace /</span>
            <strong> Document Chat</strong>
          </div>

          <div className="topbar-right">
            <span className="online-status">
              <span className="status-dot" /> Online
            </span>
            <div className="avatar">D</div>
          </div>
        </header>

        <section className="chat-area">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-icon">
                <Sparkles size={29} />
              </div>

              <span className="eyebrow">YOUR AI DOCUMENT ASSISTANT</span>
              <h1>Chat with your <span>documents.</span></h1>
              <p>
                Upload your PDF and let AI help you understand,
                explore and find information instantly.
              </p>

              <div
                className="upload-box"
                onClick={() => fileInput.current?.click()}
              >
                <div className="upload-icon">
                  {uploading ? (
                    <Loader2 className="spin" size={27} />
                  ) : (
                    <Upload size={27} />
                  )}
                </div>

                <h3>
                  {uploading ? "Processing your PDF..." : "Upload your PDF"}
                </h3>

                <p>Click to browse your files</p>

                <button className="browse-button" disabled={uploading}>
                  <Paperclip size={16} /> Choose PDF
                </button>

                <small>PDF files only</small>
              </div>

              {document && (
                <div className="uploaded-message">
                  <FileText size={18} />
                  <span>
                    <strong>{document.name}</strong> is ready.
                    Ask your first question below!
                  </span>
                </div>
              )}

              <input
                ref={fileInput}
                type="file"
                accept=".pdf,application/pdf"
                hidden
                onChange={(e) => {
                  uploadPDF(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />

              <div className="suggestions">
                <span>TRY ASKING</span>
                <div className="suggestion-list">
                  <button onClick={() => setQuestion("Summarize this document.")}>
                    Summarize document
                  </button>
                  <button onClick={() => setQuestion("Explain the key concepts.")}>
                    Key concepts
                  </button>
                  <button onClick={() => setQuestion("What are the important topics?")}>
                    Important topics
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="messages">
              <div className="chat-document">
                <FileText size={17} />
                <span>{document?.name}</span>
              </div>

              {messages.map((msg, index) => (
                <div className={`message ${msg.role}`} key={index}>
                  <div className="message-avatar">
                    {msg.role === "assistant" ? (
                      <Bot size={19} />
                    ) : (
                      "Y"
                    )}
                  </div>

                  <div className="message-content">
                    <strong>
                      {msg.role === "assistant" ? "DocuMind AI" : "You"}
                    </strong>
                    <div className="markdown">
                      {msg.role === "assistant" ? (
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      ) : (
                        <p>{msg.content}</p>
                      )}
                    </div>

                    {msg.sources?.length > 0 && (
                      <small className="source-info">
                        <FileText size={14} /> Retrieved source chunks:{" "}
                        {msg.sources.join(", ")}
                      </small>
                    )}
                  </div>
                </div>
              ))}

              {asking && (
                <div className="message assistant">
                  <div className="message-avatar"><Bot size={19} /></div>
                  <div className="message-content">
                    <strong>DocuMind AI</strong>
                    <p className="thinking">
                      <Loader2 className="spin" size={17} />
                      Analyzing your document...
                    </p>
                  </div>
                </div>
              )}

              <div id="chat-bottom" />
            </div>
          )}

          {error && <div className="error-message">{error}</div>}
        </section>

        <footer className="input-section">
          <form className="chat-input" onSubmit={askQuestion}>
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={
                document
                  ? "Ask anything about your document..."
                  : "Upload a PDF first to start chatting..."
              }
              disabled={!document || asking}
            />

            <button
              type="submit"
              disabled={!document || !question.trim() || asking}
              title="Send message"
            >
              {asking ? (
                <Loader2 className="spin" size={19} />
              ) : (
                <Send size={19} />
              )}
            </button>
          </form>

          <p className="disclaimer">
            <Sparkles size={13} /> Powered by DocuMind AI · Verify important information.
          </p>
        </footer>
      </main>
    </div>
  );
}

export default App;
