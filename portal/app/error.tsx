"use client";

export default function ErrorPage({
  error,
  reset
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="rounded-md border border-red-200 bg-white p-6 shadow-panel">
      <h1 className="text-lg font-semibold text-red-700">Something went wrong</h1>
      <p className="mt-2 text-sm text-gray-700">{error.message}</p>
      <button
        type="button"
        onClick={reset}
        className="focus-ring mt-4 rounded-md bg-teal px-4 py-2 text-sm font-semibold text-white"
      >
        Try again
      </button>
    </div>
  );
}
