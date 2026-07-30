// Service resolver. Selects an adapter based on env config. Swap
// providers here without touching any UI code.
import type { CricketDataService } from "./types";
import { cricApiAdapter } from "./cricapi.server";

export function getCricketService(): CricketDataService {
  const provider = process.env.CRICKET_PROVIDER ?? "cricapi";
  switch (provider) {
    case "cricapi":
    default:
      return cricApiAdapter;
  }
}