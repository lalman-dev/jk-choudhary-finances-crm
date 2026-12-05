"use client";

import Link from "next/link";
import { useActionState } from "react";
import { createCustomer, type CustomerFormState } from "../actions";

type Field = {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  wide?: boolean;
  textarea?: boolean;
  hint?: string;
};

const SECTIONS: { title: string; fields: Field[] }[] = [
  {
    title: "Personal details",
    fields: [
      { name: "fullName", label: "Full name", required: true },
      { name: "fatherOrSpouseName", label: "Father's / spouse's name" },
      { name: "dateOfBirth", label: "Date of birth", type: "date" },
      { name: "mobile", label: "Mobile number", type: "tel", required: true },
      { name: "alternateContact", label: "Alternate contact", type: "tel" },
      { name: "address", label: "Residential address", wide: true },
      { name: "city", label: "City" },
      { name: "district", label: "District" },
      { name: "pinCode", label: "PIN code" },
    ],
  },
  {
    title: "Shop details",
    fields: [
      { name: "shopName", label: "Shop / business name" },
      { name: "businessType", label: "Business type" },
      { name: "shopAddress", label: "Shop address", wide: true },
      { name: "yearsInOperation", label: "Years in operation", type: "number" },
      { name: "businessContact", label: "Business contact", type: "tel" },
    ],
  },
  {
    title: "Identity",
    fields: [
      {
        name: "aadhaar",
        label: "Aadhaar number",
        hint: "Stored encrypted. Shown masked.",
      },
      { name: "pan", label: "PAN", hint: "Stored encrypted. Shown masked." },
    ],
  },
  {
    title: "Notes",
    fields: [
      { name: "notes", label: "Customer notes", wide: true, textarea: true },
    ],
  },
];

const inputClass =
  "w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/30";

export function CustomerForm() {
  const [state, action, pending] = useActionState<CustomerFormState, FormData>(
    createCustomer,
    {},
  );

  return (
    <form action={action} className="max-w-4xl space-y-6">
      {SECTIONS.map((section) => (
        <fieldset
          key={section.title}
          className="rounded-(--radius-card) border border-line bg-surface p-6 shadow-(--shadow-card)"
        >
          <legend className="px-2 text-sm font-semibold">
            {section.title}
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            {section.fields.map((f) => {
              const error = state.errors?.[f.name];
              const common = {
                id: f.name,
                name: f.name,
                defaultValue: state.values?.[f.name] ?? "",
                required: f.required,
                "aria-invalid": error ? true : undefined,
                "aria-describedby": error ? `${f.name}-error` : undefined,
                className: inputClass,
              };
              return (
                <div
                  key={f.name}
                  className={f.wide ? "sm:col-span-2" : undefined}
                >
                  <label
                    htmlFor={f.name}
                    className="mb-1 block text-sm font-medium"
                  >
                    {f.label}
                    {f.required ? (
                      <span className="text-danger"> *</span>
                    ) : null}
                  </label>
                  {f.textarea ? (
                    <textarea rows={3} {...common} />
                  ) : (
                    <input
                      type={f.type ?? "text"}
                      autoComplete="off"
                      min={f.type === "number" ? 0 : undefined}
                      {...common}
                    />
                  )}
                  {f.hint && !error ? (
                    <p className="mt-1 text-xs text-muted">{f.hint}</p>
                  ) : null}
                  {error ? (
                    <p
                      id={`${f.name}-error`}
                      role="alert"
                      className="mt-1 text-xs text-danger"
                    >
                      {error}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-ink-950 px-5 py-2.5 text-sm font-semibold text-gold-400 hover:bg-ink-800 disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save customer"}
        </button>
        <Link href="/customers" className="text-sm text-muted hover:text-text">
          Cancel
        </Link>
      </div>
    </form>
  );
}
