"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, AlertCircle, ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  CONTACT_METHOD_OPTIONS,
  FREQUENCY_OPTIONS,
  fullAssessmentSchema,
  PROBLEM_AREA_OPTIONS,
  TEAM_SIZE_OPTIONS,
  URGENCY_OPTIONS,
  type FullAssessmentInput,
} from "@/features/assessment/schemas";
import type { PreliminarySummary } from "@/types/database";
import { cn } from "@/lib/utils";

const STEPS = [
  { id: 0, title: "Business context", fields: ["businessContext"] as const },
  { id: 1, title: "Problem area", fields: ["problemContext"] as const },
  { id: 2, title: "Impact & goal", fields: ["impactContext"] as const },
  { id: 3, title: "Contact & consent", fields: ["contact"] as const },
] as const;

const SECTOR_OPTIONS = [
  "Retail & wholesale",
  "Hardware & building materials",
  "Vehicle sales & auto services",
  "Property & real estate",
  "Professional & business services",
  "Logistics & distribution",
  "Hospitality & food",
  "Manufacturing & fabrication",
  "Health & wellness",
  "Education & training",
  "Other",
] as const;

const AREA_ALIAS_MAP: Record<string, FullAssessmentInput["problemContext"]["primaryArea"]> = {
  "lead-capture": "sales_follow_up",
  "quoting-orders": "quoting_orders",
  "inventory-visibility": "inventory",
  "manual-admin": "operations",
  "disconnected-tools": "integrations_data",
  "reporting-visibility": "reporting",
  "customer-experience": "customer_service",
  "staff-handoffs": "staff_workflow",
  "digital-presence": "marketing_digital",
  "automation-and-ai": "operations",
};

interface AssessmentWizardProps {
  initialArea?: string;
}

