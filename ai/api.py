from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from chatbot import ask_chatbot
from firebase_connect import fetch_readings
import joblib

app = FastAPI()

# Allow your React dev server (and later, your deployed frontend) to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # add your deployed URL later
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str
    farm_id: str | None = None  # optional: which farm the question is about

@app.get("/")
def home():
    return {"status": "Agro.io AI chatbot running"}

@app.post("/chat")
async def chat(req: ChatRequest):

    farm_data = {
        "crop": "chili",
        "temperature": 32,
        "humidity": 70,
        "soil_moisture": 40
    }

    answer = ask_chatbot(
        req.message,
        farm_data
    )

    return {
        "reply": answer
    }

@app.post("/predict")
def predict(data: dict):

    model = joblib.load(
        "soil_prediction.pkl"
    )

    prediction = model.predict(
        [[
            data["temperature"],
            data["humidity"]
        ]]
    )

    return {
        "predicted_soil_moisture": round(float(prediction[0]),2)
    }