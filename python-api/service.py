import os

import requests
from fastapi import HTTPException

ML_API_URL = os.getenv("ML_API_URL", "http://localhost:8000/predict")


def predict_price(data):
    try:
        response = requests.post(
            ML_API_URL,
            json=data,
            timeout=10
        )

        response.raise_for_status()
    except requests.RequestException as exc:
        raise HTTPException(
            status_code=502,
            detail=f"ML prediction service is unavailable: {exc}"
        ) from exc

    return response.json()
