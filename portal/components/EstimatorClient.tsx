"use client";

import { useEffect, useMemo, useState } from "react";
import { FeatureForm } from "@/components/FeatureForm";
import { ValueBars } from "@/components/ValueBars";
import { featureFields } from "@/lib/fields";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { EstimateHistoryItem, HouseFeatures, PredictionResponse } from "@/lib/types";

async function postJson<T>(url: string, payload?: unknown): Promise<T> {
  const response = await fetch(url, {
    method: payload ? "POST" : "GET",
    headers: payload ? { "content-type": "application/json" } : undefined,
    body: payload ? JSON.stringify(payload) : undefined
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message ?? "Request failed");
  }

  return response.json() as Promise<T>;
}

export function EstimatorClient() {
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [history, setHistory] = useState<EstimateHistoryItem[]>([]);
  const [error, setError] = useState("");

  async function refreshHistory() {
    setHistory(await postJson<EstimateHistoryItem[]>("/api/history"));
  }

  useEffect(() => {
    refreshHistory().catch(() => setHistory([]));
  }, []);

  async function handleEstimate(features: HouseFeatures) {
    setError("");
    try {
      const prediction = await postJson<PredictionResponse>("/api/estimate", features);
      setResult(prediction);
      await refreshHistory();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Prediction failed");
    }
  }

  const comparisonData = useMemo(
    () =>
      history.slice(-4).map((item, index) => ({
        label: `Estimate ${history.length - history.slice(-4).length + index + 1}`,
        value: item.prediction.predicted_price
      })),
    [history]
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="rounded-md border border-line bg-white p-5 shadow-panel">
        <h1 className="text-2xl font-semibold text-ink">Property Value Estimator</h1>
        <p className="mt-1 text-sm text-gray-600">Python API submission backed by the ML model.</p>
        <div className="mt-5">
          <FeatureForm submitLabel="Estimate price" onSubmit={handleEstimate} />
        </div>
        {error ? <p className="mt-4 text-sm text-red-700">{error}</p> : null}
      </section>

      <section className="rounded-md border border-line bg-white p-5 shadow-panel">
        <h2 className="text-lg font-semibold text-ink">Latest Prediction</h2>
        <div className="mt-4 rounded-md bg-mist p-4">
          <p className="text-sm text-gray-600">Predicted price</p>
          <p className="mt-1 text-3xl font-semibold text-teal">
            {result ? formatCurrency(result.predicted_price) : "Run an estimate"}
          </p>
        </div>
        {comparisonData.length ? (
          <div className="mt-5">
            <h3 className="mb-3 text-sm font-semibold text-ink">Recent comparison</h3>
            <ValueBars data={comparisonData} />
          </div>
        ) : null}
      </section>

      <section className="rounded-md border border-line bg-white p-5 shadow-panel lg:col-span-2">
        <h2 className="text-lg font-semibold text-ink">Estimate History</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="py-2 pr-4">Price</th>
                {featureFields.map((field) => (
                  <th key={field.name} className="py-2 pr-4 font-semibold">
                    {field.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {history.map((item, index) => (
                <tr key={`${item.prediction.predicted_price}-${index}`} className="border-b border-line">
                  <td className="py-2 pr-4 font-semibold text-teal">
                    {formatCurrency(item.prediction.predicted_price)}
                  </td>
                  {featureFields.map((field) => (
                    <td key={field.name} className="py-2 pr-4">
                      {formatNumber(item.input[field.name])}
                    </td>
                  ))}
                </tr>
              ))}
              {!history.length ? (
                <tr>
                  <td className="py-4 text-gray-600" colSpan={featureFields.length + 1}>
                    No estimates yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
