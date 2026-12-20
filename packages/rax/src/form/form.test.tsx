import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Field } from "../field";
import { Input } from "../input";
import { Form, type StandardSchema } from "./form";

const schema: StandardSchema<{ email: string }> = {
  "~standard": {
    validate: (v) => ((v as { email: string }).email.includes("@") ? { value: v as { email: string } } : { issues: [{ message: "Enter an email", path: ["email"] }] }),
  },
};

test("schema errors reach Field by name and the first invalid control is focused", async () => {
  const onSubmit = vi.fn();
  render(<Form schema={schema} onSubmit={onSubmit}><Field label="Name"><Input name="n" /></Field><Field label="Email" name="email"><Input /></Field><button>Go</button></Form>);
  await userEvent.type(screen.getByLabelText("Email"), "nope");
  await userEvent.click(screen.getByText("Go"));
  expect(await screen.findByText("Enter an email")).toBeInTheDocument();
  expect(screen.getByLabelText("Email")).toHaveFocus();
  expect(onSubmit).not.toHaveBeenCalled();
  await userEvent.type(screen.getByLabelText("Email"), "@x.io");
  await userEvent.click(screen.getByText("Go"));
  await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ email: "nope@x.io" }), expect.anything()));
  expect(screen.queryByText("Enter an email")).toBeNull();
});

test("async submit disables the fieldset until it settles", async () => {
  let done!: () => void;
  render(<Form onSubmit={() => new Promise<void>((r) => (done = r))}><Field label="Name" name="name"><Input /></Field><button>Go</button></Form>);
  await userEvent.click(screen.getByText("Go"));
  await waitFor(() => expect(screen.getByRole("group")).toBeDisabled());
  done();
  await waitFor(() => expect(screen.getByRole("group")).toBeEnabled());
});

test("errors prop shows server errors by name", () => {
  render(<Form onSubmit={() => {}} errors={{ email: "Taken" }}><Field label="Email" name="email"><Input /></Field></Form>);
  expect(screen.getByLabelText("Email")).toHaveAccessibleDescription("Taken");
});
