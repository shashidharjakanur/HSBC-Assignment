import { formatCurrency } from "@/lib/format";

type BarItem = {
  label: string;
  value: number;
};

export function ValueBars({ data }: { data: BarItem[] }) {
  const max = Math.max(...data.map((item) => item.value), 1);

  return (
    <div className="space-y-3">
      {data.map((item) => (
        <div key={item.label}>
          <div className="mb-1 flex justify-between gap-3 text-sm">
            <span className="font-medium text-ink">{item.label}</span>
            <span className="text-gray-600">{formatCurrency(item.value)}</span>
          </div>
          <div className="h-3 overflow-hidden rounded-md bg-mist">
            <div
              className="h-full rounded-md bg-berry"
              style={{ width: `${Math.max((item.value / max) * 100, 4)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
