"use client";

// Input reutilizable para los campos del formulario multi-step.

export type FormFieldType = "text" | "number" | "date" | "select" | "radio" | "textarea" | "checkbox";

export interface FormFieldOption {
  value: string;
  label: string;
}

export interface FormFieldProps {
  label: string;
  name: string;
  type: FormFieldType;
  value: string | number | boolean | undefined;
  onChange: (value: string | number | boolean) => void;
  error?: string;
  required?: boolean;
  options?: FormFieldOption[];
  placeholder?: string;
  helpText?: string;
}

export function FormField({
  label,
  name,
  type,
  value,
  onChange,
  error,
  required,
  options,
  placeholder,
  helpText,
}: FormFieldProps) {
  const baseInputClasses =
    "w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 " +
    (error ? "border-red-500" : "border-gray-300");

  return (
    <div className="mb-4">
      {type !== "checkbox" && (
        <label htmlFor={name} className="mb-1 block text-sm font-medium text-gray-700">
          {label}
          {required && <span className="text-red-500"> *</span>}
        </label>
      )}

      {type === "text" && (
        <input
          id={name}
          name={name}
          type="text"
          className={baseInputClasses}
          value={(value as string) ?? ""}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      {type === "number" && (
        <input
          id={name}
          name={name}
          type="number"
          step="0.01"
          className={baseInputClasses}
          value={value === undefined ? "" : (value as number)}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}
        />
      )}

      {type === "date" && (
        <input
          id={name}
          name={name}
          type="date"
          className={baseInputClasses}
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      {type === "textarea" && (
        <textarea
          id={name}
          name={name}
          className={baseInputClasses}
          rows={3}
          value={(value as string) ?? ""}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      {type === "select" && (
        <select
          id={name}
          name={name}
          className={baseInputClasses}
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="" disabled>
            Seleccionar...
          </option>
          {options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}

      {type === "radio" && (
        <div className="flex gap-4">
          {options?.map((opt) => (
            <label key={opt.value} className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="radio"
                name={name}
                value={opt.value}
                checked={value === opt.value}
                onChange={(e) => onChange(e.target.value)}
                className="h-4 w-4"
              />
              {opt.label}
            </label>
          ))}
        </div>
      )}

      {type === "checkbox" && (
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            id={name}
            name={name}
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => onChange(e.target.checked)}
            className="h-4 w-4"
          />
          {label}
          {required && <span className="text-red-500"> *</span>}
        </label>
      )}

      {helpText && !error && <p className="mt-1 text-xs text-gray-500">{helpText}</p>}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
