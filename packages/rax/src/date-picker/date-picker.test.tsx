import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import { Dialog } from "../dialog";
import { Field } from "../field";
import { DatePicker, DateRangePicker, DateTimePicker, type PlainRange, TimeInput } from ".";

// `pnpm test` also runs this file with TZ=America/Los_Angeles and TZ=Pacific/Auckland
const day = (label: string) => screen.getByRole("button", { name: new RegExp(`^(Today, )?${label}$`) });
const formData = () => new FormData(screen.getByRole("form") as HTMLFormElement);

function Controlled({ initial = null as string | null, ...props }: Partial<Parameters<typeof DatePicker>[0]> & { initial?: string | null }) {
  const [v, setV] = useState(initial);
  return <form aria-label="f"><DatePicker aria-label="Due" locale="en-US" today="2026-03-10" name="due" {...props} value={v} onValueChange={(x) => { setV(x); props.onValueChange?.(x); }} /></form>;
}

test("picking 1 March renders and emits 2026-03-01 in any zone", async () => {
  const onValueChange = vi.fn();
  render(<Controlled onValueChange={onValueChange} />);
  await userEvent.click(screen.getByRole("button", { name: "Due" }));
  await userEvent.click(day("Sunday, March 1, 2026"));
  expect(onValueChange).toHaveBeenCalledWith("2026-03-01");
  expect(screen.getByRole("button", { name: "Due" })).toHaveTextContent("Mar 1, 2026");
  expect(formData().get("due")).toBe("2026-03-01");
  await waitFor(() => expect(screen.queryByRole("grid")).toBeNull());
});

test("the selected day shows as selected when reopened, today is marked", async () => {
  render(<Controlled initial="2026-03-01" />);
  await userEvent.click(screen.getByRole("button", { name: "Due" }));
  expect(day("Sunday, March 1, 2026").closest("[role=gridcell]")).toHaveAttribute("aria-selected", "true");
  expect(screen.getByRole("button", { name: "Today, Tuesday, March 10, 2026" })).toBeInTheDocument();
});

test("invalid values render empty and never throw; min after max is ignored", async () => {
  for (const v of ["2026-02-30", "abc", ""]) {
    const { unmount } = render(<DatePicker aria-label="Due" value={v} onValueChange={() => {}} name="d" placeholder="Pick" />);
    expect(screen.getByRole("button", { name: "Due" })).toHaveTextContent("Pick");
    unmount();
  }
  render(<Controlled min="2026-03-20" max="2026-03-05" />);
  await userEvent.click(screen.getByRole("button", { name: "Due" }));
  expect(day("Sunday, March 1, 2026")).toBeEnabled();
  expect(day("Tuesday, March 31, 2026")).toBeEnabled();
});

test("min and max disable the days outside", async () => {
  render(<Controlled min="2026-03-05" max="2026-03-20" />);
  await userEvent.click(screen.getByRole("button", { name: "Due" }));
  expect(day("Wednesday, March 4, 2026")).toBeDisabled();
  expect(day("Thursday, March 5, 2026")).toBeEnabled();
  expect(day("Friday, March 20, 2026")).toBeEnabled();
  expect(day("Saturday, March 21, 2026")).toBeDisabled();
});

test("clear posts an empty string; required hides clear and blocks submit when empty", async () => {
  const { unmount } = render(<Controlled initial="2026-03-01" />);
  await userEvent.click(screen.getByRole("button", { name: "Clear date" }));
  expect(formData().get("due")).toBe("");
  expect(screen.getByRole("button", { name: "Due" })).toHaveFocus();
  unmount();
  render(<Controlled required />);
  expect(screen.queryByRole("button", { name: "Clear date" })).toBeNull();
  const form = screen.getByRole("form") as HTMLFormElement;
  expect(form.checkValidity()).toBe(false);
  expect(screen.getByRole("button", { name: "Due" })).toHaveFocus(); // invalid moves focus to the trigger
  await userEvent.click(screen.getByRole("button", { name: "Due" }));
  await userEvent.click(day("Sunday, March 1, 2026"));
  expect(form.checkValidity()).toBe(true);
});

test("Escape closes the calendar and returns focus to the trigger", async () => {
  render(<Controlled />);
  const trigger = screen.getByRole("button", { name: "Due" });
  await userEvent.click(trigger);
  expect(screen.getByRole("grid")).toBeInTheDocument();
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("grid")).toBeNull());
  expect(trigger).toHaveFocus();
});

