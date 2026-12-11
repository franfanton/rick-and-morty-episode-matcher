export type SelectedCharacter =
  | { status: "none" }
  | { status: "found"; name: string }
  | { status: "not-found" }
  | { status: "error" };
