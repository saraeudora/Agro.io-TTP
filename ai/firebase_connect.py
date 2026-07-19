import firebase_admin
from firebase_admin import credentials, db
import pandas as pd
import json


# --- CONFIG ---
SERVICE_ACCOUNT_PATH = "serviceAccountKey.json"

DATABASE_URL = "https://agro-io-database-default-rtdb.asia-southeast1.firebasedatabase.app"

# Temporary path before ESP32 is connected
DATA_PATH = "farms"


def init_firebase():
    if not firebase_admin._apps:
        cred = credentials.Certificate(SERVICE_ACCOUNT_PATH)
        firebase_admin.initialize_app(
            cred,
            {"databaseURL": DATABASE_URL}
        )


def fetch_readings(path=DATA_PATH):

    init_firebase()

    ref = db.reference(path)
    data = ref.get()

    if not data:
        print(f"No data found at path: {path}")
        return pd.DataFrame()


    records = []


    for farm_id, farm_data in data.items():

        if not isinstance(farm_data, dict):
            continue


        # Check if data is nested
        nested_found = False

        for key, value in farm_data.items():

            if isinstance(value, dict):

                record = value.copy()
                record["farm_id"] = key
                records.append(record)

                nested_found = True


        # Normal structure
        if not nested_found:

            record = farm_data.copy()
            record["farm_id"] = farm_id
            records.append(record)


    df = pd.DataFrame(records)

    return df


if __name__ == "__main__":

    df = fetch_readings()

    if not df.empty:

        df.to_csv("dataset.csv", index=False)

        print(f"Saved {len(df)} readings to dataset.csv")
        print(df)

        print("\nColumns found:")
        print(list(df.columns))

    else:
        print("No data pulled — check Firebase path.")