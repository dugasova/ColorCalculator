// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import "../../i18n";
import { HistoryEntryCard } from "./HistoryEntryCard";
import type { ActualGramsEditor } from "./useActualGramsEditor";
import { makeBleachStep, makeColorStep, makeEntry } from "../../testFixtures";

afterEach(cleanup);

const gramsEditor = {
  gramsDrafts: {},
  savingGramsKey: null,
  gramsError: null,
  handleActualGramsChange: vi.fn(),
  handleActualGramsBlur: vi.fn(),
} as unknown as ActualGramsEditor;

function renderCard(
  entry: ReturnType<typeof makeEntry>,
  onCompare = vi.fn(),
  isComparing = false,
  isComparingSession = false,
) {
  render(
    <HistoryEntryCard
      entry={entry}
      gramsEditor={gramsEditor}
      onEdit={vi.fn()}
      onOpenPhoto={vi.fn()}
      onRepeat={vi.fn()}
      onCompare={onCompare}
      isComparing={isComparing}
      isComparingSession={isComparingSession}
    />,
  );
  return onCompare;
}

describe("HistoryEntryCard comparison", () => {
  it("offers Compare on a single-formula visit", () => {
    const onCompare = renderCard(makeEntry({ clientName: "Anna K." }));
    fireEvent.click(screen.getByRole("button", { name: "Compare" }));
    expect(onCompare).toHaveBeenCalledOnce();
  });

  it("offers Compare on a multi-step session too, against Complex Coloring's session A", () => {
    const session = makeEntry({ clientName: "Anna K.", steps: [makeBleachStep(), makeColorStep()] });
    const onCompare = renderCard(session);
    fireEvent.click(screen.getByRole("button", { name: "Compare" }));
    expect(onCompare).toHaveBeenCalledOnce();
    cleanup();

    // A pinned formula (calculator) doesn't make a session's button "Compare with A"...
    renderCard(session, vi.fn(), true, false);
    expect(screen.getByRole("button", { name: "Compare" })).toBeInTheDocument();
    cleanup();
    // ...a pinned session does.
    renderCard(session, vi.fn(), false, true);
    expect(screen.getByRole("button", { name: "Compare with A" })).toBeInTheDocument();
  });

  it("offers Compare with A while a comparison is on", () => {
    const onCompare = renderCard(makeEntry({ clientName: "Anna K." }), vi.fn(), true);
    fireEvent.click(screen.getByRole("button", { name: "Compare with A" }));
    expect(onCompare).toHaveBeenCalledOnce();
    expect(screen.queryByRole("button", { name: "Compare" })).toBeNull();
  });
});
