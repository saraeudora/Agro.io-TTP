import joblib
import pandas as pd


MODEL_FILE = "moisture_model.pkl"



def load_model():

    return joblib.load(MODEL_FILE)



def predict_moisture(
        model,
        temperature,
        humidity
):

    data = pd.DataFrame([
        {
            "temperature": temperature,
            "humidity": humidity
        }
    ])


    prediction = model.predict(data)[0]


    return prediction



if __name__ == "__main__":


    model = load_model()


    # Example sensor values
    predicted = predict_moisture(
        model,
        temperature=28,
        humidity=72
    )


    print(
        f"Predicted soil moisture: {predicted:.2f}"
    )

    