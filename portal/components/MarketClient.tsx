"use client";

import { useEffect, useMemo, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { FeatureForm } from "@/components/FeatureForm";
import { PriceBarChart } from "@/components/PriceBarChart";
import { useToast } from "@/components/ToastProvider";
import { readableError, requestJson } from "@/lib/client-api";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { HouseFeatures, HouseRecord, MarketSegments, MarketSummary, PredictionResponse } from "@/lib/types";

type SortKey = keyof Pick<
  HouseRecord,
  "price" | "squareFootage" | "bedrooms" | "bathrooms" | "yearBuilt" | "schoolRating" | "distanceToCityCenter"
>;
type SortDirection = "asc" | "desc";

type MarketFilters = {
  maxBathrooms: string;
  maxBedrooms: string;
  maxDistance: string;
  maxArea: string;
  maxPrice: string;
  maxYearBuilt: string;
  minArea: string;
  minBathrooms: string;
  minBedrooms: string;
  minPrice: string;
  minSchoolRating: string;
  minYearBuilt: string;
};

type Props = {
  initialSummary: MarketSummary | null;
  initialSegments: MarketSegments | null;
  initialRecords: HouseRecord[];
  initialError?: string;
};

const emptyFilters: MarketFilters = {
  maxArea: "",
  maxBathrooms: "",
  maxBedrooms: "",
  maxDistance: "",
  maxPrice: "",
  maxYearBuilt: "",
  minArea: "",
  minBathrooms: "",
  minBedrooms: "",
  minPrice: "",
  minSchoolRating: "",
  minYearBuilt: ""
};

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

function marketTableRows(records: HouseRecord[]) {
  return records.map((record) => [
    formatCurrency(record.price),
    formatNumber(record.squareFootage),
    record.bedrooms,
    record.bathrooms,
    record.yearBuilt,
    record.schoolRating,
    `${record.distanceToCityCenter} mi`
  ]);
}

export function MarketClient({ initialSummary, initialSegments, initialRecords, initialError }: Props) {
  const [records] = useState(initialRecords);
  const [draftFilters, setDraftFilters] = useState<MarketFilters>(emptyFilters);
  const [appliedFilters, setAppliedFilters] = useState<MarketFilters>(emptyFilters);
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [sortKey, setSortKey] = useState<SortKey>("price");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [whatIf, setWhatIf] = useState<PredictionResponse | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    if (initialError) {
      showToast(initialError);
    }
  }, [initialError, showToast]);

  const filteredRecords = useMemo(
    () =>
      records.filter((record) => {
        return (
          matchesMinimum(record.bedrooms, appliedFilters.minBedrooms) &&
          matchesMaximum(record.bedrooms, appliedFilters.maxBedrooms) &&
          matchesMinimum(record.bathrooms, appliedFilters.minBathrooms) &&
          matchesMaximum(record.bathrooms, appliedFilters.maxBathrooms) &&
          matchesMinimum(record.yearBuilt, appliedFilters.minYearBuilt) &&
          matchesMaximum(record.yearBuilt, appliedFilters.maxYearBuilt) &&
          matchesMinimum(record.price, appliedFilters.minPrice) &&
          matchesMaximum(record.price, appliedFilters.maxPrice) &&
          matchesMinimum(record.squareFootage, appliedFilters.minArea) &&
          matchesMaximum(record.squareFootage, appliedFilters.maxArea) &&
          matchesMinimum(record.schoolRating, appliedFilters.minSchoolRating) &&
          matchesMaximum(record.distanceToCityCenter, appliedFilters.maxDistance)
        );
      }),
    [appliedFilters, records]
  );

  const sortedRecords = useMemo(
    () =>
      [...filteredRecords].sort((a, b) => {
        const left = Number(a[sortKey]);
        const right = Number(b[sortKey]);
        return sortDirection === "asc" ? left - right : right - left;
      }),
    [filteredRecords, sortDirection, sortKey]
  );

  const ranges = useMemo(() => getAvailableRanges(records), [records]);

  async function runScenario(features: HouseFeatures) {
    try {
      setWhatIf(
        await requestJson<PredictionResponse>("/api/market/what-if", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(features)
        })
      );
    } catch (caught) {
      const message = readableError(caught, "What-if analysis failed.");
      showToast(message);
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

  function exportPdf() {
    const document = new jsPDF({ orientation: "landscape" });
    const generatedAt = new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short"
    }).format(new Date());

    document.setFontSize(16);
    document.text("Property Market Records", 14, 16);
    document.setFontSize(10);
    document.text(`Generated: ${generatedAt}`, 14, 24);
    document.text(`Rows: ${sortedRecords.length} of ${records.length}`, 14, 30);

    autoTable(document, {
      head: [["Price", "Area", "Beds", "Baths", "Year", "School", "Distance"]],
      body: marketTableRows(sortedRecords),
      startY: 38,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [15, 118, 110] }
    });

    document.save("market-records.pdf");
  }

  function updateSort(nextKey: SortKey) {
    if (nextKey === sortKey) {
      setSortDirection((current) => (current === "asc" ? "desc" : "asc"));
      return;
    }

    setSortKey(nextKey);
    setSortDirection("desc");
  }

  function updateFilter(name: keyof MarketFilters, value: string) {
    setDraftFilters((current) => ({ ...current, [name]: value }));
  }

  function applyFilters() {
    setAppliedFilters(draftFilters);
  }

  function clearFilters() {
    setDraftFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
  }

  const bedroomChart = initialSegments
    ? Object.entries(initialSegments.averagePriceByBedrooms)
        .sort(([left], [right]) => Number(left) - Number(right))
        .map(([label, value]) => ({ label: `${label} bedrooms`, value }))
    : [];
  const activeFilterCount = Object.values(appliedFilters).filter(Boolean).length;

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
        ) : null}
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-md border border-line bg-white p-5 shadow-panel">
          <h1 className="text-2xl font-semibold text-ink">Property Market Analysis</h1>
          <p className="mt-1 text-sm text-gray-600">Spring Boot API aggregations with model-backed what-if analysis.</p>
          <div className="mt-5">
            <h2 className="mb-3 text-sm font-semibold text-ink">Average price by bedroom count</h2>
            {bedroomChart.length ? <PriceBarChart data={bedroomChart} /> : <p className="text-sm text-gray-600">No segment data.</p>}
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
            <p className="mt-1 text-sm text-gray-600">
              {sortedRecords.length} of {records.length} properties shown.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFiltersOpen((current) => !current)}
              className="focus-ring rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold text-ink"
              aria-expanded={filtersOpen}
              aria-controls="market-filters"
            >
              {filtersOpen ? "Hide filters" : `Show filters${activeFilterCount ? ` (${activeFilterCount})` : ""}`}
            </button>
            <button
              type="button"
              onClick={clearFilters}
              className="focus-ring rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold text-ink"
            >
              Clear filters
            </button>
            <button type="button" onClick={exportCsv} className="focus-ring rounded-md bg-teal px-3 py-2 text-sm font-semibold text-white">
              CSV
            </button>
            <button type="button" onClick={exportPdf} className="focus-ring rounded-md bg-berry px-3 py-2 text-sm font-semibold text-white">
              PDF
            </button>
          </div>
        </div>

        {filtersOpen ? (
          <div id="market-filters" className="mt-4 rounded-md border border-line bg-mist p-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <FilterInput label="Min beds" value={draftFilters.minBedrooms} onChange={(value) => updateFilter("minBedrooms", value)} step="1" />
              <FilterInput label="Max beds" value={draftFilters.maxBedrooms} onChange={(value) => updateFilter("maxBedrooms", value)} step="1" />
              <FilterInput label="Min baths" value={draftFilters.minBathrooms} onChange={(value) => updateFilter("minBathrooms", value)} step="0.5" />
              <FilterInput label="Max baths" value={draftFilters.maxBathrooms} onChange={(value) => updateFilter("maxBathrooms", value)} step="0.5" />
              <FilterInput label="From year" value={draftFilters.minYearBuilt} onChange={(value) => updateFilter("minYearBuilt", value)} step="1" />
              <FilterInput label="To year" value={draftFilters.maxYearBuilt} onChange={(value) => updateFilter("maxYearBuilt", value)} step="1" />
              <FilterInput label="Min price" value={draftFilters.minPrice} onChange={(value) => updateFilter("minPrice", value)} step="1000" />
              <FilterInput label="Max price" value={draftFilters.maxPrice} onChange={(value) => updateFilter("maxPrice", value)} step="1000" />
              <FilterInput label="Min area" value={draftFilters.minArea} onChange={(value) => updateFilter("minArea", value)} step="50" />
              <FilterInput label="Max area" value={draftFilters.maxArea} onChange={(value) => updateFilter("maxArea", value)} step="50" />
              <FilterInput label="Min school rating" value={draftFilters.minSchoolRating} onChange={(value) => updateFilter("minSchoolRating", value)} step="0.1" />
              <FilterInput label="Max distance" value={draftFilters.maxDistance} onChange={(value) => updateFilter("maxDistance", value)} step="0.1" />
            </div>
            <p className="mt-3 text-xs text-gray-600">
              Available data ranges: {ranges.bedrooms} beds, {ranges.bathrooms} baths, years {ranges.years}, prices {ranges.prices}, areas {ranges.areas}.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={applyFilters} className="focus-ring rounded-md bg-teal px-4 py-2 text-sm font-semibold text-white">
                Apply filters
              </button>
              <button type="button" onClick={clearFilters} className="focus-ring rounded-md border border-line bg-white px-4 py-2 text-sm font-semibold text-ink">
                Reset
              </button>
            </div>
          </div>
        ) : null}

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                <SortableHeader label="Price" sortKeyName="price" activeKey={sortKey} direction={sortDirection} onSort={updateSort} />
                <SortableHeader label="Area" sortKeyName="squareFootage" activeKey={sortKey} direction={sortDirection} onSort={updateSort} />
                <SortableHeader label="Beds" sortKeyName="bedrooms" activeKey={sortKey} direction={sortDirection} onSort={updateSort} />
                <SortableHeader label="Baths" sortKeyName="bathrooms" activeKey={sortKey} direction={sortDirection} onSort={updateSort} />
                <SortableHeader label="Year" sortKeyName="yearBuilt" activeKey={sortKey} direction={sortDirection} onSort={updateSort} />
                <SortableHeader label="School" sortKeyName="schoolRating" activeKey={sortKey} direction={sortDirection} onSort={updateSort} />
                <SortableHeader label="Distance" sortKeyName="distanceToCityCenter" activeKey={sortKey} direction={sortDirection} onSort={updateSort} />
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
              {!sortedRecords.length ? (
                <tr>
                  <td className="py-4 text-gray-600" colSpan={7}>
                    No properties match the selected filters.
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

function FilterInput({
  label,
  onChange,
  step,
  value
}: {
  label: string;
  onChange: (value: string) => void;
  step: string;
  value: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">{label}</span>
      <input
        type="number"
        value={value}
        step={step}
        onChange={(event) => onChange(event.target.value)}
        className="focus-ring mt-1 h-9 w-full rounded-md border border-line bg-white px-2 py-1 text-sm"
      />
    </label>
  );
}

function SortableHeader({
  activeKey,
  direction,
  label,
  onSort,
  sortKeyName
}: {
  activeKey: SortKey;
  direction: SortDirection;
  label: string;
  onSort: (key: SortKey) => void;
  sortKeyName: SortKey;
}) {
  const isActive = activeKey === sortKeyName;
  const arrow = isActive ? (direction === "asc" ? "\u2191" : "\u2193") : "\u2195";

  return (
    <th className="py-2 pr-4" aria-sort={isActive ? (direction === "asc" ? "ascending" : "descending") : "none"}>
      <button
        type="button"
        onClick={() => onSort(sortKeyName)}
        className="focus-ring inline-flex items-center gap-1 rounded-sm text-left font-semibold text-ink hover:text-teal"
      >
        <span>{label}</span>
        <span className="text-xs text-gray-500" aria-hidden="true">
          {arrow}
        </span>
      </button>
    </th>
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

function matchesMinimum(actual: number, filter: string) {
  return filter === "" || actual >= Number(filter);
}

function matchesMaximum(actual: number, filter: string) {
  return filter === "" || actual <= Number(filter);
}

function getAvailableRanges(records: HouseRecord[]) {
  return {
    areas: rangeText(records.map((record) => record.squareFootage)),
    bathrooms: rangeText(records.map((record) => record.bathrooms)),
    bedrooms: rangeText(records.map((record) => record.bedrooms)),
    prices: `${formatCurrency(Math.min(...records.map((record) => record.price)))}-${formatCurrency(Math.max(...records.map((record) => record.price)))}`,
    years: rangeText(records.map((record) => record.yearBuilt))
  };
}

function rangeText(values: number[]) {
  return `${formatNumber(Math.min(...values))}-${formatNumber(Math.max(...values))}`;
}