export function AssessmentWizard({ initialArea }: AssessmentWizardProps) {
  const mappedInitialArea = initialArea ? AREA_ALIAS_MAP[initialArea] : undefined;
  const [step, setStep] = React.useState(0);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [confirmation, setConfirmation] = React.useState<{
    referenceId: string;
    summary: PreliminarySummary;
  } | null>(null);
  const headingRef = React.useRef<HTMLHeadingElement>(null);

  const form = useForm<FullAssessmentInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(fullAssessmentSchema) as any,
    mode: "onTouched",
    defaultValues: {
      businessContext: {
        businessName: "",
        sector: "",
        sectorOther: "",
        teamSize: "",
        location: "",
        respondentRole: "",
      },
      problemContext: {
        primaryArea: mappedInitialArea ?? "sales_follow_up",
        currentSituation: "",
        affectedRoles: "",
        frequency: "",
        currentTools: "",
      },
      impactContext: {
        consequences: "",
        estimatedTimeLost: "",
        knownImpact: "",
        desiredImprovement: "",
        urgency: "",
      },
      contact: {
        contactName: "",
        email: "",
        phone: "",
        preferredContactMethod: "",
        consentToContact: false,
        marketingConsent: false,
        website: "",
      },
    },
  });

  const {
    register,
    trigger,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = form;

  const selectedSector = useWatch({ control, name: "businessContext.sector" });

  const focusStepHeading = () => {
    window.setTimeout(() => {
      headingRef.current?.focus();
    }, 30);
  };

  const handleNext = async () => {
    setSubmitError(null);
    const currentStep = STEPS[step];
    if (!currentStep) return;

    const valid = await trigger(currentStep.fields);
    if (!valid) return;

    setStep((prev) => Math.min(STEPS.length - 1, prev + 1));
    focusStepHeading();
  };

  const handleBack = () => {
    setSubmitError(null);
    setStep((prev) => Math.max(0, prev - 1));
    focusStepHeading();
  };

  const onSubmit = async (values: FullAssessmentInput) => {
    setSubmitError(null);
    try {
      const response = await fetch("/api/assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        referenceId?: string;
        summary?: PreliminarySummary;
      };

      if (!response.ok || !payload.ok || !payload.summary || !payload.referenceId) {
        setSubmitError(
          payload.error ||
            "We could not submit your assessment. Your answers are preserved—please try again.",
        );
        return;
      }

      setConfirmation({
        referenceId: payload.referenceId,
        summary: payload.summary,
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitError(
        "A network error interrupted submission. Your answers are still here—check your connection and try again.",
      );
    }
  };

  if (confirmation) {
    const { summary, referenceId } = confirmation;
    return (
      <div className="space-y-8 rounded-[8px] border border-border-strong bg-surface p-6 sm:p-10">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-1 h-6 w-6 shrink-0 text-status-success-fg" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold text-status-success-fg">Assessment received</p>
            <h2 className="mt-1 font-serif text-3xl text-burgundy">
              Thank you — here is your preliminary summary.
            </h2>
            <p className="mt-2 text-xs text-muted-foreground">
              Reference ID: <span className="font-mono text-foreground">{referenceId}</span>
            </p>
          </div>
        </div>

        <div className="rounded-[6px] border border-border bg-cream-deep/45 p-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="burgundy">{summary.categoryLabel}</Badge>
            <Badge variant="neutral">Certainty: {summary.certainty}</Badge>
            <Badge variant="pine">{summary.problemAreaLabel}</Badge>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-foreground/90">
            {summary.problemRestatement}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">{summary.certaintyNote}</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="border-t border-border-strong pt-4">
            <h3 className="text-xs font-semibold tracking-[0.05em] text-burgundy">
              Potential risks to verify
            </h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted-foreground">
              {summary.potentialRisks.map((risk) => (
                <li key={risk}>— {risk}</li>
              ))}
            </ul>
          </div>

          <div className="border-t border-border-strong pt-4">
            <h3 className="text-xs font-semibold tracking-[0.05em] text-burgundy">
              Helpful details for discovery
            </h3>
            {summary.missingInformation.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                You supplied helpful baseline context across the core areas. We will verify one live
                example together during follow-up.
              </p>
            ) : (
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted-foreground">
                {summary.missingInformation.map((item) => (
                  <li key={item}>— {item}</li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="border-t border-border pt-6">
          <h3 className="font-serif text-xl text-burgundy">Suggested next step</h3>
          <p className="mt-2 text-sm leading-relaxed text-foreground/90">
            {summary.suggestedNextStep}
          </p>
          {summary.aiEnrichment ? (
            <div className="mt-5 rounded-[6px] border border-pine/40 bg-pine-tint/45 p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-pine-ink">
                  AI-assisted operational note
                </p>
                <span className="text-[11px] text-muted-foreground">
                  Human review required · {summary.aiEnrichment.provider}
                </span>
              </div>
              <p className="mt-2 leading-relaxed text-foreground/90">
                {summary.aiEnrichment.executiveNote}
              </p>
              {summary.aiEnrichment.clarifyingQuestions.length > 0 ? (
                <ul className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                  {summary.aiEnrichment.clarifyingQuestions.map((q) => (
                    <li key={q}>— {q}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
          <p className="mt-4 rounded-[6px] border border-border bg-surface-muted p-4 text-xs leading-relaxed text-muted-foreground">
            {summary.disclaimer}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/solutions" className={cn(buttonVariants({ variant: "default" }))}>
            Explore Solutions Lab
          </Link>
          <Link href="/" className={cn(buttonVariants({ variant: "outline" }))}>
            Return home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-[8px] border border-border-strong bg-surface p-5 sm:p-9"
    >
      {/* Progress bar */}
      <div className="border-b border-border pb-6">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Step <strong className="text-burgundy">{step + 1}</strong> of {STEPS.length}
          </span>
          <span>{STEPS[step]?.title}</span>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2" aria-hidden="true">
          {STEPS.map((item) => (
            <div
              key={item.id}
              className={cn(
                "h-1.5 rounded-full transition-colors",
                item.id < step
                  ? "bg-pine-ink"
                  : item.id === step
                    ? "bg-burgundy"
                    : "bg-border",
              )}
            />
          ))}
        </div>
      </div>

      {/* Honeypot */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="assessment-website">Leave this blank</label>
        <input
          id="assessment-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register("contact.website")}
        />
      </div>

      {submitError ? (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2.5 rounded-[6px] border border-[#dfb6b6] bg-status-danger-bg p-4 text-sm text-status-danger-fg"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{submitError}</p>
        </div>
      ) : null}

      {/* Step 0: Business context */}
      {step === 0 ? (
        <fieldset className="mt-7 space-y-5">
          <legend className="sr-only">Business context</legend>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="font-serif text-3xl text-burgundy focus:outline-none"
          >
            Tell us about your business
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="businessName">Business name *</Label>
              <Input
                id="businessName"
                className="mt-2"
                placeholder="e.g., Rift Valley Hardware Ltd"
                aria-invalid={Boolean(errors.businessContext?.businessName)}
                {...register("businessContext.businessName")}
              />
              {errors.businessContext?.businessName ? (
                <p className="mt-1.5 text-xs text-status-danger-fg">
                  {errors.businessContext.businessName.message}
                </p>
              ) : null}
            </div>

            <div>
              <Label htmlFor="sector">Sector or industry *</Label>
              <Select
                id="sector"
                className="mt-2"
                aria-invalid={Boolean(errors.businessContext?.sector)}
                {...register("businessContext.sector")}
              >
                <option value="">Select a sector…</option>
                {SECTOR_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
              {errors.businessContext?.sector ? (
                <p className="mt-1.5 text-xs text-status-danger-fg">
                  {errors.businessContext.sector.message}
                </p>
              ) : null}
            </div>

            <div>
              <Label htmlFor="teamSize">Team size (optional)</Label>
              <Select id="teamSize" className="mt-2" {...register("businessContext.teamSize")}>
                <option value="">Prefer not to say / unsure</option>
                {TEAM_SIZE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>

            {selectedSector === "Other" ? (
              <div className="sm:col-span-2">
                <Label htmlFor="sectorOther">Please describe your sector *</Label>
                <Input
                  id="sectorOther"
                  className="mt-2"
                  placeholder="Describe what your business does"
                  aria-invalid={Boolean(errors.businessContext?.sectorOther)}
                  {...register("businessContext.sectorOther")}
                />
                {errors.businessContext?.sectorOther ? (
                  <p className="mt-1.5 text-xs text-status-danger-fg">
                    {errors.businessContext.sectorOther.message}
                  </p>
                ) : null}
              </div>
            ) : null}

            <div>
              <Label htmlFor="location">Location / market (optional)</Label>
              <Input
                id="location"
                className="mt-2"
                placeholder="e.g., Nairobi, Mombasa, regional"
                {...register("businessContext.location")}
              />
            </div>

            <div>
              <Label htmlFor="respondentRole">Your role (optional)</Label>
              <Input
                id="respondentRole"
                className="mt-2"
                placeholder="e.g., Owner, Operations Manager"
                {...register("businessContext.respondentRole")}
              />
            </div>
          </div>
        </fieldset>
      ) : null}

      {/* Step 1: Problem area */}
      {step === 1 ? (
        <fieldset className="mt-7 space-y-5">
          <legend className="sr-only">Problem area</legend>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="font-serif text-3xl text-burgundy focus:outline-none"
          >
            Where does the friction show up?
          </h2>

          <div>
            <Label htmlFor="primaryArea">Primary problem area *</Label>
            <Select
              id="primaryArea"
              className="mt-2"
              aria-invalid={Boolean(errors.problemContext?.primaryArea)}
              {...register("problemContext.primaryArea")}
            >
              {PROBLEM_AREA_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            {errors.problemContext?.primaryArea ? (
              <p className="mt-1.5 text-xs text-status-danger-fg">
                {errors.problemContext.primaryArea.message}
              </p>
            ) : null}
          </div>

          <div>
            <Label htmlFor="currentSituation">Describe what currently happens *</Label>
            <Textarea
              id="currentSituation"
              className="mt-2"
              placeholder="Walk us through one recent example of what slowed down, got missed, or needed manual rework…"
              aria-invalid={Boolean(errors.problemContext?.currentSituation)}
              {...register("problemContext.currentSituation")}
            />
            {errors.problemContext?.currentSituation ? (
              <p className="mt-1.5 text-xs text-status-danger-fg">
                {errors.problemContext.currentSituation.message}
              </p>
            ) : null}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="frequency">How often does it happen? (optional)</Label>
              <Select id="frequency" className="mt-2" {...register("problemContext.frequency")}>
                <option value="">Choose frequency…</option>
                {FREQUENCY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <Label htmlFor="affectedRoles">Which people or roles feel it? (optional)</Label>
              <Input
                id="affectedRoles"
                className="mt-2"
                placeholder="e.g., Sales desk, storekeeper, director"
                {...register("problemContext.affectedRoles")}
              />
            </div>

            <div className="sm:col-span-2">
              <Label htmlFor="currentTools">Current tools or systems used (optional)</Label>
              <Input
                id="currentTools"
                className="mt-2"
                placeholder="e.g., WhatsApp, Excel, notebooks, QuickBooks, POS"
                {...register("problemContext.currentTools")}
              />
            </div>
          </div>
        </fieldset>
      ) : null}

      {/* Step 2: Impact and desired outcome */}
      {step === 2 ? (
        <fieldset className="mt-7 space-y-5">
          <legend className="sr-only">Impact and desired outcome</legend>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="font-serif text-3xl text-burgundy focus:outline-none"
          >
            Impact &amp; desired outcome
          </h2>

          <div>
            <Label htmlFor="consequences">What happens when this problem occurs? *</Label>
            <Textarea
              id="consequences"
              className="mt-2"
              placeholder="e.g., Customers wait for quotes, staff work late reconciling spreadsheets, orders get delayed…"
              aria-invalid={Boolean(errors.impactContext?.consequences)}
              {...register("impactContext.consequences")}
            />
            {errors.impactContext?.consequences ? (
              <p className="mt-1.5 text-xs text-status-danger-fg">
                {errors.impactContext.consequences.message}
              </p>
            ) : null}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="estimatedTimeLost">Approximate time lost (optional)</Label>
              <Input
                id="estimatedTimeLost"
                className="mt-2"
                placeholder="e.g., ~4 hours a week, unsure"
                {...register("impactContext.estimatedTimeLost")}
              />
            </div>

            <div>
              <Label htmlFor="urgency">Preferred time horizon (optional)</Label>
              <Select id="urgency" className="mt-2" {...register("impactContext.urgency")}>
                <option value="">Choose timeline…</option>
                {URGENCY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="knownImpact">Any business impact you already know (optional)</Label>
            <Input
              id="knownImpact"
              className="mt-2"
              placeholder="Share only rough estimates you already observe—no sensitive financials needed"
              {...register("impactContext.knownImpact")}
            />
          </div>

          <div>
            <Label htmlFor="desiredImprovement">What would a better outcome look like? *</Label>
            <Textarea
              id="desiredImprovement"
              className="mt-2"
              placeholder="Describe what would feel noticeably smoother for your team or customers…"
              aria-invalid={Boolean(errors.impactContext?.desiredImprovement)}
              {...register("impactContext.desiredImprovement")}
            />
            {errors.impactContext?.desiredImprovement ? (
              <p className="mt-1.5 text-xs text-status-danger-fg">
                {errors.impactContext.desiredImprovement.message}
              </p>
            ) : null}
          </div>
        </fieldset>
      ) : null}

      {/* Step 3: Contact and consent */}
      {step === 3 ? (
        <fieldset className="mt-7 space-y-5">
          <legend className="sr-only">Contact and consent</legend>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="font-serif text-3xl text-burgundy focus:outline-none"
          >
            Where should we follow up?
          </h2>
          <p className="text-sm text-muted-foreground">
            Provide at least a work email or phone number. Please do not share passwords, payment
            details, ID numbers, or confidential customer lists.
          </p>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="contactName">Your name *</Label>
              <Input
                id="contactName"
                className="mt-2"
                placeholder="Full name"
                autoComplete="name"
                aria-invalid={Boolean(errors.contact?.contactName)}
                {...register("contact.contactName")}
              />
              {errors.contact?.contactName ? (
                <p className="mt-1.5 text-xs text-status-danger-fg">
                  {errors.contact.contactName.message}
                </p>
              ) : null}
            </div>

            <div>
              <Label htmlFor="email">Work email</Label>
              <Input
                id="email"
                type="email"
                className="mt-2"
                placeholder="you@company.co.ke"
                autoComplete="email"
                aria-invalid={Boolean(errors.contact?.email)}
                {...register("contact.email")}
              />
              {errors.contact?.email ? (
                <p className="mt-1.5 text-xs text-status-danger-fg">
                  {errors.contact.email.message}
                </p>
              ) : null}
            </div>

            <div>
              <Label htmlFor="phone">Phone / WhatsApp number</Label>
              <Input
                id="phone"
                type="tel"
                className="mt-2"
                placeholder="+254 7XX XXX XXX"
                autoComplete="tel"
                aria-invalid={Boolean(errors.contact?.phone)}
                {...register("contact.phone")}
              />
              {errors.contact?.phone ? (
                <p className="mt-1.5 text-xs text-status-danger-fg">
                  {errors.contact.phone.message}
                </p>
              ) : null}
            </div>

            <div className="sm:col-span-2">
              <Label htmlFor="preferredContactMethod">Preferred contact method (optional)</Label>
              <Select
                id="preferredContactMethod"
                className="mt-2"
                {...register("contact.preferredContactMethod")}
              >
                <option value="">No preference</option>
                {CONTACT_METHOD_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="space-y-3 border-t border-border pt-5">
            <label className="flex items-start gap-3 text-sm leading-relaxed text-foreground">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 rounded border-input accent-burgundy"
                {...register("contact.consentToContact")}
              />
              <span>
                I agree that Vector One may review these answers and contact me about this
                assessment in line with the{" "}
                <Link href="/privacy" className="underline underline-offset-4 hover:text-burgundy">
                  privacy notice
                </Link>
                . *
              </span>
            </label>
            {errors.contact?.consentToContact ? (
              <p className="text-xs text-status-danger-fg">
                {errors.contact.consentToContact.message}
              </p>
            ) : null}

            <label className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 rounded border-input accent-burgundy"
                {...register("contact.marketingConsent")}
              />
              <span>
                Optional: send me occasional Vector One notes and practical breakdowns (you can opt
                out any time).
              </span>
            </label>
          </div>
        </fieldset>
      ) : null}

      {/* Navigation controls */}
      <div className="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
        {step > 0 ? (
          <Button type="button" variant="outline" onClick={handleBack} disabled={isSubmitting}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">Takes about 3–4 minutes</span>
        )}

        {step < STEPS.length - 1 ? (
          <Button type="button" onClick={handleNext}>
            Continue
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        ) : (
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Submitting assessment…
              </>
            ) : (
              "Submit assessment"
            )}
          </Button>
        )}
      </div>
    </form>
  );
}
