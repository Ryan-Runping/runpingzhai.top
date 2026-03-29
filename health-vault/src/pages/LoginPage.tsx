/**
 * 登录/注册页面 - 邮箱验证码登录（HealthVault）
 * 红/粉色主题配合 HealthVault 品牌风格
 */
import { useState, useRef, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, ArrowLeft, Loader2, Heart, ShieldCheck } from 'lucide-react'
import { authApi } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { useLanguage } from '../i18n/LanguageContext'

type Step = 'email' | 'code'

export default function LoginPage() {
  const { login } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()

  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [countdown, setCountdown] = useState(0)

  const codeInputsRef = useRef<(HTMLInputElement | null)[]>([])

  // 倒计时
  useEffect(() => {
    if (countdown <= 0) return
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [countdown])

  // 发送验证码
  const handleSendCode = async () => {
    setError('')
    if (!email.trim()) {
      setError(t('login.error.emailRequired'))
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setError(t('login.error.emailInvalid'))
      return
    }

    setLoading(true)
    try {
      await authApi.sendCode(email.trim())
      setStep('code')
      setCountdown(60)
      setTimeout(() => codeInputsRef.current[0]?.focus(), 100)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('login.error.sendFailed'))
    } finally {
      setLoading(false)
    }
  }

  // 验证码输入
  const handleCodeInput = (index: number, value: string) => {
    if (value.length > 1) value = value.slice(-1)
    if (value && !/^\d$/.test(value)) return

    const newCode = [...code]
    newCode[index] = value
    setCode(newCode)
    setError('')

    if (value && index < 5) {
      codeInputsRef.current[index + 1]?.focus()
    }

    if (value && index === 5) {
      const fullCode = newCode.join('')
      if (fullCode.length === 6) {
        handleVerifyCode(fullCode)
      }
    }
  }

  const handleCodeKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      codeInputsRef.current[index - 1]?.focus()
    }
  }

  const handleCodePaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pasted.length === 6) {
      const newCode = pasted.split('')
      setCode(newCode)
      handleVerifyCode(pasted)
    }
  }

  // 验证
  const handleVerifyCode = async (fullCode?: string) => {
    const codeStr = fullCode || code.join('')
    if (codeStr.length !== 6) {
      setError(t('login.error.codeIncomplete'))
      return
    }

    setLoading(true)
    try {
      const res = await authApi.verifyCode(email.trim(), codeStr)
      login(res.token, res.user)
      navigate('/', { replace: true })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('login.error.verifyFailed'))
      setCode(['', '', '', '', '', ''])
      codeInputsRef.current[0]?.focus()
    } finally {
      setLoading(false)
    }
  }

  const handleResend = () => {
    if (countdown > 0) return
    setCode(['', '', '', '', '', ''])
    handleSendCode()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-rose-950/30 to-slate-950 flex items-center justify-center p-4">
      {/* 背景装饰 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-red-500/8 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-pink-500/8 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* 返回首页 */}
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-red-300/60 hover:text-red-200 transition-colors mb-8 text-sm"
        >
          <ArrowLeft size={16} />
          {t('login.backHome')}
        </Link>

        {/* 卡片 */}
        <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-red-500/30">
              <Heart className="text-white" size={32} fill="currentColor" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-1">
              {step === 'email' ? t('login.title') : t('login.verifyTitle')}
            </h2>
            <p className="text-red-200/50 text-sm">
              {step === 'email' ? t('login.subtitle') : t('login.verifySubtitle').replace('{email}', email)}
            </p>
          </div>

          {/* 错误提示 */}
          {error && (
            <div className="mb-6 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-300 text-sm text-center">
              {error}
            </div>
          )}

          {step === 'email' ? (
            <div>
              <label className="block text-sm font-medium text-red-200/70 mb-2">
                {t('login.emailLabel')}
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-red-300/30" size={18} />
                <input
                  type="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setError('') }}
                  onKeyDown={e => e.key === 'Enter' && handleSendCode()}
                  placeholder={t('login.emailPlaceholder')}
                  className="w-full pl-11 pr-4 py-3.5 bg-white/[0.05] border border-white/10 rounded-xl text-white placeholder-red-200/25 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500/30 transition-all"
                  autoFocus
                />
              </div>

              <button
                onClick={handleSendCode}
                disabled={loading}
                className="w-full mt-6 py-3.5 bg-gradient-to-r from-red-500 to-pink-600 text-white font-medium rounded-xl hover:from-red-600 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-red-500/25"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    {t('login.sending')}
                  </>
                ) : (
                  t('login.sendCode')
                )}
              </button>

              <div className="mt-6 flex items-center gap-2 justify-center text-red-200/35 text-xs">
                <ShieldCheck size={14} />
                {t('login.privacy')}
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-red-200/70 mb-4 text-center">
                {t('login.codeLabel')}
              </label>

              <div className="flex gap-2.5 justify-center mb-6" onPaste={handleCodePaste}>
                {code.map((digit, i) => (
                  <input
                    key={i}
                    ref={el => { codeInputsRef.current[i] = el }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleCodeInput(i, e.target.value)}
                    onKeyDown={e => handleCodeKeyDown(i, e)}
                    className="w-12 h-14 text-center text-xl font-bold bg-white/[0.05] border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500/30 transition-all"
                  />
                ))}
              </div>

              <button
                onClick={() => handleVerifyCode()}
                disabled={loading || code.join('').length !== 6}
                className="w-full py-3.5 bg-gradient-to-r from-red-500 to-pink-600 text-white font-medium rounded-xl hover:from-red-600 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-red-500/25"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    {t('login.verifying')}
                  </>
                ) : (
                  t('login.verify')
                )}
              </button>

              <div className="mt-6 flex items-center justify-between text-sm">
                <button
                  onClick={() => { setStep('email'); setCode(['', '', '', '', '', '']); setError('') }}
                  className="text-red-300/50 hover:text-red-200 transition-colors"
                >
                  {t('login.changeEmail')}
                </button>
                <button
                  onClick={handleResend}
                  disabled={countdown > 0}
                  className="text-red-300/50 hover:text-red-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {countdown > 0
                    ? t('login.resendCountdown').replace('{sec}', String(countdown))
                    : t('login.resend')
                  }
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
