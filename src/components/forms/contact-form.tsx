"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  CONTACT_REASONS,
  contactSubmissionSchema,
  type ContactSubmissionInput,
} from "@/features/leads/schemas";

export function ContactForm() {
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [referenceId, setReferenceId] = React.useState<string | null>(null);

  const form = useForm<ContactSubmissionInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(contactSubmissionSchema) as any,
    defaultValues: {
      contactName: "",
      businessName: "",
      email: "",
      phone: "",
      reason: CONTACT_REASONS[0],
      message: "",
      consentToContact: false,
      website: "",
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = form;

  const onSubmit = async (values: ContactSubmissionInput) => {
    setErrorMessage(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        referenceId?: string;
      };

      if (!response.ok || !payload.ok || !payload.referenceId) {
        setErrorMessage(
          payload.error ||
            "Could not send your message right now. Please try again or email vectoroneke@gmail.com.",
        );
        return;
      }

      setReferenceId(payload.referenceId);
      reset();
    } catch {
      setErrorMessage(
        "A network issue interrupted your message. Please check your connection and try again.",
      );
    }
  };

  if (referenceId) {
    return (
      <div className="rounded-[8px] border border-border-strong bg-surface p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-1 h-6 w-6 shrink-0 text-status-success-fg" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold text-status-success-fg">Message saved</p>
            <h2 className="mt-1 font-serif text-3xl text-burgundy">Thank you for reaching out.</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Your enquiry has been recorded safely and queued for review. Reference ID:{" "}
              <span className="font-mono text-foreground">{referenceId}</span>
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-6"
              onClick={() => setReferenceId(null)}
            >
              Send another message
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-5 rounded-[8px] border border-border-strong bg-surface p-6 sm:p-9"
    >
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">Leave blank</label>
        <input
          id="contact-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register("website")}
        />
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[6px] border border-[#dfb6b6] bg-status-danger-bg p-4 text-sm text-status-danger-fg"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{errorMessage}</p>
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="c-name">Your name *</Label>
          <Input
            id="c-name"
            className="mt-2"
            autoComplete="name"
            aria-invalid={Boolean(errors.contactName)}
            {...register("contactName")}
          />
          {errors.contactName ? (
            <p className="mt-1.5 text-xs text-status-danger-fg">{errors.contactName.message}</p>
          ) : null}
        </div>

        <div>
          <Label htmlFor="c-business">Business name (optional)</Label>
          <Input id="c-business" className="mt-2" autoComplete="organization" {...register("businessName")} />
        </div>

        <div>
          <Label htmlFor="c-email">Email</Label>
          <Input
            id="c-email"
            type="email"
            className="mt-2"
            autoComplete="email"
            placeholder="you@company.co.ke"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          {errors.email ? (
            <p className="mt-1.5 text-xs text-status-danger-fg">{errors.email.message}</p>
          ) : null}
        </div>

        <div>
          <Label htmlFor="c-phone">Phone / WhatsApp</Label>
          <Input
            id="c-phone"
            type="tel"
            className="mt-2"
            autoComplete="tel"
            placeholder="+254 7XX XXX XXX"
            aria-invalid={Boolean(errors.phone)}
            {...register("phone")}
          />
          {errors.phone ? (
            <p className="mt-1.5 text-xs text-status-danger-fg">{errors.phone.message}</p>
          ) : null}
        </div>
      </div>

      <div>
        <Label htmlFor="c-reason">How can we help? *</Label>
        <Select id="c-reason" className="mt-2" {...register("reason")}>
          {CONTACT_REASONS.map((reason) => (
            <option key={reason} value={reason}>
              {reason}
            </option>
          ))}
        </Select>
      </div>

      <div>
        <Label htmlFor="c-message">Message *</Label>
        <Textarea
          id="c-message"
          className="mt-2"
          placeholder="Briefly describe your question, context, or what you would like to discuss…"
          aria-invalid={Boolean(errors.message)}
          {...register("message")}
        />
        {errors.message ? (
          <p className="mt-1.5 text-xs text-status-danger-fg">{errors.message.message}</p>
        ) : null}
      </div>

      <div>
        <label className="flex items-start gap-3 text-sm leading-relaxed text-foreground">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4 rounded border-input accent-burgundy"
            {...register("consentToContact")}
          />
          <span>
            I agree that Vector One may store this enquiry and reply using the contact details
            above, per the{" "}
            <Link href="/privacy" className="underline underline-offset-4 hover:text-burgundy">
              privacy notice
            </Link>
            . *
          </span>
        </label>
        {errors.consentToContact ? (
          <p className="mt-1.5 text-xs text-status-danger-fg">{errors.consentToContact.message}</p>
        ) : null}
      </div>

      <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Sending message…
          </>
        ) : (
          "Send enquiry"
        )}
      </Button>
    </form>
  );
}
