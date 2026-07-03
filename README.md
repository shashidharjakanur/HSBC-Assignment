# Housing Price Portal

A full-stack housing price application with a machine-learning prediction service, a Python estimator API, a Java market analysis API, and a unified Next.js frontend.

## Services

- `ml-api`: FastAPI service that serves the trained scikit-learn regression model.
- `python-api`: FastAPI estimator backend that validates property inputs, calls the ML API, and keeps estimate history for the current session.
- `java-api`: Spring Boot market analysis backend with summary, segment, record, health, and what-if endpoints.
- `portal`: Next.js App Router frontend for the estimator and market dashboard.

## Prerequisites

Use either Docker or local tooling.

- Docker Desktop with Docker Compose
- Or local setup:
  - Python 3.12+
  - Java 21
  - Node.js 20+
  - npm

## Run With Docker

From the repository root:

```bash
docker compose up --build
```

Open:

- Frontend: http://localhost:3000
- ML API docs: http://localhost:8000/docs
- Python API docs: http://localhost:8001/docs
- Java API docs: http://localhost:8080/swagger-ui.html
- Java API health: http://localhost:8080/api/market/health

Stop the services:

```bash
docker compose down
```

## Run Locally

Start each service in a separate terminal.

### 1. ML API

```bash
cd ml-api
python -m pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

Health check:

```bash
curl http://localhost:8000/health
```

### 2. Python Estimator API

```bash
cd python-api
python -m pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8001
```

Health check:

```bash
curl http://localhost:8001/health
```

### 3. Java Market API

Linux/macOS:

```bash
cd java-api
./mvnw spring-boot:run
```

Windows PowerShell:

```powershell
cd java-api
.\mvnw.cmd spring-boot:run
```

Health check:

```bash
curl http://localhost:8080/api/market/health
```

Swagger UI:

```text
http://localhost:8080/swagger-ui.html
```

### 4. Next.js Portal

```bash
cd portal
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

## Useful Endpoints

ML API:

- `GET /health`
- `GET /model-info`
- `POST /predict` for single property estimates and batch estimates using `{ "properties": [...] }`

Python Estimator API:

- `GET /health`
- `POST /estimate`
- `GET /history`

Java Market API:

- `GET /api/market/health`
- `GET /api/market/summary`
- `GET /api/market/segments`
- `GET /api/market/records`
- `POST /api/market/what-if`

Next.js Portal API routes:

- `POST /api/estimate`
- `GET /api/history`
- `GET /api/market`
- `GET /api/market/segments`
- `GET /api/market/records`
- `POST /api/market/what-if`

## Environment Variables

Local defaults are already configured.

For Docker Compose, service URLs are set in `docker-compose.yml`:

```text
ML_API_URL=http://ml-api:8000/predict
PYTHON_API_URL=http://python-api:8001
JAVA_API_URL=http://java-api:8080
MARKET_DATASET_PATH=/app/data/training_properties.csv
```

For local runs, defaults are:

```text
ML_API_URL=http://localhost:8000/predict
PYTHON_API_URL=http://localhost:8001
JAVA_API_URL=http://localhost:8080
```

## Data And Model

The trained model uses the priced dataset at:

```text
data/training_properties.csv
```

The Java market API reads the same priced dataset through `MARKET_DATASET_PATH`.

Sample prediction-only records are stored at:

```text
data/sample_properties.csv
```

`data/sample_properties.csv` contains feature columns without a `price` target column, so it is suitable as prediction input data but not as supervised training data.

To retrain the model:

```bash
cd ml-api
python train_model.py
```

This regenerates:

```text
model.pkl
metrics.json
```

## Verification Commands

Run these from the repository root after installing dependencies:

```bash
python -m compileall ml-api python-api
```

```bash
cd java-api
./mvnw test
```

```bash
cd portal
npm run build
```
