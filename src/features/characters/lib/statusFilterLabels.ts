import type { StatusFilterValue } from "@/lib/searchParams";

export const STATUS_FILTER_LABELS: Record<StatusFilterValue, string> = {
  alive: "Alive",
  dead: "Dead",
  unknown: "Unknown",
};
