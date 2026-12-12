import { render, screen, within } from "@testing-library/react";

import { mockNavigation } from "@/shared/testing/mockNavigation";

import type { Episode } from "../schemas/episode.schema";

import { EpisodeComparison } from "./EpisodeComparison";

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}));

const PILOT: Episode = {
  id: 1,
  name: "Pilot",
  air_date: "December 2, 2013",
  episode: "S01E01",
};
const LAWNMOWER_DOG: Episode = {
  id: 2,
  name: "Lawnmower Dog",
  air_date: "December 9, 2013",
  episode: "S01E02",
};
const ANATOMY_PARK: Episode = {
  id: 3,
  name: "Anatomy Park",
  air_date: "December 16, 2013",
  episode: "S01E03",
};
const SHAYM_ALIENS: Episode = {
  id: 4,
  name: "M. Night Shaym-Aliens!",
  air_date: "January 13, 2014",
  episode: "S01E04",
};
const MEESEEKS: Episode = {
  id: 5,
  name: "Meeseeks and Destroy",
  air_date: "January 20, 2014",
  episode: "S01E05",
};
const RICK_POTION: Episode = {
  id: 6,
  name: "Rick Potion #9",
  air_date: "January 27, 2014",
  episode: "S01E06",
};

const NAMES = { 1: "Rick Sanchez", 2: "Birdperson" };

function rowTexts(region: HTMLElement) {
  return within(region)
    .getAllByRole("listitem")
    .map((item) => item.textContent);
}

describe("EpisodeComparison", () => {
  beforeEach(() => {
    mockNavigation();
  });

  it("asks for both characters when none is selected", () => {
    render(
      <EpisodeComparison mode={{ type: "validation", missing: "both" }} />,
    );

    expect(
      screen.getByText(
        "Pick a character in each list to compare their episodes.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });

  it("asks for the second character when only the first is selected", () => {
    render(<EpisodeComparison mode={{ type: "validation", missing: 2 }} />);

    expect(
      screen.getByText("Now pick a character in Character #2."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });

  it("asks for the first character when only the second is selected", () => {
    render(<EpisodeComparison mode={{ type: "validation", missing: 1 }} />);

    expect(
      screen.getByText("Now pick a character in Character #1."),
    ).toBeInTheDocument();
  });

  it("renders the three sections with their counters, subtitles and episodes", () => {
    render(
      <EpisodeComparison
        mode={{
          type: "ready",
          names: NAMES,
          episodes: {
            onlyA: [PILOT],
            shared: [LAWNMOWER_DOG, ANATOMY_PARK],
            onlyB: [SHAYM_ALIENS, MEESEEKS, RICK_POTION],
          },
        }}
      />,
    );

    const onlyA = screen.getByRole("region", {
      name: "Character #1 - Only Episodes (1)",
    });
    expect(
      within(onlyA).getByText("Episodes with Rick Sanchez but not Birdperson"),
    ).toBeInTheDocument();
    expect(rowTexts(onlyA)).toEqual(["S01E01 - Pilot - December 2, 2013"]);

    const shared = screen.getByRole("region", {
      name: "Characters #1 & #2 - Shared Episodes (2)",
    });
    expect(
      within(shared).getByText(
        "Episodes with both Rick Sanchez and Birdperson",
      ),
    ).toBeInTheDocument();
    expect(rowTexts(shared)).toEqual([
      "S01E02 - Lawnmower Dog - December 9, 2013",
      "S01E03 - Anatomy Park - December 16, 2013",
    ]);

    const onlyB = screen.getByRole("region", {
      name: "Character #2 - Only Episodes (3)",
    });
    expect(
      within(onlyB).getByText("Episodes with Birdperson but not Rick Sanchez"),
    ).toBeInTheDocument();
    expect(rowTexts(onlyB)).toEqual([
      "S01E04 - M. Night Shaym-Aliens! - January 13, 2014",
      "S01E05 - Meeseeks and Destroy - January 20, 2014",
      "S01E06 - Rick Potion #9 - January 27, 2014",
    ]);
  });

  it("makes each episode list focusable and named after its section", () => {
    render(
      <EpisodeComparison
        mode={{
          type: "ready",
          names: NAMES,
          episodes: {
            onlyA: [PILOT],
            shared: [LAWNMOWER_DOG, ANATOMY_PARK],
            onlyB: [SHAYM_ALIENS, MEESEEKS, RICK_POTION],
          },
        }}
      />,
    );

    expect(
      screen.getByRole("list", { name: "Character #1 - Only Episodes (1)" }),
    ).toHaveAttribute("tabindex", "0");
    expect(
      screen.getByRole("list", {
        name: "Characters #1 & #2 - Shared Episodes (2)",
      }),
    ).toHaveAttribute("tabindex", "0");
    expect(
      screen.getByRole("list", { name: "Character #2 - Only Episodes (3)" }),
    ).toHaveAttribute("tabindex", "0");
  });

  it("shows the empty message in both Only sections when every episode is shared", () => {
    render(
      <EpisodeComparison
        mode={{
          type: "ready",
          names: NAMES,
          episodes: { onlyA: [], shared: [PILOT], onlyB: [] },
        }}
      />,
    );

    const onlyA = screen.getByRole("region", {
      name: "Character #1 - Only Episodes (0)",
    });
    expect(
      within(onlyA).getByText(
        "Rick Sanchez has no episodes without Birdperson.",
      ),
    ).toBeInTheDocument();
    expect(within(onlyA).queryByRole("list")).not.toBeInTheDocument();

    const onlyB = screen.getByRole("region", {
      name: "Character #2 - Only Episodes (0)",
    });
    expect(
      within(onlyB).getByText(
        "Birdperson has no episodes without Rick Sanchez.",
      ),
    ).toBeInTheDocument();
    expect(within(onlyB).queryByRole("list")).not.toBeInTheDocument();
  });

  it("shows the empty message in the Shared section when no episode is shared", () => {
    render(
      <EpisodeComparison
        mode={{
          type: "ready",
          names: NAMES,
          episodes: { onlyA: [PILOT], shared: [], onlyB: [LAWNMOWER_DOG] },
        }}
      />,
    );

    const shared = screen.getByRole("region", {
      name: "Characters #1 & #2 - Shared Episodes (0)",
    });
    expect(
      within(shared).getByText(
        "Rick Sanchez and Birdperson don't share any episodes.",
      ),
    ).toBeInTheDocument();
    expect(within(shared).queryByRole("list")).not.toBeInTheDocument();
  });

  it("shows the selected characters error with Retry", () => {
    render(<EpisodeComparison mode={{ type: "selection-error" }} />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Couldn't load the selected characters. Try again.",
    );
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });

  it("shows the episodes error with Retry", () => {
    render(<EpisodeComparison mode={{ type: "episodes-error" }} />);

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Couldn't load episodes. Try again.",
    );
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });
});
