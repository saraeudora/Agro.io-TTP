import pandas as pd
from sklearn.ensemble import RandomForestRegressor
import joblib


# Load historical data
df = pd.read_csv("sensor_history.csv")


# Features
X = df[
    [
        "temperature",
        "humidity"
    ]
]


# Target
y = df["soil_moisture"]


# Train model
model = RandomForestRegressor(
    n_estimators=100,
    random_state=42
)


model.fit(X, y)


# Save model
joblib.dump(
    model,
    "soil_prediction.pkl"
)


print("Model trained successfully!")