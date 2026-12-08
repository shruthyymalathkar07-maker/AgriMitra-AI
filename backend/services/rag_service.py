import os
import json

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
KNOWLEDGE_PATH = os.path.join(PROJECT_ROOT, "knowledge_base", "banana_farming.json")

def search_knowledge_base(query: str, detected_condition: str = None) -> str:
    """Searches agricultural RAG knowledge base for grounding context."""
    if not os.path.exists(KNOWLEDGE_PATH):
        return ""

    try:
        with open(KNOWLEDGE_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)

        diseases = data.get("diseases", {})
        query_lower = query.lower()

        matched_context = []

        # If a disease condition was scanned, add that disease info first
        if detected_condition and detected_condition in diseases:
            d_info = diseases[detected_condition]
            matched_context.append(
                f"Scanned Condition: {d_info.get('name')}\n"
                f"Symptoms: {d_info.get('symptoms', {}).get('en', '')}\n"
                f"Causes: {d_info.get('causes', {}).get('en', '')}\n"
                f"Precautions: {d_info.get('precautions', {}).get('en', '')}\n"
                f"Management: {d_info.get('management', {}).get('en', '')}\n"
            )

        # Keyword matching across all disease knowledge
        for key, d_info in diseases.items():
            if key != detected_condition:
                name = d_info.get("name", "").lower()
                symptoms = d_info.get("symptoms", {}).get("en", "").lower()
                if any(w in query_lower for w in [key, name, "water", "irrigation", "yellow", "black", "spot", "wilt", "leaf"]):
                    matched_context.append(
                        f"Disease: {d_info.get('name')}\n"
                        f"Management: {d_info.get('management', {}).get('en', '')}\n"
                    )

        return "\n---\n".join(matched_context[:3])
    except Exception as e:
        print(f"RAG Knowledge retrieval notice: {e}")
        return ""
