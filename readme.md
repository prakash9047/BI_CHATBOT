🧠 AI-Powered Business Intelligence Chatbot

An end-to-end AI-driven Business Intelligence platform that enables users to interact with business data using natural language. The system supports SQL query generation, document-based Q&A (RAG), visual analytics, user authentication, admin control, and real-time chat capabilities.

🚀 Key Features

Natural Language to SQL using GPT + LangChain

Document Q&A using RAG with ChromaDB & embeddings

Interactive visual analytics (bar, line, pie charts & tables)

User authentication with JWT (signup, login, admin roles)

Chat history & file uploads (PDF/DOCX/TXT)

Admin dashboard for user management & usage stats

Light/Dark theme UI & profile customization

🏗️ Tech Stack
Layer	Technologies
Frontend	React, Vite, TailwindCSS, Axios, Recharts
Backend	FastAPI, Python, SQLAlchemy, JWT
AI / RAG	LangChain, OpenAI, ChromaDB
Databases	SQLite (auth), MySQL (BI data), ChromaDB (vectors)
Other	bcrypt, Framer Motion
📂 Architecture Overview
Frontend (React) → Axios → FastAPI Backend → Auth & Middleware
→ AI SQL Agent / RAG Engine → MySQL / SQLite / ChromaDB → Response + Visuals

💡 What It Can Do

Ask: “Show quarterly revenue trends” → returns SQL result + line chart

Upload PDF and ask: “Summarize chapter 3” → RAG-based response
<img width="1913" height="1078" alt="Screenshot 2025-11-24 221843" src="https://github.com/user-attachments/assets/fe7a855c-c8a0-4f44-b00c-1a00608370dd" />

Manage users and stats from admin dashboard
