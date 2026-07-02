"use client";

import { useState } from "react";
import { defaultFeatures, featureFields } from "@/lib/fields";
import type { HouseFeatures } from "@/lib/types";

type Props = {
  submitLabel: string;
  onSubmit: (features: HouseFeatures) => Promise<void>;
};

export function FeatureForm({ submitLabel, onSubmit }: Props) {
  const [features, setFeatures] = useState<HouseFeatures>(defaultFeatures);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(name: keyof HouseFeatures, value: string) {
    setFeatures((current) => ({ ...current, [name]: Number(value) }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  function validate() {
    const nextErrors: Record<string, string> = {};

    for (const field of featureFields) {
      const value = features[field.name];

      if (Number.isNaN(value) || value < field.min) {
        nextErrors[field.name] = `${field.label} must be at least ${field.min}.`;
      }

      if (field.max !== undefined && value > field.max) {
        nextErrors[field.name] = `${field.label} must be ${field.max} or less.`;
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(features);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
      {featureFields.map((field) => (
        <label key={field.name} className="block">
          <span className="text-sm font-medium text-ink">{field.label}</span>
          <input
            type="number"
            min={field.min}
            max={field.max}
            step={field.step}
            value={features[field.name]}
            onChange={(event) => updateField(field.name, event.target.value)}
            className="focus-ring mt-1 w-full rounded-md border border-line bg-white px-3 py-2 text-sm"
          />
          {errors[field.name] ? (
            <span className="mt-1 block text-xs text-red-700">{errors[field.name]}</span>
          ) : null}
        </label>
      ))}
      <div className="md:col-span-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="focus-ring rounded-md bg-teal px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-400"
        >
          {isSubmitting ? "Running..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
