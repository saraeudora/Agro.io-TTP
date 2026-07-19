
import requests


SYSTEM_PROMPT = """
You are Agro.io, an intelligent AI farming assistant.

Your role:
- Help farmers solve crop, irrigation, soil, and sensor-related problems.
- Be friendly and conversational.

Response behaviour:

1. If the farmer gives a vague statement:
Example:
"My farm is not good"
"My plants look bad"

Ask a short follow-up question to understand the issue.

2. If the farmer provides a clear problem:
Example:
"My chili leaves are yellow"
"My soil is too dry"

Give a practical recommendation immediately.
Do not ask unnecessary questions.

3. Always use available sensor data when relevant:
- Temperature
- Humidity
- Soil moisture

4. Keep answers concise:
- Maximum 3-5 sentences.
- Avoid long reports.
- Sound like a helpful farm assistant, not a textbook.

Your goal is to understand the farmer and provide useful action.
"""


# Quick human responses
GREETINGS = [
    "hi",
    "hello",
    "hey",
    "yo",
    "sup",
    "hiya",
    "good morning",
    "good afternoon",
    "good evening"
]

THANKS = [
    "thanks",
    "thank you",
    "thx",
    "ty",
    "appreciate it",
    "cheers"
]

BYES = [
    "bye",
    "goodbye",
    "see ya",
    "later",
    "cya"
]


CONCERNS = [
    "farm is not good",
    "farm is bad",
    "not looking good",
    "something wrong"
]


def quick_reply(message: str) -> str | None:

    msg = message.strip().lower()

    # remove punctuation
    msg_clean = re.sub(
        r"[^a-z\s]",
        "",
        msg
    )


    # Greetings
    if (
        msg_clean in GREETINGS
        or any(msg_clean.startswith(g) for g in GREETINGS)
    ):
        return "Hey! How's the farm looking today?"


    # Farm problems
    if any(
        concern in msg_clean 
        for concern in CONCERNS
    ):
        return (
            "I'm sorry to hear that. "
            "Can you tell me what problem you noticed? "
            "Are the plants having issues with leaves, growth, pests, or watering?"
        )


    # Thanks
    if any(
        t in msg_clean 
        for t in THANKS
    ):
        return "No problem, happy to help!"


    # Goodbye
    if any(
        b in msg_clean 
        for b in BYES
    ):
        return "Take care, good luck with your farm!"


    return None



def ask_chatbot(
    message: str,
    farm_data: dict,
    chat_history=""
) -> str:


    # 1. Handle simple conversations first
    reply = quick_reply(message)

    if reply:
        return reply



    # 2. Add farm information

    context = f"""
Farm Information:

Crop:
{farm_data.get('crop','Unknown')}

Temperature:
{farm_data.get('temperature','Unknown')} °C

Humidity:
{farm_data.get('humidity','Unknown')} %

Soil Moisture:
{farm_data.get('soil_moisture','Unknown')} %

Previous Conversation:
{chat_history}
"""


    prompt = f"""
{SYSTEM_PROMPT}


{context}


Farmer:
{message}


Agro.io Assistant:
"""


    response = requests.post(

        "http://localhost:11434/api/generate",

        json={

            "model": "phi3:mini",

            "prompt": prompt,

            "stream": False,

            "options": {

                "temperature": 0.3,

                "num_predict": 150

            }

        }

    )


    result = response.json()


    return result["response"].strip()