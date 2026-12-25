import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ContactForm } from "@/components/forms/contact-form";

describe("ContactForm", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("shows validation errors when submitting empty required fields", async () => {
    render(<ContactForm />);

    fireEvent.click(screen.getByRole("button", { name: /send enquiry/i }));

    await waitFor(() => {
      expect(screen.getByText(/please enter your name/i)).toBeInTheDocument();
      expect(
        screen.getByText(/please provide at least an email address or phone number/i),
      ).toBeInTheDocument();
      expect(screen.getByText(/please confirm we may respond/i)).toBeInTheDocument();
    });
  });

  it("submits successfully and renders confirmation reference", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true, referenceId: "lead-1234-test" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<ContactForm />);

    fireEvent.change(screen.getByLabelText(/your name/i), { target: { value: "Amina K." } });
    fireEvent.change(screen.getByLabelText(/^email$/i), {
      target: { value: "amina@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/message/i), {
      target: { value: "We want to streamline how we handle customer quotes." },
    });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: /send enquiry/i }));

    await waitFor(() => {
      expect(screen.getByText(/message saved/i)).toBeInTheDocument();
      expect(screen.getByText(/lead-1234-test/i)).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("displays server error message while keeping inputs visible", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({
          ok: false,
          error: "Database temporarily unavailable.",
        }),
      }),
    );

    render(<ContactForm />);

    fireEvent.change(screen.getByLabelText(/your name/i), { target: { value: "Amina K." } });
    fireEvent.change(screen.getByLabelText(/^email$/i), {
      target: { value: "amina@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/message/i), {
      target: { value: "We want to streamline how we handle customer quotes." },
    });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: /send enquiry/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/database temporarily unavailable/i);
    });
    expect(screen.getByLabelText(/your name/i)).toHaveValue("Amina K.");
  });
});
