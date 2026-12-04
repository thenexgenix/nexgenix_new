"use client";

import { useState, type ChangeEvent } from "react";
import {
  button,
  fieldLabel,
  glass,
  input,
  muted,
} from "@/components/admin/styles";
import { uploadEventImage } from "@/lib/events/uploads";

const heading =
  "[font-family:OMEGLE,Inter,Arial,sans-serif] text-2xl font-normal leading-tight";

export function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`${glass} rounded-[28px] p-7`}>
      <div className="mb-6">
        <h2 className={heading}>{title}</h2>
        {description && <p className={`${muted} mt-1 text-sm`}>{description}</p>}
      </div>
      <div className="grid gap-5">{children}</div>
    </section>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "text" | "url" | "datetime-local";
  required?: boolean;
}) {
  return (
    <label className={fieldLabel}>
      <span>
        {label}
        {required && <span className="ml-1 text-[#ff6b8a]" aria-hidden="true">*</span>}
      </span>
      <input
        className={input}
        type={type}
        value={value}
        placeholder={placeholder}
        required={required}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  rows = 4,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  required?: boolean;
}) {
  return (
    <label className={fieldLabel}>
      <span>
        {label}
        {required && <span className="ml-1 text-[#ff6b8a]" aria-hidden="true">*</span>}
      </span>
      <textarea
        className={`${input} py-3 leading-relaxed`}
        rows={rows}
        value={value}
        required={required}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export function NumberField({
  label,
  value,
  onChange,
  nullable = false,
  required = false,
}: {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
  nullable?: boolean;
  required?: boolean;
}) {
  return (
    <label className={fieldLabel}>
      <span>
        {label}
        {required && <span className="ml-1 text-[#ff6b8a]" aria-hidden="true">*</span>}
      </span>
      <input
        className={input}
        type="number"
        min={1}
        value={value ?? ""}
        placeholder={nullable ? "Optional" : undefined}
        required={required}
        onChange={(event) => {
          const next = event.target.value;
          onChange(next === "" ? (nullable ? null : 0) : Number(next));
        }}
      />
    </label>
  );
}

export function SelectField({
  label,
  value,
  options,
  onChange,
  required = false,
}: {
  label: string;
  value: string;
  options: readonly (string | { value: string; label: string })[];
  onChange: (value: string) => void;
  required?: boolean;
}) {
  return (
    <label className={fieldLabel}>
      <span>
        {label}
        {required && <span className="ml-1 text-[#ff6b8a]" aria-hidden="true">*</span>}
      </span>
      <select
        className={input}
        value={value}
        required={required}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => {
          const optionValue = typeof option === "string" ? option : option.value;
          const optionLabel = typeof option === "string" ? option : option.label;

          return (
          <option key={optionValue} value={optionValue} className="bg-[#19032a]">
            {optionLabel}
          </option>
          );
        })}
      </select>
    </label>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-3 text-sm font-medium text-white/85">
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="relative h-6 w-11 rounded-full border border-white/25 bg-white/10 transition peer-checked:border-transparent peer-checked:bg-[linear-gradient(90deg,var(--violet),var(--cyan))] after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:content-[''] after:transition-transform peer-checked:after:translate-x-5" />
      {label}
    </label>
  );
}

export function ImageField({
  value,
  onChange,
  required = false,
}: {
  value: { src: string | null; alt: string };
  onChange: (value: { src: string | null; alt: string }) => void;
  required?: boolean;
}) {
  const [status, setStatus] = useState<"idle" | "uploading">("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setStatus("uploading");
    setMessage(null);

    const formData = new FormData();
    formData.append("file", file);
    const result = await uploadEventImage(formData);

    setStatus("idle");
    if (result.ok) {
      onChange({ ...value, src: result.path });
    } else {
      setMessage(result.error);
    }
  }

  return (
    <div className="grid gap-4 rounded-[20px] border border-white/10 bg-white/[0.03] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold">
          Featured image
          {required && <span className="ml-1 text-[#ff6b8a]" aria-hidden="true">*</span>}
        </p>
        {value.src && (
          <span className="font-mono text-xs text-[var(--cyan)]">
            {value.src}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <label className={`${button({ size: "sm" })} cursor-pointer`}>
          {status === "uploading"
            ? "Uploading…"
            : value.src
              ? "Replace image"
              : "Upload image"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml"
            className="sr-only"
            disabled={status === "uploading"}
            onChange={handleFile}
          />
        </label>
        {value.src && (
          <button
            type="button"
            className={button({ size: "sm" })}
            onClick={() => onChange({ ...value, src: null })}
          >
            Remove image
          </button>
        )}
      </div>

      {message && (
        <p role="alert" className="text-sm text-[#ffd3de]">
          {message}
        </p>
      )}

      <TextField
        label="Alt text"
        value={value.alt}
        onChange={(alt) => onChange({ ...value, alt })}
        placeholder="Describe the event image"
      />
    </div>
  );
}

