"use client";
import { useState, type ChangeEvent, type ReactNode } from "react";
import {
  DISPLAY_FONT,
  button,
  fieldLabel,
  glass,
  input,
  muted,
} from "@/components/admin/styles";
import { ICON_NAMES } from "@/lib/projects/schema";
import { uploadProjectImage } from "@/lib/uploads/actions";

export type IconValue = (typeof ICON_NAMES)[number];
export type ImageValue = { src: string | null; alt: string };

const heading = `${DISPLAY_FONT} text-2xl font-normal leading-tight`;

export function Section({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={`${glass} rounded-[28px] p-7`}>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className={heading}>{title}</h2>
          {description && (
            <p className={`${muted} mt-1 text-sm`}>{description}</p>
          )}
        </div>
        {action}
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
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className={fieldLabel}>
      {label}
      <input
        className={input}
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}) {
  return (
    <label className={fieldLabel}>
      {label}
      <textarea
        className={`${input} py-3 leading-relaxed`}
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export function NumberField({
  label,
  value,
  onChange,
  min = 1,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
}) {
  return (
    <label className={fieldLabel}>
      {label}
      <input
        className={input}
        type="number"
        min={min}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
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

export function IconSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: IconValue;
  onChange: (value: IconValue) => void;
}) {
  return (
    <label className={fieldLabel}>
      {label}
      <select
        className={input}
        value={value}
        onChange={(event) => onChange(event.target.value as IconValue)}
      >
        {ICON_NAMES.map((name) => (
          <option key={name} value={name} className="bg-[#19032a]">
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}

export function ImageField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: ImageValue;
  onChange: (value: ImageValue) => void;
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
    const result = await uploadProjectImage(formData);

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
        <p className="text-sm font-semibold">{label}</p>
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
      />
    </div>
  );
}

export function RepeatList<T>({
  label,
  items,
  onChange,
  createItem,
  addLabel,
  renderItem,
}: {
  label?: string;
  items: T[];
  onChange: (items: T[]) => void;
  createItem: () => T;
  addLabel: string;
  renderItem: (item: T, setItem: (next: T) => void, index: number) => ReactNode;
}) {
  const replaceAt = (index: number, next: T) =>
    onChange(items.map((item, i) => (i === index ? next : item)));

  const removeAt = (index: number) =>
    onChange(items.filter((_, i) => i !== index));

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div className="grid gap-3">
      {label && (
        <p className="text-sm font-medium text-[var(--muted-foreground)]">
          {label}
        </p>
      )}

      {items.map((item, index) => (
        <div
          key={index}
          className="grid gap-4 rounded-[20px] border border-white/10 bg-white/[0.03] p-4"
        >
          {renderItem(item, (next) => replaceAt(index, next), index)}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className={button({ size: "sm" })}
              onClick={() => move(index, -1)}
              disabled={index === 0}
            >
              ↑
            </button>
            <button
              type="button"
              className={button({ size: "sm" })}
              onClick={() => move(index, 1)}
              disabled={index === items.length - 1}
            >
              ↓
            </button>
            <button
              type="button"
              className={button({ size: "sm" })}
              onClick={() => removeAt(index)}
            >
              Remove
            </button>
          </div>
        </div>
      ))}

      <div>
        <button
          type="button"
          className={button({ size: "sm" })}
          onClick={() => onChange([...items, createItem()])}
        >
          {addLabel}
        </button>
      </div>
    </div>
  );
}

export function StringList({
  label,
  items,
  onChange,
  itemLabel,
  addLabel,
  multiline = false,
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  itemLabel: string;
  addLabel: string;
  multiline?: boolean;
}) {
  return (
    <RepeatList
      label={label}
      items={items}
      onChange={onChange}
      createItem={() => ""}
      addLabel={addLabel}
      renderItem={(item, setItem, index) =>
        multiline ? (
          <TextArea
            label={`${itemLabel} ${index + 1}`}
            value={item}
            onChange={setItem}
          />
        ) : (
          <TextField
            label={`${itemLabel} ${index + 1}`}
            value={item}
            onChange={setItem}
          />
        )
      }
    />
  );
}
