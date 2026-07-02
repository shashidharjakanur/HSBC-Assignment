import json
from pathlib import Path

import joblib
import pandas as pd


class HousingPriceModel:

    def __init__(self):
        base_path = Path(__file__).resolve().parent
        self.model = joblib.load(base_path / "model.pkl")

        with open(base_path / "metrics.json") as file:
            self.metrics = json.load(file)

    def predict(self, input_data):

        dataframe = pd.DataFrame(input_data)

        prediction = self.model.predict(dataframe)
        prediction_floor = self.metrics.get("prediction_floor", 0)
        prediction = [max(float(value), prediction_floor) for value in prediction]

        return prediction

    def get_metrics(self):
        return self.metrics


model_service = HousingPriceModel()
