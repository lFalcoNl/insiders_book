import type { FieldValues, Path, UseFormReturn } from 'react-hook-form'

export const isFieldValid = <T extends FieldValues>(form: UseFormReturn<T>, name: Path<T>) => {
  const state = form.getFieldState(name, form.formState)
  return state.isTouched && state.isDirty && !state.invalid
}
