"use client";

import { useMemo, useState } from "react";
import { FeatureForm } from "@/components/FeatureForm";
import { ValueBars } from "@/components/ValueBars";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { HouseFeatures, HouseRecord, MarketSegments, MarketSummary, PredictionResponse } from "@/lib/types";

type SortKey = "price" | "squareFootage" | "schoolRating";

type Props = {
  initialSummary: MarketSummary | null;
  initialSegments: MarketSegments | null;
  initialRecords: HouseRecord[];
  initialError?: string;
};

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message ?? "Request failed");
  }

  return response.json() as Promise<T>;
}

function toCsv(records: HouseRecord[]) {
  const headers = [
    "squareFootage",
    "bedrooms",
    "bathrooms",
    "yearBuilt",
    "lotSize",
    "distanceToCityCenter",
    "schoolRating",
    "price"
  ];

  const rows = records.map((record) => headers.map((header) => record[header as keyof HouseRecord]).join(","));
  return [headers.join(","), ...rows].join("\n");
}

export function MarketClient({ initialSummary, initialSegments, initialRecords, initialError }: Props) {
  const [records, setRecords] = useState(initialRecords);
  const [bedrooms, setBedrooms] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("price");
  const [whatIf, setWhatIf] = useState<PredictionResponse | null>(null);
  const [error, setError] = useState(initialError ?? "");

  const sortedRecords = useMemo(
    () => [...records].sort((a, b) => Number(b[sortKey]) - Number(a[sortKey])),
    [records, sortKey]
  );

  const bedroomOptions = useMemo(
    () => Array.from(new Set(initialRecords.map((record) => record.bedrooms))).sort((a, b) => a - b),
    [initialRecords]
  );

  async function applyFilters(nextBedrooms = bedrooms) {
    setError("");
    const params = new URLSearchParams();

    if (nextBedrooms) {
      params.set("bedrooms", nextBedrooms);
    }

    try {
      setRecords(await requestJson<HouseRecord[]>(`/api/market/records?${params.toString()}`));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load records");
    }
  }

  async function runScenario(features: HouseFeatures) {
    setError("");
    try {
      setWhatIf(
        await requestJson<PredictionResponse>("/api/market/what-if", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(features)
        })
      );
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "What-if analysis failed");
    }
  }

  function exportCsv() {
    const blob = new Blob([toCsv(sortedRecords)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "market-records.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  const bedroomChart = initialSegments
    ? Object.entries(initialSegments.averagePriceByBedrooms)
        .sort(([left], [right]) => Number(left) - Number(right))
        .map(([label, value]) => ({ label: `${label} bedrooms`, value }))
    : [];

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {initialSummary ? (
          <>
            <Metric label="Average price" value={formatCurrency(initialSummary.averagePrice)} />
            <Metric label="Average area" value={`${formatNumber(initialSummary.averageArea)} sqft`} />
            <Metric label="Price range" value={`${formatCurrency(initialSummary.minimumPrice)} - ${formatCurrency(initialSummary.maximumPrice)}`} />
            <Metric label="Properties" value={formatNumber(initialSummary.totalProperties)} />
          </>
        ) : (
          <div className="rounded-md border border-red-200 bg-white p-4 text-sm text-red-700 md:col-span-2 lg:col-span-4">
            Java API data is unavailable.
          </div>
        )}
      </section>

      {error ? <p className="rounded-md border border-red-200 bg-white p-3 text-sm text-red-700">{error}</p> : null}

      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-md border border-line bg-white p-5 shadow-panel">
          <h1 className="text-2xl font-semibold text-ink">Property Market Analysis</h1>
          <p className="mt-1 text-sm text-gray-600">Spring Boot API aggregations with model-backed what-if analysis.</p>
          <div className="mt-5">
            <h2 className="mb-3 text-sm font-semibold text-ink">Average price by bedroom count</h2>
            {bedroomChart.length ? <ValueBars data={bedroomChart} /> : <p className="text-sm text-gray-600">No segment data.</p>}
          </div>
        </div>

        <div className="rounded-md border border-line bg-white p-5 shadow-panel">
          <h2 className="text-lg font-semibold text-ink">What-if Analysis</h2>
          <div className="mt-4">
            <FeatureForm submitLabel="Run scenario" onSubmit={runScenario} />
          </div>
          {whatIf ? (
            <p className="mt-4 rounded-md bg-mist p-4 text-2xl font-semibold text-teal">
              {formatCurrency(whatIf.predicted_price)}
            </p>
          ) : null}
        </div>
      </section>

      <section className="rounded-md border border-line bg-white p-5 shadow-panel">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-ink">Market Records</h2>
            <p className="mt-1 text-sm text-gray-600">Filter, sort, export CSV, or print as PDF.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={bedrooms}
              onChange={(event) => {
                setBedrooms(event.target.value);
                applyFilters(event.target.value);
              }}
              className="focus-ring rounded-md border border-line bg-white px-3 py-2 text-sm"
              aria-label="Filter by bedrooms"
            >
              <option value="">All bedrooms</option>
              {bedroomOptions.map((option) => (
                <option key={option} value={option}>
                  {option} bedrooms
                </option>
              ))}
            </select>
            <select
              value={sortKey}
              onChange={(event) => setSortKey(event.target.value as SortKey)}
              className="focus-ring rounded-md border border-line bg-white px-3 py-2 text-sm"
              aria-label="Sort records"
            >
              <option value="price">Sort by price</option>
              <option value="squareFootage">Sort by area</option>
              <option value="schoolRating">Sort by school rating</option>
            </select>
            <button type="button" onClick={exportCsv} className="focus-ring rounded-md bg-teal px-3 py-2 text-sm font-semibold text-white">
              CSV
            </button>
            <button type="button" onClick={() => window.print()} className="focus-ring rounded-md bg-berry px-3 py-2 text-sm font-semibold text-white">
              PDF
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="py-2 pr-4">Price</th>
                <th className="py-2 pr-4">Area</th>
                <th className="py-2 pr-4">Beds</th>
                <th className="py-2 pr-4">Baths</th>
                <th className="py-2 pr-4">Year</th>
                <th className="py-2 pr-4">School</th>
                <th className="py-2 pr-4">Distance</th>
              </tr>
            </thead>
            <tbody>
              {sortedRecords.map((record, index) => (
                <tr key={`${record.price}-${record.squareFootage}-${index}`} className="border-b border-line">
                  <td className="py-2 pr-4 font-semibold text-teal">{formatCurrency(record.price)}</td>
                  <td className="py-2 pr-4">{formatNumber(record.squareFootage)}</td>
                  <td className="py-2 pr-4">{record.bedrooms}</td>
                  <td className="py-2 pr-4">{record.bathrooms}</td>
                  <td className="py-2 pr-4">{record.yearBuilt}</td>
                  <td className="py-2 pr-4">{record.schoolRating}</td>
                  <td className="py-2 pr-4">{record.distanceToCityCenter} mi</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-line bg-white p-4 shadow-panel">
      <p className="text-sm text-gray-600">{label}</p>
      <p className="mt-1 text-xl font-semibold text-ink">{value}</p>
    </div>
  );
}
