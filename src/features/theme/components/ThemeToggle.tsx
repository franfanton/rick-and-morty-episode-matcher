"use client";

import {
  SegmentedRadioGroup,
  type SegmentedOption,
} from "@/shared/components/SegmentedRadioGroup";

import type { ThemePreference } from "../lib/themePreference";
import { useThemePreference } from "../lib/useThemePreference";

const THEME_OPTIONS: SegmentedOption<ThemePreference>[] = [
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" },
  { label: "System", value: "system" },
];

type ThemeToggleProps = {
  initialPreference: ThemePreference;
};

export function ThemeToggle({ initialPreference }: ThemeToggleProps) {
  const { preference, choose } = useThemePreference(initialPreference);

  return (
    <SegmentedRadioGroup
      label="Theme"
      options={THEME_OPTIONS}
      value={preference}
      onChange={choose}
    />
  );
}
