
import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
model = os.getenv("GEMINI_MODEL")

print("Testing Gemini connection...")
print("Model:", model)

if not api_key:
    raise ValueError("GEMINI_API_KEY is missing.")

client = genai.Client(api_key=api_key)

try:
    response = client.models.generate_content(
        model=model,
        contents="Reply with exactly: Gemini connection successful."
    )

    print("\nSUCCESS")
    print(response.text)

except Exception as error:
    print("\nFAILED")
    print(type(error).__name__)
    print(error)
