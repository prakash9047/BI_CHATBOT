📚 COMPLETE PROJECT ARCHITECTURE GUIDE
🏗️ PROJECT OVERVIEW
Your BI Chatbot is a Full-Stack AI-Powered Application with:

Backend: FastAPI (Python) - Handles API, database, AI logic
Frontend: React + Vite (JavaScript) - User interface
Databases: SQLite (user data) + MySQL (business data)
AI: OpenAI GPT + LangChain (SQL queries + document chat)
📂 DETAILED FILE STRUCTURE & CONNECTIONS
🔵 BACKEND ARCHITECTURE
1. Entry Point: main.py
Code
Purpose: Main application file - starts the FastAPI server
Connection Flow:
main.py
  ├─> config/database.py (database setup)
  ├─> routes/ (API endpoints)
  ├─> models/ (data models)
  └─> utils/ (helper functions)
What it does:

✅ Initializes FastAPI application
✅ Sets up CORS for frontend communication
✅ Connects to databases (SQLite + MySQL)
✅ Creates default admin user
✅ Registers all API routes
✅ Starts the server on port 8000
Key code:

Python
app = FastAPI()  # Create app
app.include_router(auth.router)  # Add login/signup routes
app.include_router(chat.router)  # Add chat routes
app.include_router(admin.router) # Add admin routes
2. Configuration Layer: config/database.py
Code
Purpose: Database connections and setup
Manages:
  ├─> SQLite (user data, chat history, documents)
  ├─> MySQL (business intelligence data)
  └─> SQLAlchemy ORM setup
What it does:

✅ Creates SQLite connection for user authentication
✅ Creates MySQL connection for BI queries
✅ Provides get_db() function for dependency injection
✅ Initializes database tables
Connection:

Python
# Used by all routes to access database
def get_db():
    db = SessionLocal()
    yield db  # Provides database session
    db.close()
3. Data Models Layer: models/
models/user.py
Code
Purpose: User authentication and profile data structure
Database Table: users
Columns:
  ├─> id, email, password (authentication)
  ├─> full_name, role (user info)
  ├─> avatar_url (profile picture)
  └─> preferences (theme, language)
Two types of models:

