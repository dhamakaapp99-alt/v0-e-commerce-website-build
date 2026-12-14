import { Minus, Plus } from "lucide-react"

export default function Quantity({ value, onChange, max = 10, min = 1, label }) {
  const button = "grid size-11 place-items-center disabled:opacity-30 hover:bg-secondary"
  return (
    <div className="inline-flex items-center border border-[#b9b5ac]" role="group" aria-label={`Quantity of ${label}`}>
      <button type="button" className={button} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="One less">
        <Minus size={16} />
      </button>
      <span className="w-8 text-center font-semibold tabular-nums" aria-live="polite">
        {value}
      </span>
      <button type="button" className={button} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="One more">
        <Plus size={16} />
      </button>
    </div>
  )
}