test("inside a Dialog: the calendar floats above it and Escape closes only the calendar", async () => {
  const onOpenChange = vi.fn();
  render(<Dialog open onOpenChange={onOpenChange} title="Book"><DatePicker aria-label="Due" today="2026-03-10" value={null} onValueChange={() => {}} /></Dialog>);
  const trigger = screen.getByRole("button", { name: "Due" });
  await userEvent.click(trigger);
  expect(screen.getByRole("grid").closest(".rax-float-pos")).not.toBeNull();
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("grid")).toBeNull());
  expect(onOpenChange).not.toHaveBeenCalled();
  expect(trigger).toHaveFocus();
});

test("readOnly and disabled do not open", async () => {
  render(<><DatePicker aria-label="A" readOnly value="2026-03-01" onValueChange={() => {}} /><DatePicker aria-label="B" disabled value={null} onValueChange={() => {}} /></>);
  await userEvent.click(screen.getByRole("button", { name: "A" }));
  expect(screen.queryByRole("grid")).toBeNull();
  expect(screen.getByRole("button", { name: "B" })).toBeDisabled();
  expect(screen.queryByRole("button", { name: "Clear date" })).toBeNull();
});

test("works in Field: label, description and invalid state reach the trigger; ref and className", () => {
  const ref = { current: null as HTMLButtonElement | null };
  render(<Field label="Due" error="Pick a day"><DatePicker ref={ref} className="extra" value={null} onValueChange={() => {}} /></Field>);
  const trigger = screen.getByLabelText("Due");
  expect(trigger).toBe(ref.current);
  expect(trigger).toHaveAttribute("aria-invalid", "true");
  expect(trigger).toHaveAccessibleDescription("Pick a day");
  expect(trigger.closest(".rax-date")).toHaveClass("extra");
});

test("readOnly: does not open, does not block submit, shows no clear", async () => {
  render(<Controlled initial={null} readOnly required />);
  await userEvent.click(screen.getByRole("button", { name: "Due" }));
  await userEvent.keyboard("{Enter}");
  expect(screen.queryByRole("grid")).toBeNull();
  expect((screen.getByRole("form") as HTMLFormElement).checkValidity()).toBe(true);
});

test("readOnly ignores defaultOpen and later open requests", async () => {
  const { rerender } = render(<DatePicker aria-label="Due" readOnly defaultOpen value={null} onValueChange={() => {}} />);
  expect(screen.queryByRole("grid")).toBeNull();
  rerender(<DatePicker aria-label="Due" value={null} onValueChange={() => {}} />);
  expect(screen.queryByRole("grid")).toBeNull(); // the refused request was not stored
});

test("server render shows the raw value until hydration, then the formatted one; explicit locale formats on the server", async () => {
  const el = <DatePicker aria-label="Due" value="2026-03-01" onValueChange={() => {}} />;
  const html = renderToString(el);
  expect(html).toContain("2026-03-01");
  expect(renderToString(<DatePicker aria-label="Due" locale="en-US" value="2026-03-01" onValueChange={() => {}} />)).toContain("Mar 1, 2026");
  expect(renderToString(<DateTimePicker aria-label="At" timeZone="Europe/Vienna" value={new Date("2026-03-01T08:00:00Z")} onValueChange={() => {}} />)).toContain("2026-03-01 09:00");
  expect(renderToString(<DateTimePicker aria-label="At" locale="en-GB" timeZone="Europe/Vienna" value={new Date("2026-03-01T08:00:00Z")} onValueChange={() => {}} />)).toContain("1 Mar 2026, 09:00");
  const host = document.createElement("div");
  host.innerHTML = html;
  document.body.append(host);
  const errors = vi.spyOn(console, "error").mockImplementation(() => {});
  const root = await act(async () => hydrateRoot(host, el, { onRecoverableError: (e) => { throw e; } }));
  expect(errors).not.toHaveBeenCalled();
  errors.mockRestore();
  await waitFor(() => expect(host.querySelector("button")).not.toHaveTextContent("2026-03-01"));
  act(() => root.unmount());
  host.remove();
});

test("de-AT localizes navigation, today and day numbers; labels override the rest", async () => {
  render(<DateTimePicker aria-label="Termin" locale="de-AT" timeZone="Europe/Vienna" today="2026-03-10" defaultOpen value={null} onValueChange={() => {}}
    labels={{ popup: "Datum und Uhrzeit wählen", nav: "Monatsnavigation", time: "Uhrzeit", clear: "Leeren" }} />);
  expect(screen.getByRole("dialog")).toHaveAccessibleName("Datum und Uhrzeit wählen");
  expect(screen.getByRole("navigation")).toHaveAccessibleName("Monatsnavigation");
  expect(screen.getByRole("button", { name: "Nächsten Monat (April 2026)" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Letzten Monat (Februar 2026)" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Heute, Dienstag, 10. März 2026" })).toHaveTextContent(/^10$/);
  expect(screen.getByLabelText("Uhrzeit")).toBeInTheDocument();
});

