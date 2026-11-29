// src/hooks/useStepForm.ts
// Shared state and handlers for the multi-step register forms. Each page passes its starting
// values and a schema per step; the hook formats input, checks fields on blur, and checks
// the whole step when the user clicks Next.

import { useState, type ChangeEvent, type FocusEvent } from 'react';
import type { z } from 'zod';
import { formatRegisterInput } from '@/lib/validation/inputFormatters';
import { getFieldErrors } from '@/lib/validation/registerSchemas';

type FormField = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

type UseStepFormOptions<FormValues> = {
  // The form's starting values (only read on the first render, like useState)
  initialValues: FormValues;
  // Schema for each step that has check, e.g. { 1: individualStep1Schema }
  stepSchemas: Partial<Record<number, z.ZodType>>;
  // The step the page is showing now
  step: number;
};

export function useStepForm<FormValues extends Record<string, string | boolean>>({
  initialValues,
  stepSchemas,
  step,
}: UseStepFormOptions<FormValues>) {
  const [formData, setFormData] = useState(initialValues);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Runs on every keystroke or selection: store the value and clear that field's error
  const handleChange = (event: ChangeEvent<FormField>) => {
    const { name, value, type } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]:
        type === 'checkbox'
          ? (event.target as HTMLInputElement).checked
          : formatRegisterInput(name, value),
    }));
    setFieldErrors((previous) => {
      if (!previous[name]) {
        return previous;
      }
      const nextErrors = { ...previous };
      delete nextErrors[name];
      return nextErrors;
    });
  };

  // Runs when the user leaves a field: show or clear only that field's error
  const handleBlur = (event: FocusEvent<FormField>) => {
    const schema = stepSchemas[step];
    if (!schema) {
      return; // Steps without a schema (e.g. password and terms) are checked on submit
    }
    const { name } = event.target;
    const stepErrors = getFieldErrors(schema, formData);
    setFieldErrors((previous) => {
      const nextErrors = { ...previous };
      if (stepErrors[name]) {
        nextErrors[name] = stepErrors[name];
      } else {
        delete nextErrors[name];
      }
      return nextErrors;
    });
  };

  // Used by the Next buttons: show every error on the step and say whether it may continue
  const validateStep = (): boolean => {
    const schema = stepSchemas[step];
    const stepErrors = schema ? getFieldErrors(schema, formData) : {};
    setFieldErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  return {
    formData,
    setFormData,
    fieldErrors,
    setFieldErrors,
    handleChange,
    handleBlur,
    validateStep,
  };
}
