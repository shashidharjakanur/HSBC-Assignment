import { MarketClient } from "@/components/MarketClient";
import { getMarketRecords, getMarketSegments, getMarketSummary } from "@/lib/server-api";

export default async function MarketPage() {
  try {
    const [summary, segments, records] = await Promise.all([
      getMarketSummary(),
      getMarketSegments(),
      getMarketRecords()
    ]);

    return <MarketClient initialSummary={summary} initialSegments={segments} initialRecords={records} />;
  } catch (error) {
    return (
      <MarketClient
        initialSummary={null}
        initialSegments={null}
        initialRecords={[]}
        initialError={error instanceof Error ? error.message : "Market data unavailable"}
      />
    );
  }
}
