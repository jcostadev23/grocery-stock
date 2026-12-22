import { Label, ProgressBar } from 'react-aria-components'
import type { ProductUnit } from '../types'

interface Props {
  label: string
  current: number
  target: number
  min: number
  unit: ProductUnit
}

export function StockProgressBar({ label, current, target, min, unit }: Props) {
  const safeTarget = Math.max(target, 1)
  const percentage = Math.min(Math.round((current / safeTarget) * 100), 100)
  const isCritical = current <= min
  const isLow = !isCritical && percentage <= 50
  const barColor = isCritical
    ? 'bg-rose-500'
    : isLow
      ? 'bg-amber-400'
      : 'bg-emerald-500'

  return (
    <ProgressBar value={percentage} aria-label={`Stock de ${label}`} className="flex w-full flex-col gap-2">
      {({ percentage: pct, valueText }) => (
        <>
          <div className="flex items-center justify-between gap-3 text-sm">
            <Label className="font-medium text-slate-600">{label}</Label>
            <span className={`font-semibold ${isCritical ? 'text-rose-600' : 'text-slate-600'}`}>
              {current} / {target} {unit}
              <span className="sr-only"> ({valueText})</span>
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div className={`h-full rounded-full transition-all duration-300 ${barColor}`} style={{ width: `${pct ?? 0}%` }} />
          </div>
        </>
      )}
    </ProgressBar>
  )
}
