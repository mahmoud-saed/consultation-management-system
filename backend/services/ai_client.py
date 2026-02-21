import json
import logging

from django.conf import settings

logger = logging.getLogger(__name__)


def _mock_summary(symptoms: str, diagnosis: str) -> str:
    data = {
        "summary": (
            f"Patient presents with: {symptoms}."
            + (f" Preliminary diagnosis: {diagnosis}." if diagnosis else "")
        ),
        "possible_causes": [
            "Viral infection",
            "Bacterial infection",
            "Allergic reaction",
        ],
        "next_steps": [
            "Complete blood count (CBC)",
            "Rest and adequate hydration",
            "Follow-up in 5-7 days if symptoms persist",
        ],
        "red_flags": [
            "High fever above 39.5 C lasting more than 3 days",
            "Difficulty breathing or shortness of breath",
            "Severe dehydration signs",
        ],
    }
    return json.dumps(data, indent=2)


def _openai_summary(symptoms: str, diagnosis: str) -> str:
    from openai import OpenAI

    client = OpenAI(api_key=settings.OPENAI_API_KEY)

    user_content = f"Symptoms: {symptoms}"
    if diagnosis:
        user_content += f"\nDiagnosis: {diagnosis}"

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {
                "role": "system",
                "content": (
                    "You are a medical assistant AI. Given a patient's symptoms and "
                    "optional diagnosis, return a JSON object with exactly these keys:\n"
                    '  "summary": a concise clinical summary (string),\n'
                    '  "possible_causes": a list of possible causes (array of strings),\n'
                    '  "next_steps": recommended next steps (array of strings),\n'
                    '  "red_flags": warning signs to watch for (array of strings).\n'
                    "Return ONLY valid JSON, no markdown fences."
                ),
            },
            {"role": "user", "content": user_content},
        ],
        temperature=0.3,
    )

    return response.choices[0].message.content.strip()


def generate_summary(symptoms: str, diagnosis: str) -> str:
    provider = getattr(settings, "AI_PROVIDER", "mock")

    if provider == "openai":
        return _openai_summary(symptoms, diagnosis)

    return _mock_summary(symptoms, diagnosis)
