from fastapi import FastAPI
from schemas import HouseFeatures
from service import predict_price

app = FastAPI(
    title="Property Estimator API"
)

prediction_history = []


@app.get("/health")
def health():
    return {
        "status": "UP"
    }


@app.post("/estimate")
def estimate(property_details: HouseFeatures):

    result = predict_price(
        property_details.model_dump()
    )

    prediction_history.append({
        "input": property_details.model_dump(),
        "prediction": result
    })

    return result

@app.get("/history")
def history():
    return prediction_history
