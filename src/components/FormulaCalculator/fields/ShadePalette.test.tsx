// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import "../../../i18n";
import type { Shade } from "../../../engine/shades";
import { ShadePalette } from "./ShadePalette";
import { ShadeField } from "./ShadeField";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const shades: Shade[] = [
  { code: "8/0", level: 8, tone: "natural" },
  { code: "8/1", level: 8, tone: "ash" },
  { code: "8/11", level: 8, tone: "ash" },
  { code: "6/0", level: 6, tone: "natural" },
];

describe("ShadePalette", () => {
  it("lays the shades out by level (lightest first) and tone, with an empty cell where the line has none", () => {
    render(<ShadePalette lineShades={shades} targetShadeCode="8/1" onTargetShadeCodeChange={() => {}} />);

    const headers = screen.getAllByRole("columnheader").map(header => header.textContent);
    expect(headers).toEqual(["Level", "Natural", "Ash"]);
    const rows = screen.getAllByRole("row").slice(1);
    expect(rows.map(row => row.querySelector("th")?.textContent)).toEqual(["8", "6"]);
    // Level 6 has no ash shade: its ash cell is empty.
    expect(rows[1].querySelectorAll("button")).toHaveLength(1);
    // Both 8/1 and 8/11 share the level-8 ash cell.
    expect(rows[0].querySelectorAll("td")[1].querySelectorAll("button")).toHaveLength(2);
  });

  it("marks the current shade and picks another on click", () => {
    const onPick = vi.fn();
    render(<ShadePalette lineShades={shades} targetShadeCode="8/1" onTargetShadeCodeChange={onPick} />);

    expect(screen.getByRole("button", { name: /^8\/1\b/ })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: /^6\/0\b/ }));
    expect(onPick).toHaveBeenCalledWith("6/0");
  });
});

describe("ShadeField picker mode", () => {
  it("switches between list and palette and remembers the choice", () => {
    const props = {
      brandId: "generic",
      lineShades: shades,
      targetShadeCode: "8/1",
      targetShade: shades[1],
      onTargetShadeCodeChange: () => {},
    };
    render(<ShadeField {...props} />);
    expect(screen.queryByRole("table")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Palette" }));
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(localStorage.getItem("formulist.shadePickerMode")).toBe("palette");

    cleanup();
    render(<ShadeField {...props} />);
    expect(screen.getByRole("table")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "List" }));
    expect(screen.queryByRole("table")).toBeNull();
  });
});
