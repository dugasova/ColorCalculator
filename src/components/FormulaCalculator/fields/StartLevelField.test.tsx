// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import "../../../i18n";
import { StartLevelField } from "./StartLevelField";

afterEach(cleanup);

const radios = () => screen.getAllByRole("radio").map(radio => radio.textContent);

describe("StartLevelField scale", () => {
  it("offers levels 1-10 as buttons and picks one on a tap", () => {
    const onChange = vi.fn();
    render(<StartLevelField variant="scale" startLevel={6} onStartLevelChange={onChange} />);

    expect(radios()).toEqual(["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]);
    expect(screen.getByRole("radio", { name: "6" })).toHaveAttribute("aria-checked", "true");
    fireEvent.click(screen.getByRole("radio", { name: "8" }));
    expect(onChange).toHaveBeenCalledWith(8);
  });

  it("still shows a start level of 11 or 12 brought by a repeated visit", () => {
    render(<StartLevelField variant="scale" startLevel={11} onStartLevelChange={() => {}} />);

    expect(radios()).toHaveLength(11);
    expect(screen.getByRole("radio", { name: "11" })).toHaveAttribute("aria-checked", "true");
  });
});
