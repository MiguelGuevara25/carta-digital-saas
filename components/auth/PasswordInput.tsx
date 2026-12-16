"use client";

import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";

// Input de contraseña con botón para mostrarla u ocultarla.
export function PasswordInput({
  id,
  label,
  error,
  hint,
  className,
  ...inputProps
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
} & Omit<ComponentProps<"input">, "type" | "id">) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          aria-invalid={!!error}
          aria-describedby={error || hint ? `${id}-help` : undefined}
          className={`h-11 w-full rounded-lg border px-3 pr-11 outline-none focus:border-zinc-900 ${
            error ? "border-red-500" : "border-zinc-300"
          } ${className ?? ""}`}
          {...inputProps}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-zinc-500 hover:text-zinc-900"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {error ? (
        <p id={`${id}-help`} className="text-sm text-red-600">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-help`} className="text-xs text-zinc-500">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
