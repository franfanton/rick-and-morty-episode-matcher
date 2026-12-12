"use client";

import { useRef, type KeyboardEvent } from "react";

import type { Slot, StatusFilterValue } from "@/lib/searchParams";
import { useUrlState } from "@/lib/useUrlState";

import { STATUS_FILTER_LABELS } from "../lib/statusFilterLabels";

type StatusOption = {
  label: string;
  value: StatusFilterValue | null;
};

const STATUS_OPTIONS: StatusOption[] = [
  { label: "All", value: null },
  { label: STATUS_FILTER_LABELS.alive, value: "alive" },
  { label: STATUS_FILTER_LABELS.dead, value: "dead" },
  { label: STATUS_FILTER_LABELS.unknown, value: "unknown" },
];

const ARROW_STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};

type StatusFilterProps = {
  slot: Slot;
};

export function StatusFilter({ slot }: StatusFilterProps) {
  const { state, update } = useUrlState();
  const status = state[slot].status;
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function select(value: StatusFilterValue | null) {
    update(slot, { type: "status", status: value });
  }

  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    const step = ARROW_STEPS[event.key];
    if (step === undefined) return;

    event.preventDefault();
    const nextIndex =
      (index + step + STATUS_OPTIONS.length) % STATUS_OPTIONS.length;
    const nextOption = STATUS_OPTIONS[nextIndex];
    if (!nextOption) return;

    optionRefs.current[nextIndex]?.focus();
    select(nextOption.value);
  }

  return (
    <div
      role="radiogroup"
      aria-label={`Filter Character #${slot} by status`}
      className="inline-flex gap-1 rounded-md border border-border bg-surface p-1"
    >
      {STATUS_OPTIONS.map((option, index) => {
        const isChecked = option.value === status;
        return (
          <button
            key={option.label}
            ref={(element) => {
              optionRefs.current[index] = element;
            }}
            type="button"
            role="radio"
            aria-checked={isChecked}
            tabIndex={isChecked ? 0 : -1}
            onClick={() => select(option.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className="rounded px-3 py-1 text-sm font-medium text-text-muted hover:text-text aria-checked:bg-primary aria-checked:text-background"
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
