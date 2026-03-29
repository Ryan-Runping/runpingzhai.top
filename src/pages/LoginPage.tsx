/**
 * 登录/注册页面 - 邮箱验证码登录
 * 美观的全屏页面，支持中英文
 */
import { useState, useRef, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Mail, ArrowLeft, Loader2, Gamepad2, ShieldCheck } from 'lucide-react'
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
      // 聚焦第一个验证码输入框
      setTimeout(() => codeInputsRef.current[0]?.focus(), 100)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('login.error.sendFailed'))
    } finally {
      setLoading(false)
    }
  }

  // 验证码输入处理
  const handleCodeInput = (index: number, value: string) => {
    if (value.length > 1) value = value.slice(-1)
    if (value && !/^\d$/.test(value)) return

    const newCode = [...code]
    newCode[index] = value
    setCode(newCode)
    setError('')

    // 自动跳到下一格
    if (value && index < 5) {
      codeInputsRef.current[index + 1]?.focus()
    }

    // 全部填完自动提交
    if (value && index === 5) {
      const fullCode = newCode.join('')
      if (fullCode.length === 6) {
        handleVerifyCode(fullCode)
      }
    }
  }

  // 处理退格键
  const handleCodeKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      codeInputsRef.current[index - 1]?.focus()
    }
  }

  // 验证码粘贴
  const handleCodePaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pasted.length === 6) {
      const newCode = pasted.split('')
      setCode(newCode)
      handleVerifyCode(pasted)
    }
  }

  // 验证验证码
  const handleVerifyCode = async (fullCode?: string) => {
    if (loading) return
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

  // 重新发送
  const handleResend = () => {
    if (countdown > 0) return
    setCode(['', '', '', '', '', ''])
    handleSendCode()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 flex items-center justify-center p-4">
      {/* 背景装饰 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* 返回首页 */}
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-blue-300/70 hover:text-blue-200 transition-colors mb-8 text-sm"
        >
          <ArrowLeft size={16} />
          {t('login.backHome')}
        </Link>

        {/* 卡片 */}
        <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/30">
              <Gamepad2 className="text-white" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-white mb-1">
              {step === 'email' ? t('login.title') : t('login.verifyTitle')}
            </h2>
            <p className="text-blue-200/60 text-sm">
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
            /* ========== 邮箱输入步骤 ========== */
            <div>
              <label className="block text-sm font-medium text-blue-200/80 mb-2">
                {t('login.emailLabel')}
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-300/40" size={18} />
                <input
                  type="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setError('') }}
                  onKeyDown={e => e.key === 'Enter' && handleSendCode()}
                  placeholder={t('login.emailPlaceholder')}
                  className="w-full pl-11 pr-4 py-3.5 bg-white/[0.05] border border-white/10 rounded-xl text-white placeholder-blue-200/30 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/30 transition-all"
                  autoFocus
                />
              </div>

              <button
                onClick={handleSendCode}
                disabled={loading}
                className="w-full mt-6 py-3.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25"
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

              <div className="mt-6 flex items-center gap-2 justify-center text-blue-200/40 text-xs">
                <ShieldCheck size={14} />
                {t('login.privacy')}
              </div>
            </div>
          ) : (
            /* ========== 验证码输入步骤 ========== */
            <div>
              <label className="block text-sm font-medium text-blue-200/80 mb-4 text-center">
                {t('login.codeLabel')}
              </label>

              {/* 6 位验证码输入框 */}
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
                    className="w-12 h-14 text-center text-xl font-bold bg-white/[0.05] border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/30 transition-all"
                  />
                ))}
              </div>

              <button
                onClick={() => handleVerifyCode()}
                disabled={loading || code.join('').length !== 6}
                className="w-full py-3.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25"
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

              {/* 重新发送 & 换邮箱 */}
              <div className="mt-6 flex items-center justify-between text-sm">
                <button
                  onClick={() => { setStep('email'); setCode(['', '', '', '', '', '']); setError('') }}
                  className="text-blue-300/60 hover:text-blue-200 transition-colors"
                >
                  {t('login.changeEmail')}
                </button>
                <button
                  onClick={handleResend}
                  disabled={countdown > 0}
                  className="text-blue-300/60 hover:text-blue-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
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
