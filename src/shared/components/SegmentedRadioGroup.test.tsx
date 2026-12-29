import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { SegmentedRadioGroup } from "./SegmentedRadioGroup";

const OPTIONS = [
  { label: "Small", value: "s" },
  { label: "Medium", value: "m" },
  { label: "Large", value: "l" },
];

function renderGroup(value: string) {
  const onChange = jest.fn();
  render(
    <SegmentedRadioGroup
      label="Size"
      options={OPTIONS}
      value={value}
      onChange={onChange}
    />,
  );
  return { onChange };
}

function radio(name: string) {
  return screen.getByRole("radio", { name });
}

describe("SegmentedRadioGroup", () => {
  it("is a named radiogroup with the options in order and the value checked", () => {
    renderGroup("m");

    expect(
      screen.getByRole("radiogroup", { name: "Size" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("radio").map((r) => r.textContent)).toEqual([
      "Small",
      "Medium",
      "Large",
    ]);
    expect(radio("Small")).not.toBeChecked();
    expect(radio("Medium")).toBeChecked();
    expect(radio("Large")).not.toBeChecked();
  });

  it("calls onChange with the value of the clicked option", async () => {
    const user = userEvent.setup();
    const { onChange } = renderGroup("s");

    await user.click(radio("Large"));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("l");
  });

  it("has a single Tab stop, on the checked option", async () => {
    const user = userEvent.setup();
    renderGroup("m");

    await user.tab();
    expect(radio("Medium")).toHaveFocus();

    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it.each([
    ["ArrowRight", "m", "Large", "l"],
    ["ArrowDown", "m", "Large", "l"],
    ["ArrowLeft", "m", "Small", "s"],
    ["ArrowUp", "m", "Small", "s"],
    ["ArrowRight", "l", "Small", "s"],
    ["ArrowLeft", "s", "Large", "l"],
  ])(
    "%s from '%s' focuses and chooses %s",
    async (key, value, expectedOption, expectedValue) => {
      const user = userEvent.setup();
      const { onChange } = renderGroup(value);

      await user.tab();
      await user.keyboard(`{${key}}`);

      expect(radio(expectedOption)).toHaveFocus();
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(expectedValue);
    },
  );

  it("ignores other keys", async () => {
    const user = userEvent.setup();
    const { onChange } = renderGroup("m");

    await user.tab();
    await user.keyboard("a");

    expect(radio("Medium")).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
  });
});
