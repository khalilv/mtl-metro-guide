import { useTranslation } from 'react-i18next'
import type { RouteResult, Line } from '../utils/types'
import TrainDiagram from './TrainDiagram'

const LINE_COLOR: Record<Line, string> = {
  green:  '#008C4F',
  orange: '#E6531D',
  blue:   '#003DA5',
  yellow: '#F5D800',
}

const LINE_BG: Record<Line, string> = {
  green:  '#F0FAF4',
  orange: '#FEF4EE',
  blue:   '#EEF3FC',
  yellow: '#FEFCE8',
}

interface Props {
  result: RouteResult
  destination: string
}

export default function RouteResultView({ result, destination }: Props) {
  const { t } = useTranslation()

  return (
    <div className="space-y-3 pb-8">
      <p className="text-xs text-gray-400">{t('boardHint')}</p>
      {result.steps.map((step, i) => {
        const exitLabel = step.transferAt ?? destination
        return (
          <div
            key={i}
            className="rounded-2xl border p-4"
            style={{ borderColor: LINE_COLOR[step.line] + '60', backgroundColor: LINE_BG[step.line] }}
          >
            {/* Line badge + direction */}
            <div className="mb-3 flex items-center gap-2">
              <span
                className="rounded-full px-3 py-0.5 text-xs font-bold uppercase tracking-wide text-white"
                style={{ backgroundColor: LINE_COLOR[step.line] }}
              >
                {t(`line_${step.line}`)}
              </span>
              <span className="text-sm text-gray-600">
                {t('toward')} <span className="font-semibold text-gray-800">{step.terminal}</span>
              </span>
            </div>

            {/* Board → exit */}
            <div className="mb-3 flex items-center gap-2 text-sm">
              <span className="font-semibold text-gray-900">{step.boardAt}</span>
              <span className="text-gray-400">→</span>
              <span className="font-semibold text-gray-900">{exitLabel}</span>
            </div>

            {/* Train diagram */}
            {step.exitCars.length > 0 ? (
              <TrainDiagram exitCars={step.exitCars} elevatorCars={step.elevatorCars} line={step.line} />
            ) : (
              <p className="text-sm text-gray-400">{t('anycar')}</p>
            )}

            {/* Transfer callout */}
            {step.transferAt && (
              <div
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                style={{ backgroundColor: LINE_COLOR[step.line] + '25', color: LINE_COLOR[step.line] }}
              >
                ↔ {t('transferAt', { station: step.transferAt })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
