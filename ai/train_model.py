import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
import joblib


DATA_FILE = "dataset.csv"
MODEL_OUT = "moisture_model.pkl"


# Target we want AI to predict
TARGET_COL = "moisture"


# Available inputs from Firebase
FEATURE_COLS = [
    "temperature",
    "humidity"
]


def load_and_prepare(path=DATA_FILE):

    df = pd.read_csv(path)


    print("Original columns:")
    print(list(df.columns))


    # Remove rows without sensor data
    df = df.dropna(
        subset=FEATURE_COLS + [TARGET_COL]
    )


    # Remove invalid sensor values
    df = df[
        (df["temperature"] > 0) &
        (df["humidity"] > 0) &
        (df["moisture"] > 0)
    ]


    return df



def train(df):

    X = df[FEATURE_COLS]

    y = df[TARGET_COL]


    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42
    )


    model = RandomForestRegressor(
        n_estimators=100,
        random_state=42
    )


    model.fit(
        X_train,
        y_train
    )


    score = model.score(
        X_test,
        y_test
    )


    print(f"R² score: {score:.3f}")


    return model



if __name__ == "__main__":


    df = load_and_prepare()


    print(f"Loaded {len(df)} rows for training")


    print(df)


    if len(df) < 5:

        print(
            "Not enough data. Collect more sensor readings."
        )


    else:

        model = train(df)


        joblib.dump(
            model,
            MODEL_OUT
        )


        print(
            f"Model saved as {MODEL_OUT}"
        )