import { t } from '../../i18n'
type PillSelectProps<Value extends string> = {
  label: string
  value: Value
  options: Record<Value, string>
  onChange: (value: Value) => void
}

export const PillSelect = <Value extends string>({
  label,
  value,
  options,
  onChange,
}: PillSelectProps<Value>) => (
  <label className="flex items-center gap-2 rounded-full bg-surface pr-3 pl-4 transition focus-within:ring-2 focus-within:ring-accent/40">
    <span className="text-subhead whitespace-nowrap text-muted">{label}</span>
    <select
      value={value}
      onChange={(event) => onChange(event.target.value as Value)}
      className="min-h-control-md bg-transparent text-body font-medium text-label outline-none"
    >
      {(Object.entries(options) as [Value, string][]).map(([option, optionLabel]) => (
        <option key={option} value={option}>
          {t(optionLabel)}
        </option>
      ))}
    </select>
  </label>
)