test("range presets list takes its name from labels", async () => {
  render(<DateRangePicker aria-label="Zeitraum" locale="de-AT" defaultOpen value={null} onValueChange={() => {}} labels={{ presets: "Schnellauswahl" }}
    presets={[{ label: "Heute", range: (t) => ({ from: t, to: t }) }]} />);
  expect(screen.getByRole("list", { name: "Schnellauswahl" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Heute" })).toBeInTheDocument();
});

test("locale and weekStartsOn shape the calendar", async () => {
  render(<DatePicker aria-label="Due" locale="de-AT" today="2026-03-10" value="2026-03-01" onValueChange={() => {}} />);
  expect(screen.getByRole("button", { name: "Due" })).toHaveTextContent("01.03.2026");
  await userEvent.click(screen.getByRole("button", { name: "Due" }));
  expect(screen.getByRole("grid")).toHaveAccessibleName("März 2026");
  const first = document.querySelector(".rax-cal-weekday")!;
  expect(first).toHaveTextContent("Mo");
  expect(first).toHaveAttribute("aria-label", "Montag");
});

function Range(props: Partial<Parameters<typeof DateRangePicker>[0]>) {
  const [v, setV] = useState<PlainRange | null>(null);
  return <form aria-label="f"><DateRangePicker aria-label="Period" locale="en-GB" today="2026-03-10" name="period" months={1} {...props} value={v} onValueChange={(x) => { setV(x); props.onValueChange?.(x); }} /></form>;
}

test("range: two clicks emit plain dates, a second click before the first swaps them", async () => {
  const onValueChange = vi.fn();
  render(<Range onValueChange={onValueChange} />);
  const trigger = screen.getByRole("button", { name: "Period" });
  await userEvent.click(trigger);
  await userEvent.click(day("Saturday, 7 March 2026"));
  expect(onValueChange).not.toHaveBeenCalled();
  await userEvent.click(day("Sunday, 1 March 2026"));
  expect(onValueChange).toHaveBeenLastCalledWith({ from: "2026-03-01", to: "2026-03-07" });
  expect(trigger).toHaveTextContent(/^1\s?–\s?7 Mar 2026$/);
  expect([formData().get("period_from"), formData().get("period_to")]).toEqual(["2026-03-01", "2026-03-07"]);
  await waitFor(() => expect(screen.queryByRole("grid")).toBeNull());
  // reopening starts a fresh range
  await userEvent.click(trigger);
  await userEvent.click(day("Tuesday, 10 March 2026"));
  await userEvent.click(day("Thursday, 12 March 2026"));
  expect(onValueChange).toHaveBeenLastCalledWith({ from: "2026-03-10", to: "2026-03-12" });
});

test("range presets emit dates relative to today", async () => {
  const onValueChange = vi.fn();
  render(<Range onValueChange={onValueChange} />);
  await userEvent.click(screen.getByRole("button", { name: "Period" }));
  await userEvent.click(screen.getByRole("button", { name: "Last 7 days" }));
  expect(onValueChange).toHaveBeenLastCalledWith({ from: "2026-03-04", to: "2026-03-10" });
  await userEvent.click(screen.getByRole("button", { name: "Period" }));
  await userEvent.click(screen.getByRole("button", { name: "Last month" }));
  expect(onValueChange).toHaveBeenLastCalledWith({ from: "2026-02-01", to: "2026-02-28" });
});

test("range presets are clamped to min and max; a preset entirely outside is disabled", async () => {
  const onValueChange = vi.fn();
  render(<Range onValueChange={onValueChange} min="2026-03-06" max="2026-03-08" />);
  await userEvent.click(screen.getByRole("button", { name: "Period" }));
  await userEvent.click(screen.getByRole("button", { name: "Last 7 days" })); // 03-04..03-10
  expect(onValueChange).toHaveBeenLastCalledWith({ from: "2026-03-06", to: "2026-03-08" });
  await userEvent.click(screen.getByRole("button", { name: "Period" }));
  const list = within(screen.getByRole("list", { name: "Presets" }));
  expect(list.getByRole("button", { name: "Last month" })).toBeDisabled(); // February, before min
  expect(list.getByRole("button", { name: "Today" })).toBeDisabled(); // 03-10, after max
  expect(list.getByRole("button", { name: "This month" })).toBeEnabled();
});

test("defaultOpen leaves focus outside the calendar; opening it moves focus to a day", async () => {
  const outside = () => !document.activeElement?.closest(".rax-cal-root");
  render(<><button>before</button><DatePicker aria-label="Due" defaultOpen today="2026-03-10" value={null} onValueChange={() => {}} /></>);
  expect(screen.getByRole("grid")).toBeInTheDocument();
  await act(async () => {});
  expect(outside()).toBe(true);
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("grid")).toBeNull());
  await userEvent.click(screen.getByRole("button", { name: "Due" }));
  await waitFor(() => expect(outside()).toBe(false));
  expect(document.activeElement).toHaveAccessibleName("Today, Tuesday, March 10, 2026");
});

test("range: invalid or reversed values render empty and post empty strings", () => {
  render(<form aria-label="f"><DateRangePicker aria-label="Period" name="p" value={{ from: "2026-03-07", to: "2026-03-01" }} onValueChange={() => {}} /></form>);
  expect(screen.getByRole("button", { name: "Period" })).toHaveTextContent("Pick a range");
  expect(formData().get("p_from")).toBe("");
});

function Moment({ initial, ...props }: { initial: Date | null } & Partial<Parameters<typeof DateTimePicker>[0]>) {
  const [v, setV] = useState(initial);
  return <form aria-label="f"><DateTimePicker aria-label="Deploy" locale="en-GB" timeZone="Europe/Vienna" today="2026-03-10" name="at" {...props} value={v} onValueChange={(x) => { setV(x); props.onValueChange?.(x); }} /></form>;
}

test("date-time in Vienna across the March DST change keeps the wall clock", async () => {
  const onValueChange = vi.fn();
  render(<Moment initial={new Date("2026-03-28T08:00:00Z")} onValueChange={onValueChange} />);
  const trigger = screen.getByRole("button", { name: "Deploy" });
  expect(trigger).toHaveTextContent("28 Mar 2026, 09:00");
  await userEvent.click(trigger);
  await userEvent.click(day("Sunday, 29 March 2026"));
  expect(onValueChange).toHaveBeenLastCalledWith(new Date("2026-03-29T07:00:00Z")); // 09:00 CEST
  expect(formData().get("at")).toBe("2026-03-29T07:00:00.000Z");
  // 02:30 does not exist that day: it moves past the gap to 03:30 CEST
  fireEvent.change(screen.getByLabelText("Time"), { target: { value: "02:30" } });
  expect(onValueChange).toHaveBeenLastCalledWith(new Date("2026-03-29T01:30:00Z"));
  expect(trigger).toHaveTextContent("29 Mar 2026, 03:30");
  expect(screen.getByText("Europe/Vienna")).toBeInTheDocument();
});

test("date-time in Vienna in the repeated October hour takes the earlier instant", async () => {
  const onValueChange = vi.fn();
  render(<Moment initial={new Date("2026-10-23T22:00:00Z")} defaultOpen onValueChange={onValueChange} />);
  await userEvent.click(day("Sunday, 25 October 2026"));
  expect(onValueChange).toHaveBeenLastCalledWith(new Date("2026-10-24T22:00:00Z")); // 00:00 CEST, time kept from 24 Oct
  fireEvent.change(screen.getByLabelText("Time"), { target: { value: "02:30" } });
  expect(onValueChange).toHaveBeenLastCalledWith(new Date("2026-10-25T00:30:00Z")); // first 02:30, CEST
});

test("date-time: no value yet, time alone uses today in the zone; invalid Date renders empty", async () => {
  const onValueChange = vi.fn();
  render(<Moment initial={null} defaultOpen onValueChange={onValueChange} />);
  fireEvent.change(screen.getByLabelText("Time"), { target: { value: "14:15" } });
  expect(onValueChange).toHaveBeenLastCalledWith(new Date("2026-03-10T13:15:00Z"));
  act(() => screen.getByRole("button", { name: "Deploy" }).focus());
  render(<DateTimePicker aria-label="Bad" value={new Date("nope")} onValueChange={() => {}} />);
  expect(screen.getByRole("button", { name: "Bad" })).toHaveTextContent("Pick a date and time");
});

test("TimeInput emits HH:mm or null and renders invalid values empty", () => {
  const onValueChange = vi.fn();
  const { rerender } = render(<TimeInput aria-label="At" name="at" value="09:30" onValueChange={onValueChange} />);
  const input = screen.getByLabelText("At") as HTMLInputElement;
  expect(input.value).toBe("09:30");
  expect(input).toHaveClass("rax-input");
  fireEvent.change(input, { target: { value: "18:05" } });
  expect(onValueChange).toHaveBeenLastCalledWith("18:05");
  fireEvent.change(input, { target: { value: "" } });
  expect(onValueChange).toHaveBeenLastCalledWith(null);
  rerender(<TimeInput aria-label="At" value="25:00" onValueChange={onValueChange} />);
  expect(input.value).toBe("");
});
