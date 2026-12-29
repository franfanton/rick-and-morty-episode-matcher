"use client";

import { useRef, type KeyboardEvent } from "react";

export type SegmentedOption<Value> = {
  label: string;
  value: Value;
};

type SegmentedRadioGroupProps<Value> = {
  label: string;
  options: SegmentedOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
};

const ARROW_STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};

export function SegmentedRadioGroup<Value>({
  label,
  options,
  value,
  onChange,
}: SegmentedRadioGroupProps<Value>) {
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    const step = ARROW_STEPS[event.key];
    if (step === undefined) return;

    event.preventDefault();
    const nextIndex = (index + step + options.length) % options.length;
    const nextOption = options[nextIndex];
    if (!nextOption) return;

    optionRefs.current[nextIndex]?.focus();
    onChange(nextOption.value);
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex gap-1 rounded-md border border-control bg-surface p-1"
    >
      {options.map((option, index) => {
        const isChecked = option.value === value;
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
            onClick={() => onChange(option.value)}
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
