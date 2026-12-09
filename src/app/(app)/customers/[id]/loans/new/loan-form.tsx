"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { computeLoanTerms, defaultDailyTerms } from "@/lib/loan-terms";
import type { RepaymentFrequency } from "@/lib/loan-terms";
import {
  formatPaise,
  paiseToRupeesString,
  parseRupeesToPaise,
} from "@/lib/money";
import { createLoan, type LoanFormState } from "./actions";

const inputClass =
  "w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/30 read-only:bg-paper read-only:text-muted";

const fieldsetClass =
  "rounded-(--radius-card) border border-line bg-surface p-6 shadow-(--shadow-card)";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={`${id}-error`} role="alert" className="mt-1 text-xs text-danger">
      {message}
    </p>
  );
}

function Row({
  label,
  value,
  note,
  strong,
}: {
  label: string;
  value: string;
  note?: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2">
      <dt className="text-sm text-muted">
        {label}
        {note ? <span className="block text-xs">{note}</span> : null}
      </dt>
      <dd
        className={`tabular text-right ${strong ? "text-lg font-semibold" : "text-sm font-medium"}`}
      >
        {value}
      </dd>
    </div>
  );
}

export function LoanForm({
  customerId,
  customerName,
}: {
  customerId: string;
  customerName: string;
}) {
  const [state, action, pending] = useActionState<LoanFormState, FormData>(
    createLoan,
    {},
  );

  const [principal, setPrincipal] = useState("");
  const [frequency, setFrequency] = useState<RepaymentFrequency>("daily");
  const [useDefault, setUseDefault] = useState(true);
  const [installment, setInstallment] = useState("");
  const [count, setCount] = useState("");

  const principalPaise = parseRupeesToPaise(principal);
  const standard = useDefault && frequency === "daily";
  const defaults = principalPaise ? defaultDailyTerms(principalPaise) : null;

  // What the owner sees in the installment fields.
  const installmentValue = standard
    ? defaults
      ? paiseToRupeesString(defaults.installmentAmountPaise)
      : ""
    : installment;
  const countValue = standard
    ? defaults
      ? String(defaults.installmentCount)
      : ""
    : count;

  const installmentPaise = parseRupeesToPaise(installmentValue);
  const countNumber = /^\d{1,4}$/.test(countValue)
    ? Number(countValue)
    : undefined;

  const calculation =
    principalPaise !== null && principalPaise > BigInt(0)
      ? computeLoanTerms({
          principalPaise,
          repaymentFrequency: frequency,
          useDefaultTerms: standard,
          installmentAmountPaise: installmentPaise ?? undefined,
          installmentCount: countNumber,
        })
      : null;

  const errors = state.errors ?? {};
  const unit = frequency === "daily" ? "Daily" : "Monthly";

  function switchToCustom() {
    // Start custom terms from the standard numbers so they are easy to adjust.
    if (defaults) {
      setInstallment(paiseToRupeesString(defaults.installmentAmountPaise));
      setCount(String(defaults.installmentCount));
    }
    setUseDefault(false);
  }

  function changeFrequency(next: RepaymentFrequency) {
    if (next === "monthly" && useDefault) switchToCustom();
    setFrequency(next);
  }

  return (
    <form action={action} className="max-w-4xl space-y-6">
      <input type="hidden" name="customerId" value={customerId} />

      {errors.form ? (
        <p
          role="alert"
          className="rounded-lg bg-danger/10 px-4 py-2 text-sm text-danger"
        >
          {errors.form}
        </p>
      ) : null}

      <fieldset className={fieldsetClass}>
        <legend className="px-2 text-sm font-semibold">Loan details</legend>
        <p className="mb-4 text-sm text-muted">
          Customer: <span className="font-medium text-text">{customerName}</span>
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="principal" className="mb-1 block text-sm font-medium">
              Amount to lend (₹)
              <span className="text-danger"> *</span>
            </label>
            <input
              id="principal"
              name="principal"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              required
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              aria-invalid={errors.principal ? true : undefined}
              aria-describedby={errors.principal ? "principal-error" : undefined}
              className={inputClass}
            />
            <FieldError id="principal" message={errors.principal} />
          </div>
          <div>
            <label
              htmlFor="repaymentFrequency"
              className="mb-1 block text-sm font-medium"
            >
              Repayment
              <span className="text-danger"> *</span>
            </label>
            <select
              id="repaymentFrequency"
              name="repaymentFrequency"
              value={frequency}
              onChange={(e) =>
                changeFrequency(e.target.value as RepaymentFrequency)
              }
              aria-invalid={errors.repaymentFrequency ? true : undefined}
              aria-describedby={
                errors.repaymentFrequency ? "repaymentFrequency-error" : undefined
              }
              className={inputClass}
            >
              <option value="daily">Daily</option>
              <option value="monthly">Monthly</option>
            </select>
            <FieldError
              id="repaymentFrequency"
              message={errors.repaymentFrequency}
            />
          </div>
        </div>
      </fieldset>

      <fieldset className={fieldsetClass}>
        <legend className="px-2 text-sm font-semibold">Repayment terms</legend>

        {frequency === "daily" ? (
          <div className="mb-4">
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                name="useDefaultTerms"
                checked={useDefault}
                onChange={(e) =>
                  e.target.checked ? setUseDefault(true) : switchToCustom()
                }
                className="mt-0.5 size-4 accent-gold-600"
              />
              <span>
                <span className="font-medium">Use standard daily terms</span>
                <span className="block text-xs text-muted">
                  Installment is the amount ÷ 100, collected over 120
                  installments.
                </span>
              </span>
            </label>
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="installmentAmount"
              className="mb-1 block text-sm font-medium"
            >
              {unit} installment (₹)
            </label>
            <input
              id="installmentAmount"
              name="installmentAmount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              readOnly={standard}
              value={installmentValue}
              onChange={(e) => setInstallment(e.target.value)}
              aria-invalid={errors.installmentAmount ? true : undefined}
              aria-describedby={
                errors.installmentAmount ? "installmentAmount-error" : undefined
              }
              className={inputClass}
            />
            <FieldError
              id="installmentAmount"
              message={errors.installmentAmount}
            />
          </div>
          <div>
            <label
              htmlFor="installmentCount"
              className="mb-1 block text-sm font-medium"
            >
              Number of installments
            </label>
            <input
              id="installmentCount"
              name="installmentCount"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              readOnly={standard}
              value={countValue}
              onChange={(e) => setCount(e.target.value)}
              aria-invalid={errors.installmentCount ? true : undefined}
              aria-describedby={
                errors.installmentCount ? "installmentCount-error" : undefined
              }
              className={inputClass}
            />
            <FieldError id="installmentCount" message={errors.installmentCount} />
          </div>
          <div>
            <label
              htmlFor="firstCollectionDate"
              className="mb-1 block text-sm font-medium"
            >
              First collection date
            </label>
            <input
              id="firstCollectionDate"
              name="firstCollectionDate"
              type="date"
              aria-invalid={errors.firstCollectionDate ? true : undefined}
              aria-describedby={
                errors.firstCollectionDate
                  ? "firstCollectionDate-error"
                  : undefined
              }
              className={inputClass}
            />
            <p className="mt-1 text-xs text-muted">
              Optional. You can set it later.
            </p>
            <FieldError
              id="firstCollectionDate"
              message={errors.firstCollectionDate}
            />
          </div>
        </div>

        <div className="mt-4">
          <label
            htmlFor="negotiatedTerms"
            className="mb-1 block text-sm font-medium"
          >
            Negotiated terms and notes
          </label>
          <textarea
            id="negotiatedTerms"
            name="negotiatedTerms"
            rows={3}
            className={inputClass}
          />
          <FieldError id="negotiatedTerms" message={errors.negotiatedTerms} />
        </div>
      </fieldset>

      <section
        aria-labelledby="calculation"
        className="rounded-(--radius-card) border border-line bg-surface p-6 shadow-(--shadow-card)"
      >
        <h2 id="calculation" className="mb-2 text-sm font-semibold">
          Loan calculation
        </h2>
        {calculation?.ok ? (
          <dl className="divide-y divide-line">
            <Row
              label="Money lent"
              value={formatPaise(calculation.terms.principalPaise)}
            />
            <Row
              label={`${unit} installment`}
              value={formatPaise(calculation.terms.installmentAmountPaise)}
            />
            <Row
              label="Number of installments"
              value={String(calculation.terms.installmentCount)}
            />
            <Row
              label="Total repayment"
              note={`${formatPaise(calculation.terms.installmentAmountPaise)} × ${calculation.terms.installmentCount}`}
              value={formatPaise(calculation.terms.totalRepaymentPaise)}
              strong
            />
            <Row
              label="Financing charge"
              note="Total repayment minus money lent"
              value={formatPaise(calculation.terms.financingChargePaise)}
            />
          </dl>
        ) : (
          <p className="text-sm text-muted">
            {calculation && !calculation.ok
              ? Object.values(calculation.errors)[0]
              : "Enter the amount to lend to see the calculation."}
          </p>
        )}
      </section>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-ink-950 px-5 py-2.5 text-sm font-semibold text-gold-400 hover:bg-ink-800 disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save loan as draft"}
        </button>
        <Link
          href={`/customers/${customerId}`}
          className="text-sm text-muted hover:text-text"
        >
          Cancel
        </Link>
      </div>
      <p className="text-xs text-muted">
        Saving creates a draft. Approval and disbursement are separate steps
        that you do yourself.
      </p>
    </form>
  );
}
