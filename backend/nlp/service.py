import json
import os
# import openai

class NLPProvider:
    def process_text(self, text):
        raise NotImplementedError

class OpenAINLPProvider(NLPProvider):
    def process_text(self, text):
        # Placeholder for actual OpenAI integration
        # api_key = os.getenv('OPENAI_API_KEY')
        # if not api_key:
        #     return self.mock_response(text)
        
        # For now, return a mock response to unblock development
        return self.mock_response(text)

    def mock_response(self, text):
        # Simple keyword matching for mock
        category = "General"
        priority = "LOW"
        if "fan" in text.lower() or "light" in text.lower():
            category = "Electrical"
        elif "water" in text.lower():
            category = "Plumbing"
            priority = "HIGH"
        elif "clean" in text.lower():
            category = "Cleanliness"
        
        return {
            "title": text[:50] + "..." if len(text) > 50 else text,
            "description": text, # In real NLP, this might be summarized
            "category": category,
            "priority": priority
        }

def get_nlp_provider():
    return OpenAINLPProvider()
