"use client";

import type { Slot, StatusFilterValue } from "@/lib/searchParams";
import { useUrlState } from "@/lib/useUrlState";
import {
  SegmentedRadioGroup,
  type SegmentedOption,
} from "@/shared/components/SegmentedRadioGroup";

import { STATUS_FILTER_LABELS } from "../lib/statusFilterLabels";

const STATUS_OPTIONS: SegmentedOption<StatusFilterValue | null>[] = [
  { label: "All", value: null },
  { label: STATUS_FILTER_LABELS.alive, value: "alive" },
  { label: STATUS_FILTER_LABELS.dead, value: "dead" },
  { label: STATUS_FILTER_LABELS.unknown, value: "unknown" },
];

type StatusFilterProps = {
  slot: Slot;
};

export function StatusFilter({ slot }: StatusFilterProps) {
  const { state, update } = useUrlState();

  return (
    <SegmentedRadioGroup
      label={`Filter Character #${slot} by status`}
      options={STATUS_OPTIONS}
      value={state[slot].status}
      onChange={(status) => update(slot, { type: "status", status })}
    />
  );
}