SQLAlchemy Model (UserDB) - Database structure
Pydantic Model (UserResponse) - API response format
models/chat.py
Code
Purpose: Chat conversation history
Database Table: chat_history
Columns:
  ├─> user_id (who sent it)
  ├─> question (user's query)
  ├─> answer (AI response)
  ├─> visualizations (charts data)
  └─> timestamp
models/document.py
Code
Purpose: Uploaded documents for RAG
Database Table: documents
Columns:
  ├─> user_id, filename, file_type
  ├─> file_size, content (extracted text)
  └─> uploaded_at
4. Routes Layer: routes/
routes/auth.py
Code
Purpose: User authentication (login, signup)
Endpoints:
  POST /api/auth/signup  → Register new user
  POST /api/auth/login   → Login and get JWT token
  GET  /api/auth/me      → Get current user info

Connection Flow:
Frontend → POST /api/auth/login → auth.py
  ├─> models/user.py (check user exists)
  ├─> utils/security.py (verify password)
  ├─> config/database.py (query database)
  └─> Returns JWT token
routes/chat.py
Code
Purpose: Handle chat queries and document uploads
Endpoints:
  POST /api/chat/query             → Send question, get AI answer
  POST /api/chat/upload-document   → Upload PDF/DOCX
  GET  /api/chat/history           → Get past conversations
  GET  /api/chat/documents         → List uploaded files
  DELETE /api/chat/history/{id}    → Delete chat

Connection Flow:
Frontend → POST /api/chat/query → chat.py
  ├─> middleware/auth.py (verify user is logged in)
  ├─> utils/ai_agent.py (SQL mode) OR
  ├─> utils/rag_engine.py (document mode)
  ├─> models/chat.py (save to database)
  └─> Returns answer + visualizations
routes/admin.py
Code
Purpose: Admin panel functions
Endpoints:
  GET  /api/admin/users              → List all users
  GET  /api/admin/stats              → Get statistics
  PUT  /api/admin/users/{id}/toggle  → Activate/deactivate user
  DELETE /api/admin/users/{id}       → Delete user

Connection Flow:
Frontend → GET /api/admin/stats → admin.py
  ├─> middleware/auth.py (verify admin role)
  ├─> models/user.py (query users table)
  └─> Returns statistics
routes/user.py
Code
Purpose: User profile management
Endpoints:
  PUT  /api/user/preferences  → Update theme/settings
  POST /api/user/avatar       → Upload profile picture

Connection Flow:
Frontend → POST /api/user/avatar → user.py
  ├─> middleware/auth.py (verify logged in)
  ├─> Converts image to base64
  ├─> Updates user.avatar_url in database
  └─> Returns new avatar URL
5. Middleware Layer: middleware/auth.py
Code
Purpose: Authentication guard for protected routes
Function: get_current_user()

How it works:
  1. Extracts JWT token from request header
  2. Decodes token to get user email
  3. Queries database for user
  4. Returns user object OR throws 401 error

Used by: All protected routes (chat, admin, profile)
Example:

Python
@router.get("/chat/history")
def get_history(current_user: UserDB = Depends(get_current_user)):
    # current_user is automatically provided by middleware
    # Only runs if token is valid
6. Utils Layer: utils/
utils/security.py
Code
Purpose: Password hashing and JWT tokens
Functions:
  ├─> get_password_hash()    → Hash password (bcrypt/argon2)
  ├─> verify_password()      → Check password match
  ├─> create_access_token()  → Generate JWT
  └─> decode_access_token()  → Verify JWT

Flow:
Signup → get_password_hash("admin123") → "$2b$12$..."
Login  → verify_password("admin123", "$2b$12$...") → True/False
        → create_access_token() → "eyJhbGc..."
utils/ai_agent.py
Code
Purpose: SQL query generation using AI
Technology: LangChain + OpenAI

How it works:
  1. Connects to MySQL database
  2. Creates SQL agent with GPT-4
  3. User asks: "Show sales by region"
  4. AI generates: SELECT region, SUM(sales) FROM orders GROUP BY region
  5. Executes query
  6. Extracts data for visualizations
  7. Returns answer + chart data

Connection:
chat.py → get_ai_agent().query("question") → MySQL → GPT → Response
utils/rag_engine.py
Code
Purpose: Document chat using RAG (Retrieval Augmented Generation)
Technology: ChromaDB + OpenAI Embeddings

How it works:
  1. User uploads PDF document
  2. Extract text from PDF
  3. Split text into chunks
  4. Convert chunks to embeddings (vectors)
  5. Store in ChromaDB (vector_db/ folder)
  
When querying:
  1. User asks: "What is the main topic?"
  2. Convert question to embedding
  3. Find similar chunks in ChromaDB
  4. Send chunks + question to GPT
  5. GPT answers based on document content

Connection:
chat.py → get_rag_engine().query_documents() → ChromaDB → GPT → Answer
7. Vector Database: vector_db/
Code
Purpose: Stores document embeddings for RAG
Structure:
  vector_db/
    └─> user_3/  (each user has their own folder)
        ├─> chroma.sqlite3 (metadata)
        └─> embeddings/ (vector data)

How it's used:
  - When user uploads document → saves embeddings here
  - When user queries → searches this for relevant content
  - Isolated per user (user_3, user_5, etc.)
🟢 FRONTEND ARCHITECTURE
1. Entry Point: index.html + main.jsx
Code
Flow:
index.html (loads root div)
  └─> main.jsx (renders React app)
      └─> App.jsx (main component)
2. Main App: App.jsx
Code
Purpose: Application router and context setup
Structure:
App.jsx
  ├─> ThemeProvider (manages dark/light mode)
  ├─> AuthProvider (manages user login state)
  └─> Router (defines routes)
      ├─> /login → Login.jsx
      ├─> /signup → Signup.jsx
      ├─> /chat → Chat.jsx (protected)
      ├─> /admin → Admin.jsx (admin only)
      └─> /profile → Profile.jsx (protected)
3. Context Layer: context/
AuthContext.jsx
Code
Purpose: Global user state management
Provides:
  ├─> user (current user data)
  ├─> login() (authenticate user)
  ├─> signup() (register user)
  ├─> logout() (clear session)
  └─> updatePreferences() (save settings)

Usage in any component:
const { user, login } = useAuth();
if (user.role === 'admin') { ... }
ThemeContext.jsx
Code
Purpose: Dark/light mode management
Provides:
  ├─> theme (current theme: 'light' or 'dark')
  ├─> setTheme() (change theme)
  └─> toggleTheme() (switch between themes)

How it works:
  1. Reads from localStorage
  2. Applies 'dark' class to HTML root
  3. Tailwind CSS applies dark: classes
4. API Layer: api/axios.js
Code
Purpose: HTTP client for backend communication
Configuration:
  ├─> Base URL: http://localhost:8000
  ├─> Auto-adds JWT token to requests
  └─> Handles 401 errors (auto-logout)

Usage:
import axios from '../api/axios';
const response = await axios.get('/api/chat/history');
Request Interceptor:

JavaScript
// Automatically adds token to every request
config.headers.Authorization = `Bearer ${token}`;
Response Interceptor:

JavaScript
// If 401 error, redirect to login
if (error.response?.status === 401) {
  logout();
}
5. Pages Layer: pages/
Login.jsx
Code
Purpose: Login form
Flow:
  1. User enters email/password
  2. Calls: await login(email, password)
  3. AuthContext → axios.post('/api/auth/login')
  4. Backend returns JWT token
  5. Saves token to localStorage
  6. Redirects to /chat or /admin
Chat.jsx
Code
Purpose: Main chat interface
Features:
  ├─> Chat history sidebar
  ├─> Message list with visualizations
  ├─> Input form with file upload
  ├─> Suggested questions
  └─> Document/SQL mode toggle

Flow:
  1. User types question
  2. POST /api/chat/query
  3. Backend processes with AI
  4. Receives answer + visualizations
  5. Displays in chat
  6. Saves to history
Admin.jsx
Code
Purpose: Admin dashboard
Features:
  ├─> Statistics cards (users, chats)
  ├─> User management table
  ├─> Toggle user active status
  └─> Delete users

Flow:
  1. Loads: GET /api/admin/stats
  2. Loads: GET /api/admin/users
  3. Admin clicks "deactivate"
  4. PUT /api/admin/users/{id}/toggle-active
  5. Refreshes data
Profile.jsx
Code
Purpose: User profile settings
Features:
  ├─> Avatar upload
  ├─> Theme selection (light/dark/auto)
  ├─> Account information display
  └─> Activity statistics

Flow:
  1. User uploads avatar
  2. POST /api/user/avatar (FormData)
  3. Backend converts to base64
  4. Updates database
  5. Returns new avatar URL
  6. Updates UI immediately
6. Components Layer: components/
Navbar.jsx
Code
Purpose: Top navigation bar
Features:
  ├─> Logo and app name
  ├─> Theme toggle button
  ├─> User avatar dropdown
  └─> Admin link (if admin)

State Management:
  - Uses: useAuth() for user data
  - Uses: useTheme() for theme toggle
ChatHistorySidebar.jsx
Code
Purpose: Sidebar showing past conversations
Features:
  ├─> Grouped by date (Today, Yesterday, Week, Older)
  ├─> Search functionality
  ├─> Click to load conversation
  └─> Delete conversations

State:
  - Fetches: GET /api/chat/history
  - Groups chats by timestamp
  - Uses framer-motion for animations
FileUpload.jsx
Code
Purpose: Drag & drop file upload
Features:
  ├─> Drag and drop zone
  ├─> File validation (PDF, DOCX, TXT)
  ├─> Size limit (10MB)
  └─> Upload progress

Flow:
  1. User drops file
  2. Validates file
  3. POST /api/chat/upload-document
  4. Backend extracts text
  5. Saves to ChromaDB
  6. Shows success message
Visualization.jsx
Code
Purpose: Render charts from data
Types:
  ├─> Bar charts (sales by region)
  ├─> Pie charts (market share)
  ├─> Line charts (trends over time)
  └─> Tables (raw data)

Technology: Recharts library

How it works:
  1. Receives data from backend
  2. Transforms to Recharts format
  3. Renders appropriate chart type
SuggestedQuestions.jsx
Code
Purpose: Show clickable question suggestions
Features:
  ├─> Pre-defined questions
  ├─> Category badges
  ├─> Click to auto-send question

Connection:
  - Shown when chat is empty
  - onClick → sends question to Chat.jsx
ProtectedRoute.jsx
Code
Purpose: Route guard for authenticated pages
Logic:
  1. Check if user is logged in
  2. Check if route requires admin
  3. If not authorized → redirect to /login
  4. If authorized → show component

Usage:
<ProtectedRoute requireAdmin>
  <Admin />
</ProtectedRoute>
🔗 DATA FLOW EXAMPLES
Example 1: User Login
Code
┌─────────────┐
│ 1. Frontend │ User enters email/password in Login.jsx
└──────┬──────┘
       │
       v
┌─────────────┐
│ 2. API Call │ axios.post('/api/auth/login', {email, password})
└──────┬──────┘
       │
       v
┌─────────────┐
│ 3. Backend  │ routes/auth.py → login()
└──────┬──────┘
       │
       ├─> utils/security.py → verify_password()
       ├─> config/database.py → query users table
       └─> utils/security.py → create_access_token()
       │
       v
┌─────────────┐
│ 4. Response │ Returns: {access_token: "eyJhbGc..."}
└──────┬──────┘
       │
       v
┌─────────────┐
│ 5. Frontend │ Saves token → localStorage
│             │ Gets user info → GET /api/auth/me
│             │ Updates AuthContext → setUser()
│             │ Redirects to /chat
└─────────────┘
Example 2: Send Chat Message
Code
┌─────────────┐
│ 1. Frontend │ User types "Show sales by region" in Chat.jsx
└──────┬──────┘
       │
       v
┌─────────────┐
│ 2. API Call │ axios.post('/api/chat/query', {question: "..."})
│             │ Header: Authorization: Bearer {token}
└──────┬──────┘
       │
       v
┌─────────────┐
│ 3. Backend  │ routes/chat.py → chat_query()
└──────┬──────┘
       │
       ├─> middleware/auth.py → get_current_user() (verify token)
       ├─> utils/ai_agent.py → query("Show sales...") 
       │   ├─> Connects to MySQL
       │   ├─> Sends to OpenAI GPT
       │   ├─> Generates SQL query
       │   ├─> Executes on MySQL
       │   └─> Extracts visualization data
       ├─> models/chat.py → save to chat_history table
       │
       v
┌─────────────┐
│ 4. Response │ Returns: {
│             │   answer: "Here are sales by region...",
│             │   visualizations: [{type: "bar", data: {...}}]
│             │ }
└──────┬──────┘
       │
       v
┌─────────────┐
│ 5. Frontend │ Adds to messages array
│             │ Visualization.jsx renders chart
│             │ Scrolls to bottom
└─────────────┘
Example 3: Upload Document
Code
┌─────────────┐
│ 1. Frontend │ User drops PDF file in FileUpload.jsx
└──────┬──────┘
       │
       v
┌─────────────┐
│ 2. API Call │ axios.post('/api/chat/upload-document', FormData)
└──────┬──────┘
       │
       v
┌─────────────┐
│ 3. Backend  │ routes/chat.py → upload_document()
└──────┬──────┘
       │
       ├─> Saves file temporarily
       ├─> utils/rag_engine.py → extract_text_from_file()
       │   └─> Reads PDF, extracts text
       ├─> utils/rag_engine.py → add_document()
       │   ├─> Splits text into chunks
       │   ├─> Creates embeddings with OpenAI
       │   └─> Saves to vector_db/user_3/
       ├─> models/document.py → save to documents table
       │
       v
┌─────────────┐
│ 4. Response │ Returns: {filename, file_size, id}
└──────┬──────┘
       │
       v
┌─────────────┐
│ 5. Frontend │ Shows success message
│             │ Adds to uploadedDocuments list
│             │ Enables "Document Mode" toggle
└─────────────┘
🎯 KEY TECHNOLOGIES & WHY
Technology	Purpose	Why Used
FastAPI	Backend framework	Fast, modern, auto-docs, async support
SQLite	User database	Lightweight, no setup, perfect for auth
MySQL	Business data	Your existing BI data lives here
SQLAlchemy	ORM	Type-safe database queries
JWT	Authentication	Stateless, secure, industry standard
bcrypt/argon2	Password hashing	Secure, slow (prevents brute force)
LangChain	AI framework	Pre-built SQL agents, RAG pipelines
OpenAI GPT	AI model	Natural language → SQL, document Q&A
ChromaDB	Vector database	Fast similarity search for RAG
React	Frontend framework	Component-based, fast, popular
Vite	Build tool	10x faster than webpack
Tailwind CSS	Styling	Utility-first, dark mode built-in
Axios	HTTP client	Interceptors, easy error handling
Recharts	Charting	React-native, responsive charts
Framer Motion	Animations	Smooth, declarative animations
💡 SUMMARY OF CONNECTIONS
Code
Frontend (React)
    ↓
  axios.js (HTTP client)
    ↓
Backend (FastAPI) - main.py
    ↓
routes/ (API endpoints)
    ↓
middleware/auth.py (check if logged in)
    ↓
models/ (database structure)
    ↓
utils/security.py (passwords, JWT)
utils/ai_agent.py (SQL queries)
utils/rag_engine.py (document chat)
    ↓
config/database.py
    ↓
SQLite (users) + MySQL (BI data) + ChromaDB (embeddings)
🚀 REQUEST LIFECYCLE
User action (click button, type message)
Component state updates (React useState)
API call via axios (axios.post(...))
Request interceptor adds JWT token
Backend receives request at route endpoint
Middleware verifies token and user
Route function processes request
Utils/AI performs AI/database operations
Database stores/retrieves data
Response returns to frontend
Response interceptor handles errors
Component updates with new data
UI re-renders with changes
