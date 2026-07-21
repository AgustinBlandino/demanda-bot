"use client";

// Manejo de estado del formulario multi-step. Todo en memoria (sin persistencia
// entre sesiones ni DB) — ver specs/form-flow.md.

import { useCallback, useMemo, useState } from "react";
import type { DemandaFormData } from "../lib/types";

export const TOTAL_STEPS = 11;
const AUTONOMOS_STEP = 10;

export interface UseFormStateResult {
  data: DemandaFormData;
  currentStep: number;
  totalSteps: number;
  errors: Record<string, string>;
  updateField: <K extends keyof DemandaFormData>(field: K, value: DemandaFormData[K]) => void;
  updateFields: (fields: Partial<DemandaFormData>) => void;
  setErrors: (errors: Record<string, string>) => void;
  clearErrors: () => void;
  goNext: () => void;
  goBack: () => void;
  goToStep: (step: number) => void;
  isFirstStep: boolean;
  isLastStep: boolean;
}

export function useFormState(): UseFormStateResult {
  const [data, setData] = useState<DemandaFormData>({});
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrorsState] = useState<Record<string, string>>({});

  const updateField = useCallback(
    <K extends keyof DemandaFormData>(field: K, value: DemandaFormData[K]) => {
      setData((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const updateFields = useCallback((fields: Partial<DemandaFormData>) => {
    setData((prev) => ({ ...prev, ...fields }));
  }, []);

  const setErrors = useCallback((next: Record<string, string>) => {
    setErrorsState(next);
  }, []);

  const clearErrors = useCallback(() => setErrorsState({}), []);

  // El paso 9 (servicios autónomos) solo existe en el flujo si esAutonomo = true.
  const skipAutonomosStep = data.esAutonomo !== true;

  const goNext = useCallback(() => {
    setCurrentStep((step) => {
      let next = step + 1;
      if (next === AUTONOMOS_STEP && skipAutonomosStep) next += 1;
      return Math.min(next, TOTAL_STEPS);
    });
  }, [skipAutonomosStep]);

  const goBack = useCallback(() => {
    setCurrentStep((step) => {
      let prev = step - 1;
      if (prev === AUTONOMOS_STEP && skipAutonomosStep) prev -= 1;
      return Math.max(prev, 1);
    });
  }, [skipAutonomosStep]);

  const goToStep = useCallback((step: number) => {
    setCurrentStep(Math.min(Math.max(step, 1), TOTAL_STEPS));
  }, []);

  const isFirstStep = currentStep === 1;
  const isLastStep = currentStep === TOTAL_STEPS;

  return useMemo(
    () => ({
      data,
      currentStep,
      totalSteps: TOTAL_STEPS,
      errors,
      updateField,
      updateFields,
      setErrors,
      clearErrors,
      goNext,
      goBack,
      goToStep,
      isFirstStep,
      isLastStep,
    }),
    [
      data,
      currentStep,
      errors,
      updateField,
      updateFields,
      setErrors,
      clearErrors,
      goNext,
      goBack,
      goToStep,
      isFirstStep,
      isLastStep,
    ]
  );
}
