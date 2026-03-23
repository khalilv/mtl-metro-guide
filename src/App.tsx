import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import i18n from './i18n'
import { findRoute } from './utils/router'
import type { RouteResult } from './utils/types'
import StationPicker from './components/StationPicker'
import RouteResultView from './components/RouteResult'
import FeedbackModal from './components/FeedbackModal'
import { useFavorites } from './hooks/useFavorites'

type View = 'home' | 'result' | 'favorites' | 'feedback'

function toggleLang() {
  const next = i18n.language === 'fr' ? 'en' : 'fr'
  i18n.changeLanguage(next)
  localStorage.setItem('lang', next)
}

// Shared panel chrome — full-screen white overlay that slides up
function Panel({
  onClose,
  header,
  children,
}: {
  onClose: () => void
  header: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="panel-enter fixed inset-0 z-50 flex flex-col bg-white">
      {/* Header */}
      <div className="flex shrink-0 items-center gap-3 border-b border-gray-100 px-4 py-4">
        <button
          onClick={onClose}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm text-gray-500 hover:bg-gray-200"
          aria-label="Close"
        >
          ✕
        </button>
        {header}
      </div>
      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-4 py-5">
        {children}
      </div>
    </div>
  )
}

export default function App() {
  const { t } = useTranslation()
  const [view, setView] = useState<View>('home')
  const [origin, setOrigin] = useState('')
  const [destination, setDestination] = useState('')
  const [result, setResult] = useState<RouteResult | null>(null)
  const [noRoute, setNoRoute] = useState(false)
  const { favorites, isFavorite, toggleFavorite } = useFavorites()

  function runRoute(o: string, d: string) {
    const r = findRoute(o, d)
    if (r) {
      setResult(r)
      setNoRoute(false)
      setView('result')
    } else {
      setResult(null)
      setNoRoute(true)
    }
  }

  function handleFindRoute() {
    if (!origin || !destination) return
    runRoute(origin, destination)
  }

  function loadFavorite(o: string, d: string) {
    setOrigin(o)
    setDestination(d)
    runRoute(o, d)
  }

  function swap() {
    const tmp = origin
    setOrigin(destination)
    setDestination(tmp)
    setResult(null)
    setNoRoute(false)
  }

  const canSearch = origin && destination && origin !== destination
  const transferCount = result ? result.steps.length - 1 : 0

  return (
    <div className="relative min-h-screen overflow-hidden bg-white">
      {/* ── Home screen ── */}
      <div className="relative z-10 flex min-h-screen flex-col">

        {/* Top bar */}
        <div className="flex items-center justify-end gap-2 px-5 pt-6">
          <button
            onClick={() => setView('feedback')}
            className="rounded-full px-3 py-1.5 text-sm text-gray-400 hover:bg-white/70 hover:text-gray-600 transition-colors"
          >
            {t('feedback')}
          </button>
          <button
            onClick={toggleLang}
            className="rounded-full border border-gray-200 bg-white/80 px-3 py-1.5 text-sm font-semibold text-gray-600 hover:bg-white transition-colors"
          >
            {i18n.language === 'fr' ? 'EN' : 'FR'}
          </button>
        </div>

        {/* Center — title + form */}
        <div className="flex flex-1 flex-col items-center justify-center px-5 pb-4">

          {/* Title block */}
          <div className="mb-8 text-center">
            <div className="mb-3 flex items-center justify-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#008C4F]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#E6531D]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#003DA5]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#F5D800]" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              {t('title')}
            </h1>
            <p className="mt-1 text-sm text-gray-400">{t('tagline')}</p>
          </div>

          {/* Form card */}
          <div className="w-full max-w-sm rounded-2xl bg-white/90 p-5 shadow-2xl ring-1 ring-black/[0.06]">
            <div>
              <label htmlFor="origin" className="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-gray-400">
                {t('origin')}
              </label>
              <StationPicker value={origin} onChange={setOrigin} id="origin" />
            </div>

            <div className="my-2 flex justify-center">
              <button
                onClick={swap}
                aria-label={t('swapStations')}
                className="rounded-full border border-gray-200 bg-white p-2 text-gray-400 shadow-sm transition-colors hover:border-gray-300 hover:text-gray-600"
              >
                ⇅
              </button>
            </div>

            <div>
              <label htmlFor="destination" className="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-gray-400">
                {t('destination')}
              </label>
              <StationPicker value={destination} onChange={setDestination} id="destination" />
            </div>

            {noRoute && (
              <p className="mt-3 text-center text-xs text-red-500">{t('noRoute')}</p>
            )}

            <button
              onClick={handleFindRoute}
              disabled={!canSearch}
              className="mt-4 w-full rounded-xl bg-gray-900 py-3.5 text-sm font-semibold text-white transition-all active:scale-[0.98] disabled:opacity-30"
            >
              {t('findRoute')}
            </button>
          </div>
        </div>

        {/* Bottom — favorites shortcut */}
        <div className="flex justify-center pb-8">
          {favorites.length > 0 ? (
            <button
              onClick={() => setView('favorites')}
              className="flex items-center gap-1.5 rounded-full px-4 py-2 text-sm text-gray-400 transition-colors hover:bg-white/60 hover:text-gray-600"
            >
              <span className="text-yellow-400">★</span>
              {t('favorites')}
            </button>
          ) : (
            <div className="h-10" /> // spacer
          )}
        </div>
      </div>

      {/* ── Result panel ── */}
      {view === 'result' && result && (
        <Panel
          onClose={() => setView('home')}
          header={
            <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-gray-900">
                  {origin} → {destination}
                </p>
                <p className="text-xs text-gray-400">
                  {t('stops', { count: result.totalSteps })}
                  {transferCount > 0 && ` · ${t('withTransfer', { count: transferCount })}`}
                </p>
              </div>
              <button
                onClick={() => toggleFavorite(origin, destination)}
                aria-label={isFavorite(origin, destination) ? t('removeFavorite') : t('addFavorite')}
                className="shrink-0 text-xl leading-none text-yellow-400 transition-transform active:scale-110"
              >
                {isFavorite(origin, destination) ? '★' : '☆'}
              </button>
            </div>
          }
        >
          <RouteResultView result={result} destination={destination} />
        </Panel>
      )}

      {/* ── Favorites panel ── */}
      {view === 'favorites' && (
        <Panel
          onClose={() => setView('home')}
          header={
            <h2 className="text-sm font-semibold text-gray-900">{t('favorites')}</h2>
          }
        >
          {favorites.length === 0 ? (
            <p className="py-12 text-center text-sm text-gray-400">{t('noFavorites')}</p>
          ) : (
            <div className="space-y-2">
              {favorites.map((f, i) => (
                <div key={i} className="flex items-center gap-2 rounded-2xl bg-gray-50 px-4 py-3.5">
                  <button
                    onClick={() => loadFavorite(f.origin, f.destination)}
                    className="flex flex-1 items-center gap-2 text-left"
                  >
                    <span className="text-yellow-400">★</span>
                    <span className="text-sm font-medium text-gray-900">{f.origin}</span>
                    <span className="text-gray-400">→</span>
                    <span className="text-sm font-medium text-gray-900">{f.destination}</span>
                  </button>
                  <button
                    onClick={() => toggleFavorite(f.origin, f.destination)}
                    className="shrink-0 rounded-full p-1.5 text-gray-300 hover:bg-gray-200 hover:text-red-400 transition-colors"
                    aria-label={t('removeFavorite')}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </Panel>
      )}

      {/* ── Feedback panel ── */}
      {view === 'feedback' && (
        <Panel
          onClose={() => setView('home')}
          header={
            <h2 className="text-sm font-semibold text-gray-900">{t('feedbackTitle')}</h2>
          }
        >
          <FeedbackModal onClose={() => setView('home')} />
        </Panel>
      )}
    </div>
  )
}
