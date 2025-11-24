🧠 AI-Powered Business Intelligence Chatbot

An end-to-end AI-driven Business Intelligence platform enabling natural language interaction with business data. Supports SQL query generation, RAG document chat, interactive visual analytics, authentication, and admin management.

🚀 Key Features

Natural language → SQL with GPT + LangChain

Document Q&A using RAG + ChromaDB

Interactive visualizations (Bar/Line/Pie/Tables)

JWT authentication (user + admin roles)

Chat history and document upload support

Admin dashboard and profile settings

Light/Dark theme UI

🔧 Installation & Setup
1️⃣ Create & Activate Virtual Environment
# Create venv
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (Mac / Linux)
source venv/bin/activate

2️⃣ Install Python Dependencies
pip install -r requirements.txt

3️⃣ Install Frontend Dependencies

Go to the frontend folder and install npm packages:

cd frontend
npm install

▶️ Running the Application
Run Backend
cd backend
python main.py

Run Frontend
cd frontend
npm run dev

Access Application

After running the frontend, open the link provided in the terminal, typically:

http://localhost:5173

🏗️ Tech Stack
Layer	Technologies
Frontend	React, Vite, Tailwind, Axios, Recharts
Backend	FastAPI, Python, SQLAlchemy, JWT
AI / RAG	LangChain, OpenAI, ChromaDB
Databases	SQLite, MySQL, ChromaDB
Tools	bcrypt, Framer Motion
📂 System Architecture
Frontend (React) → Axios → FastAPI → SQL/RAG Engine
→ SQLite / MySQL / ChromaDB → Visualizations → UI
