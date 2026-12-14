import { useId } from "react"

export default function Field({ label, error, className = "", ...input }) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-semibold">{label}</label>
      <input id={id} className="field" required aria-invalid={error ? "true" : undefined} aria-describedby={error ? `${id}-error` : undefined} {...input} />
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm font-medium text-signal">{error}</p>}
    </div>
  )
}
