import { fireEvent, screen } from "@testing-library/react";

// DOM helpers shared by the jsdom component tests.

// Picks an option in the custom Select (components/common/Select). It has no native
// <select> "change" event to fire: it opens on a click of its trigger button and commits
// a value on a click of the matching option, identified by the `data-value` the component
// stamps on each <li role="option">. This mirrors how a colorist actually operates it.
// A one-tap button group (fields/ChoiceButtons) is labelled the same way and takes the
// same call: its radio with that `data-value` is clicked.
export function chooseOption(labelText: string, value: string) {
  const control = screen.getByLabelText(labelText);
  if (control.getAttribute("role") === "radiogroup") {
    const radio = control.querySelector(`[role="radio"][data-value="${value}"]`);
    if (radio === null) throw new Error(`No option with value "${value}" in the "${labelText}" buttons`);
    fireEvent.click(radio);
    return;
  }
  fireEvent.click(control);
  const option = document.querySelector(`[role="option"][data-value="${value}"]`);
  if (option === null) throw new Error(`No option with value "${value}" in the "${labelText}" dropdown`);
  fireEvent.click(option);
}
