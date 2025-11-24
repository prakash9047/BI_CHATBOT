import os
import re
import json
from langchain_openai import ChatOpenAI
from langchain_community.agent_toolkits import create_sql_agent
from langchain_community.utilities import SQLDatabase
from config.database import get_mysql_engine

class AIBIAgent:
    def __init__(self):
        self.engine = get_mysql_engine()
        self.db = SQLDatabase(engine=self.engine)
        self.llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
        self.agent = create_sql_agent(
            llm=self.llm,
            db=self.db,
            agent_type="openai-tools",
            verbose=True,
            handle_parsing_errors=True
        )
    
    def query(self, question: str) -> dict:
        """Execute query and return results"""
        try:
            result = self.agent.invoke({"input": question})
            output = result.get("output", "No result found.")
            
            # Analyze and extract visualizations
            visualizations = self.extract_visualizations(output, question)
            
            return {
                "answer": output,
                "visualizations": visualizations,
                "success": True
            }
        except Exception as e:
            return {
                "answer": f"Error processing query: {str(e)}",
                "visualizations": [],
                "success": False
            }
    
    def extract_visualizations(self, text_response: str, user_question: str) -> list:
        """Extract data for visualizations using LLM"""
        prompt = f"""
        Analyze this database query response and extract structured data for visualization.
        
        USER QUESTION: {user_question}
        QUERY RESPONSE: {text_response}
        
        Extract data in this JSON format:
        {{
            "has_data": true/false,
            "visualizations": [
                {{
                    "title": "Chart title",
                    "type": "bar|pie|line|table",
                    "data": {{
                        "labels": ["label1", "label2"],
                        "values": [100, 200]
                    }}
                }}
            ]
        }}
        
        Return ONLY the JSON, no other text.
        """
        
        try:
            response = self.llm.invoke(prompt)
            json_match = re.search(r'\{.*\}', response.content, re.DOTALL)
            if json_match:
                result = json.loads(json_match.group(0))
                return result.get("visualizations", [])
        except:
            pass
        
        return []

# Singleton instance
_agent_instance = None

def get_ai_agent() -> AIBIAgent:
    """Get or create AI agent instance"""
    global _agent_instance
    if _agent_instance is None:
        _agent_instance = AIBIAgent()
    return _agent_instance