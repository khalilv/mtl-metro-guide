import { useTranslation } from 'react-i18next'
import type { ExitCar, Line } from '../utils/types'

const LINE_COLOR: Record<Line, string> = {
  green: '#008C4F',
  orange: '#E6531D',
  blue: '#003DA5',
  yellow: '#F5D800',
}

interface Props {
  exitCars: ExitCar[]
  elevatorCars?: number[]
  line: Line
  totalCars?: number  // override if needed; defaults to line's actual car count
}

const CARS_PER_LINE: Record<Line, number> = {
  green: 9, orange: 9, yellow: 9, blue: 6,
}

export default function TrainDiagram({ exitCars, elevatorCars = [], line, totalCars }: Props) {
  totalCars ??= CARS_PER_LINE[line]
  const { t } = useTranslation()
  const color = LINE_COLOR[line]
  const optimal = new Map<number, string | undefined>()
  exitCars.forEach(ec => optimal.set(ec.car, ec.note))

  // Group cars by note (only entries that have a note)
  const noteGroups: { note: string; cars: number[] }[] = []
  exitCars.forEach(ec => {
    if (!ec.note) return
    const existing = noteGroups.find(g => g.note === ec.note)
    if (existing) existing.cars.push(ec.car)
    else noteGroups.push({ note: ec.note, cars: [ec.car] })
  })

  const hasNotes = noteGroups.length > 0

  // Cars displayed right-to-left so car 1 is on the right
  const cars = Array.from({ length: totalCars }, (_, i) => totalCars - i)

  return (
    <div className="mt-3 select-none">
      {/* Train body — car 9 on left, car 1 on right */}
      <div className="relative flex items-stretch gap-1">
        {/* Rear cab (high-numbered end) */}
        <div className="flex w-4 shrink-0 items-center justify-center rounded-l-full border-2" style={{ borderColor: color + '40', backgroundColor: color + '10' }} />

        {cars.map(car => {
          const isOptimal = optimal.has(car)
          const hasElevator = elevatorCars.includes(car)
          return (
            <div
              key={car}
              className="relative flex flex-1 flex-col items-center justify-center rounded border-2 py-2 transition-colors"
              style={
                isOptimal
                  ? { borderColor: color, backgroundColor: color, color: '#fff' }
                  : { borderColor: color + '40', backgroundColor: color + '10', color: color + '80' }
              }
            >
              <span className="text-xs font-bold leading-none">{car}</span>
              {hasElevator && (
                <span className="mt-0.5 text-[8px] leading-none" title="Elevator">♿</span>
              )}
            </div>
          )
        })}

        {/* Front cab (car 1 end) */}
        <div className="flex w-4 shrink-0 items-center justify-center rounded-r-full border-2" style={{ borderColor: color + '40', backgroundColor: color + '10' }} />
      </div>

      {/* Notes — only rendered when at least one exit car has a note */}
      {hasNotes && (
        <div className="mt-2 flex flex-col gap-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">{t('exitNotes')}</span>
          {noteGroups.map(({ note, cars: noteCars }) => (
            <div key={note} className="flex items-center gap-1.5">
              <div className="flex gap-1">
                {noteCars.sort((a, b) => a - b).map(c => (
                  <span
                    key={c}
                    className="inline-flex h-4 w-4 items-center justify-center rounded text-[9px] font-bold text-white"
                    style={{ backgroundColor: color }}
                  >
                    {c}
                  </span>
                ))}
              </div>
              <span className="text-xs text-gray-600">{note}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
