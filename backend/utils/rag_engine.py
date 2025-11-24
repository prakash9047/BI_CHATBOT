import os
from typing import List, Dict, Any
from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain_community.vectorstores import Chroma
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.chains import ConversationalRetrievalChain
from langchain.memory import ConversationBufferMemory
import pypdf
import docx
import tempfile

class RAGEngine:
    def __init__(self):
        self.embeddings = OpenAIEmbeddings()
        self.llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
        self.vector_stores = {}  # Store per user
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200
        )
    
    def extract_text_from_file(self, file_path: str, file_type: str) -> str:
        """Extract text from uploaded file"""
        try:
            if file_type == "application/pdf":
                return self._extract_from_pdf(file_path)
            elif file_type in ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/msword"]:
                return self._extract_from_docx(file_path)
            elif file_type == "text/plain":
                with open(file_path, 'r', encoding='utf-8') as f:
                    return f.read()
            else:
                return ""
        except Exception as e:
            print(f"Error extracting text: {e}")
            return ""
    
    def _extract_from_pdf(self, file_path: str) -> str:
        """Extract text from PDF"""
        text = ""
        with open(file_path, 'rb') as file:
            pdf_reader = pypdf.PdfReader(file)
            for page in pdf_reader.pages:
                text += page.extract_text() + "\n"
        return text
    
    def _extract_from_docx(self, file_path: str) -> str:
        """Extract text from DOCX"""
        doc = docx.Document(file_path)
        return "\n".join([paragraph.text for paragraph in doc.paragraphs])
    
    def add_document(self, user_id: int, text: str, metadata: Dict[str, Any]) -> str:
        """Add document to user's vector store"""
        try:
            # Split text into chunks
            chunks = self.text_splitter.split_text(text)
            
            # Create or get user's vector store
            persist_directory = f"./vector_db/user_{user_id}"
            
            if user_id not in self.vector_stores:
                self.vector_stores[user_id] = Chroma(
                    persist_directory=persist_directory,
                    embedding_function=self.embeddings
                )
            
            # Add documents
            self.vector_stores[user_id].add_texts(
                texts=chunks,
                metadatas=[metadata] * len(chunks)
            )
            
            return "success"
        except Exception as e:
            print(f"Error adding document: {e}")
            return str(e)
    
    def query_documents(self, user_id: int, question: str, chat_history: List = None) -> Dict[str, Any]:
        """Query user's documents"""
        try:
            if user_id not in self.vector_stores:
                persist_directory = f"./vector_db/user_{user_id}"
                if not os.path.exists(persist_directory):
                    return {
                        "answer": "No documents uploaded yet. Please upload documents to chat with them.",
                        "sources": []
                    }
                
                self.vector_stores[user_id] = Chroma(
                    persist_directory=persist_directory,
                    embedding_function=self.embeddings
                )
            
            # Create retrieval chain
            memory = ConversationBufferMemory(
                memory_key="chat_history",
                return_messages=True,
                output_key="answer"
            )
            
            qa_chain = ConversationalRetrievalChain.from_llm(
                llm=self.llm,
                retriever=self.vector_stores[user_id].as_retriever(search_kwargs={"k": 3}),
                memory=memory,
                return_source_documents=True
            )
            
            result = qa_chain({"question": question, "chat_history": chat_history or []})
            
            return {
                "answer": result["answer"],
                "sources": [doc.metadata for doc in result.get("source_documents", [])]
            }
        except Exception as e:
            print(f"Error querying documents: {e}")
            return {
                "answer": f"Error: {str(e)}",
                "sources": []
            }

# Singleton
_rag_engine = None

def get_rag_engine() -> RAGEngine:
    global _rag_engine
    if _rag_engine is None:
        _rag_engine = RAGEngine()
    return _rag_engine