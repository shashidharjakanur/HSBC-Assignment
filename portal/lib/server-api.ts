import type { HouseFeatures, HouseRecord, MarketSegments, MarketSummary } from "./types";

const pythonApiBase = process.env.PYTHON_API_URL ?? "http://localhost:8001";
const javaApiBase = process.env.JAVA_API_URL ?? "http://localhost:8080";

async function readJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...init?.headers
    },
    cache: "no-store"
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(body || `Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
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
