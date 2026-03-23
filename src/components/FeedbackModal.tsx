import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { getAllStationNames } from '../utils/router'

// Replace with your Web3Forms access key from https://web3forms.com
const WEB3FORMS_KEY = '6cde6ecd-9909-45b2-b7b9-2b7fc9a082d0'

const ALL_STATIONS = getAllStationNames().sort()

interface Props {
  onClose: () => void
}

/** Form content only — panel chrome (header, scroll wrapper) lives in App */
export default function FeedbackModal({ onClose }: Props) {
  const { t } = useTranslation()
  const [type, setType] = useState('Bug')
  const [station, setStation] = useState('')
  const [desc, setDesc] = useState('')
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!desc.trim()) return
    setStatus('loading')
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `[MTL Metro Guide] ${type}${station ? ` — ${station}` : ''}`,
          type,
          station: station || 'N/A',
          description: desc,
          email: email || 'not provided',
        }),
      })
      setStatus(res.ok ? 'success' : 'error')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="mb-3 text-5xl">✓</div>
        <p className="font-medium text-gray-700">{t('feedbackSuccess')}</p>
        <button
          onClick={onClose}
          className="mt-6 rounded-xl bg-gray-900 px-8 py-2.5 text-sm font-medium text-white"
        >
          {t('close')}
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Type */}
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-400">
          {t('feedbackType')}
        </label>
        <div className="flex gap-2">
          {(['Bug', 'Feature Request', 'Other'] as const).map(opt => (
            <button
              key={opt}
              type="button"
              onClick={() => setType(opt)}
              className={`flex-1 rounded-xl border py-2.5 text-sm font-medium transition-colors ${
                type === opt
                  ? 'border-gray-900 bg-gray-900 text-white'
                  : 'border-gray-200 text-gray-500 hover:border-gray-400'
              }`}
            >
              {t(opt === 'Bug' ? 'feedbackTypeBug' : opt === 'Feature Request' ? 'feedbackTypeFeature' : 'feedbackTypeOther')}
            </button>
          ))}
        </div>
      </div>

      {/* Station */}
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-400">
          {t('feedbackStation')}
        </label>
        <select
          value={station}
          onChange={e => setStation(e.target.value)}
          className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm focus:border-gray-400 focus:outline-none"
        >
          <option value="">—</option>
          {ALL_STATIONS.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* Description */}
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-400">
          {t('feedbackDesc')} *
        </label>
        <textarea
          value={desc}
          onChange={e => setDesc(e.target.value)}
          required
          rows={4}
          className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm focus:border-gray-400 focus:outline-none"
        />
      </div>

      {/* Email */}
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-400">
          {t('feedbackEmail')}
        </label>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm focus:border-gray-400 focus:outline-none"
        />
      </div>

      {status === 'error' && (
        <p className="text-sm text-red-500">{t('feedbackError')}</p>
      )}

      <button
        type="submit"
        disabled={!desc.trim() || status === 'loading'}
        className="w-full rounded-xl bg-gray-900 py-3.5 text-sm font-semibold text-white disabled:opacity-40"
      >
        {status === 'loading' ? '…' : t('feedbackSubmit')}
      </button>
    </form>
  )
}
