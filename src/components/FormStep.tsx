"use client";

// Wrapper de cada paso del formulario: título, indicador de progreso y navegación anterior/siguiente.

import type { ReactNode } from "react";

export interface FormStepProps {
  title: string;
  stepNumber: number;
  totalSteps: number;
  children: ReactNode;
  onNext?: () => void;
  onBack?: () => void;
  isFirst?: boolean;
  isLast?: boolean;
  nextLabel?: string;
  // Botón de prueba: genera un documento con datos mockeados, disponible en
  // cualquier paso del stepper para no tener que completar el formulario a mano.
  onTestGenerate?: () => void;
  testGenerateLabel?: string;
  testGenerateDisabled?: boolean;
  testStatusMessage?: string;
  testStatusVariant?: "success" | "error";
}

export function FormStep({
  title,
  stepNumber,
  totalSteps,
  children,
  onNext,
  onBack,
  isFirst,
  isLast,
  nextLabel,
  onTestGenerate,
  testGenerateLabel,
  testGenerateDisabled,
  testStatusMessage,
  testStatusVariant,
}: FormStepProps) {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="mb-6">
        <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">
          Paso {stepNumber} de {totalSteps}
        </p>
        <div className="h-1.5 w-full rounded-full bg-gray-200">
          <div
            className="h-1.5 rounded-full bg-blue-600 transition-all"
            style={{ width: `${(stepNumber / totalSteps) * 100}%` }}
          />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-gray-900">{title}</h2>
      </div>

      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">{children}</div>

      <div className="mt-6 flex justify-between">
        <button
          type="button"
          onClick={onBack}
          disabled={isFirst}
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 disabled:cursor-not-allowed disabled:opacity-40 hover:bg-gray-50"
        >
          Anterior
        </button>
        {!isLast && (
          <button
            type="button"
            onClick={onNext}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            {nextLabel ?? "Siguiente"}
          </button>
        )}
      </div>

      {onTestGenerate && (
        <div className="mt-4 border-t border-gray-200 pt-4">
          {testStatusMessage && (
            <p
              className={`mb-2 rounded-md px-3 py-2 text-sm ${
                testStatusVariant === "error"
                  ? "bg-red-50 text-red-700"
                  : "bg-green-50 text-green-700"
              }`}
            >
              {testStatusMessage}
            </p>
          )}
          <button
            type="button"
            onClick={onTestGenerate}
            disabled={testGenerateDisabled}
            className="w-full rounded-md border border-dashed border-gray-400 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {testGenerateLabel ?? "Generar Documento Prueba"}
          </button>
        </div>
      )}
    </div>
  );
}
