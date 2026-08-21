import os

from dotenv import load_dotenv
from openai import OpenAI


load_dotenv()


NVIDIA_API_KEY = os.getenv("NVIDIA_API_KEY")


client = OpenAI(
    base_url="https://integrate.api.nvidia.com/v1",
    api_key=NVIDIA_API_KEY,
    timeout=30
)


def ask_ai(question: str, context: str):

    prompt = f"""
You are an AI assistant that answers questions about a user's document.

Answer the user's question using ONLY the provided document context.

If the answer cannot be found in the context, say:
"Bu bilgi belgede bulunamadı."

Document context:
{context}

User question:
{question}
"""

    response = client.chat.completions.create(
        model="meta/llama-3.1-70b-instruct",
        messages=[
            {
                "role": "system",
                "content": "You are a helpful document assistant."
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0.2,
        max_tokens=500
    )

    return response.choices[0].message.content