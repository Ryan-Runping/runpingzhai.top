import { useState, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLanguage } from '../i18n/LanguageContext'
import { parseExportZip } from '../utils/parseHealthData'
import type { HealthData } from '../types'

export default function UploadPage() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [dragOver, setDragOver] = useState(false)
  const [parsing, setParsing] = useState(false)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const processFile = useCallback(async (file: File) => {
    if (!file.name.endsWith('.zip')) {
      setError(t('upload.error.invalid'))
      return
    }
    setParsing(true)
    setError(null)
    setProgress(t('upload.processing'))

    try {
      const data: HealthData = await parseExportZip(file, (p) => {
        setProgress(t('upload.parsing').replace('{type}', p.stage).replace('{current}', String(p.current)).replace('{total}', String(p.total)))
      })

      if (data.heartRate.length === 0 && data.hrv.length === 0 && data.sleep.length === 0 && data.steps.length === 0 && data.activity.length === 0 && data.bloodOxygen.length === 0 && data.vo2Max.length === 0) {
        setError(t('upload.error.empty'))
        setParsing(false)
        return
      }

      try {
        sessionStorage.setItem('healthData', JSON.stringify(data))
      } catch (e) {
        // sessionStorage 可能因 QuotaExceededError 失败
        setError('数据量过大，无法缓存到浏览器。请尝试导出更短时间范围的数据。')
        setParsing(false)
        return
      }
      setParsing(false)
      navigate('/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : t('upload.error'))
      setParsing(false)
    }
  }, [navigate, t])

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) processFile(file)
  }, [processFile])

  const onFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) processFile(file)
  }, [processFile])

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex flex-col items-center justify-center px-4 py-12">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-red-500/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-violet-500/5 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 w-full max-w-lg text-center">
        <div className="mx-auto mb-6 w-20 h-20 rounded-2xl bg-gradient-to-br from-red-500/20 to-pink-500/20 border border-red-500/20 flex items-center justify-center">
          <span className="text-4xl">&#x2764;&#xFE0F;</span>
        </div>

        <h1 className="text-2xl md:text-3xl font-bold mb-2 tracking-tight">
          {t('app.subtitle')}
        </h1>
        <p className="text-gray-400 text-sm md:text-base mb-10 max-w-md mx-auto leading-relaxed">
          {t('app.subtitle.desc')}
        </p>

        {!parsing && !error && (
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-12 transition-all duration-300 ${dragOver ? 'border-red-400 bg-red-500/5 scale-[1.02]' : 'border-border hover:border-red-400/50 hover:bg-surface-card/50'}`}
          >
            <div className="flex flex-col items-center gap-4">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-colors ${dragOver ? 'bg-red-500/10' : 'bg-surface-card'}`}>
                <svg className={`w-7 h-7 transition-colors ${dragOver ? 'text-red-400' : 'text-gray-400'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-200 mb-1">{t('upload.drag')}</p>
                <p className="text-xs text-gray-500">{t('upload.or')} <span className="text-red-400">{t('upload.browse')}</span></p>
              </div>
              <p className="text-xs text-gray-600 mt-2">{t('upload.formats')}</p>
            </div>
            <input ref={inputRef} type="file" accept=".zip" onChange={onFileChange} className="hidden" />
          </div>
        )}

        {parsing && (
          <div className="rounded-2xl border border-border bg-surface-card p-12">
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />
              <p className="text-sm text-gray-300">{progress}</p>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-8">
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center text-red-400">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-red-300 mb-1">{t('upload.error')}</p>
                <p className="text-xs text-gray-400">{error}</p>
              </div>
              <button onClick={() => { setError(null); setParsing(false) }} className="px-4 py-2 rounded-lg bg-red-500/10 text-red-300 text-sm font-medium hover:bg-red-500/20 transition-colors">
                {t('upload.retry')}
              </button>
            </div>
          </div>
        )}

        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-600">
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
          {t('upload.privacy')}
        </div>
      </div>

      {/* 使用说明 */}
      <div className="relative z-10 w-full max-w-2xl mt-16 mb-12">
        <h2 className="text-lg font-semibold text-gray-200 mb-6 text-center">{t('guide.title')}</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Step 1 */}
          <div className="group rounded-xl border border-border bg-surface-card/50 p-5 hover:border-red-500/30 transition-colors">
            <div className="flex items-start gap-3.5">
              <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-red-500/10 text-red-400 flex items-center justify-center text-sm font-bold">1</div>
              <div>
                <p className="text-sm font-medium text-gray-200 mb-1">{t('guide.step1.title')}</p>
                <p className="text-xs text-gray-500 leading-relaxed">{t('guide.step1.desc')}</p>
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="group rounded-xl border border-border bg-surface-card/50 p-5 hover:border-red-500/30 transition-colors">
            <div className="flex items-start gap-3.5">
              <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-orange-500/10 text-orange-400 flex items-center justify-center text-sm font-bold">2</div>
              <div>
                <p className="text-sm font-medium text-gray-200 mb-1">{t('guide.step2.title')}</p>
                <p className="text-xs text-gray-500 leading-relaxed">{t('guide.step2.desc')}</p>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="group rounded-xl border border-border bg-surface-card/50 p-5 hover:border-red-500/30 transition-colors">
            <div className="flex items-start gap-3.5">
              <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center text-sm font-bold">3</div>
              <div>
                <p className="text-sm font-medium text-gray-200 mb-1">{t('guide.step3.title')}</p>
                <p className="text-xs text-gray-500 leading-relaxed">{t('guide.step3.desc')}</p>
              </div>
            </div>
          </div>

          {/* Step 4 */}
          <div className="group rounded-xl border border-border bg-surface-card/50 p-5 hover:border-red-500/30 transition-colors">
            <div className="flex items-start gap-3.5">
              <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-green-500/10 text-green-400 flex items-center justify-center text-sm font-bold">4</div>
              <div>
                <p className="text-sm font-medium text-gray-200 mb-1">{t('guide.step4.title')}</p>
                <p className="text-xs text-gray-500 leading-relaxed">{t('guide.step4.desc')}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tips */}
        <div className="mt-5 space-y-2.5">
          <div className="rounded-lg bg-surface-card/40 border border-border px-4 py-3">
            <p className="text-xs text-gray-400 leading-relaxed">{t('guide.tip')}</p>
          </div>
          <div className="rounded-lg bg-surface-card/40 border border-border px-4 py-3">
            <p className="text-xs text-gray-400 leading-relaxed">{t('guide.tip2')}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
