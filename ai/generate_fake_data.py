import pandas as pd
import random
from datetime import datetime, timedelta


data = []

start_date = datetime.now() - timedelta(days=30)

soil = 50

for i in range(720):  # every hour for 30 days

    date = start_date + timedelta(hours=i)

    temperature = random.uniform(25, 35)

    humidity = random.uniform(60, 90)

    # simulate soil moisture decreasing naturally
    soil -= random.uniform(0.2, 1)

    # watering event
    if random.random() < 0.08:
        soil += random.uniform(15, 30)

    soil = max(20, min(90, soil))


    data.append({
        "timestamp": date,
        "temperature": round(temperature,2),
        "humidity": round(humidity,2),
        "soil_moisture": round(soil,2),
        "crop": "chili"
    })


df = pd.DataFrame(data)

df.to_csv(
    "sensor_history.csv",
    index=False
)

print("Fake sensor data generated!")