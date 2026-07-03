import type { HouseFeatures, HouseRecord, MarketSegments, MarketSummary } from "./types";

const pythonApiBase = process.env.PYTHON_API_URL ?? "http://localhost:8001";
const javaApiBase = process.env.JAVA_API_URL ?? "http://localhost:8080";

async function readJson<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url, {
      ...init,
      headers: {
        "content-type": "application/json",
        ...init?.headers
      },
      cache: "no-store"
    });
  } catch (error) {
    throw new Error(serviceUnavailableMessage(url, error));
  }

  if (!response.ok) {
    const message = await parseBackendError(response);
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

async function parseBackendError(response: Response) {
  const fallback = `Backend service returned status ${response.status}. Please check the service logs and confirm it is running.`;

  try {
    const body = await response.json();
    const detail = body.detail ?? body.message;

    if (detail) {
      return typeof detail === "string" ? detail : JSON.stringify(detail);
    }
  } catch {
    return fallback;
  }

  return fallback;
}

function serviceUnavailableMessage(url: string, error: unknown) {
  const serviceName = url.includes(":8001")
    ? "Python estimator API"
    : url.includes(":8080")
      ? "Java market API"
      : url.includes(":8000")
        ? "ML prediction API"
        : "backend service";
  const detail = error instanceof Error && error.message ? ` Details: ${error.message}` : "";

  return `${serviceName} is not reachable. Please check that the backend service is running and that its URL is configured correctly.${detail}`;
}

export function estimatePrice(features: HouseFeatures) {
  return readJson(`${pythonApiBase}/estimate`, {
    method: "POST",
    body: JSON.stringify(features)
  });
}

export function getEstimateHistory() {
  return readJson(`${pythonApiBase}/history`);
}

export function getMarketSummary() {
  return readJson<MarketSummary>(`${javaApiBase}/api/market/summary`);
}

export function getMarketSegments() {
  return readJson<MarketSegments>(`${javaApiBase}/api/market/segments`);
}

export function getMarketRecords(searchParams = "") {
  const suffix = searchParams ? `?${searchParams}` : "";
  return readJson<HouseRecord[]>(`${javaApiBase}/api/market/records${suffix}`);
}

export function runWhatIf(features: HouseFeatures) {
  return readJson(`${javaApiBase}/api/market/what-if`, {
    method: "POST",
    body: JSON.stringify(features)
  });
}
