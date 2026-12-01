"use client"

import { useId, type Ref } from "react"

import { MAX_COMPANY_LENGTH } from "@/lib/company"

type CompanyFieldProps = {
  value: string
  onChange: (value: string) => void
  /** A message to show under the field, or null. */
  error: string | null
  disabled?: boolean
  inputRef?: Ref<HTMLInputElement>
}

/** The "who is this for?" text field, with a helper line and an inline error. */
export function CompanyField({
  value,
  onChange,
  error,
  disabled,
  inputRef,
}: CompanyFieldProps) {
  const id = useId()
  const helpId = `${id}-help`
  const errorId = `${id}-error`

  return (
    <div>
      <label htmlFor={id} className="label">
        Name of the company or person
      </label>
      <input
        id={id}
        ref={inputRef}
        name="company"
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={MAX_COMPANY_LENGTH}
        autoComplete="off"
        placeholder="For example, Acme Corp"
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${errorId} ${helpId}` : helpId}
        className="field text-base disabled:opacity-60"
      />
      <p id={helpId} className="help">
        Only your proof file can reveal this name later.
      </p>
      {error && (
        <p id={errorId} role="alert" className="error-text">
          {error}
        </p>
      )}
    </div>
  )
}