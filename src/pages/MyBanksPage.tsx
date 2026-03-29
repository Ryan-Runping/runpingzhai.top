/**
 * 我的云端题库页面
 * 展示用户创建的所有自定义题库，支持跳转编辑和删除
 */
import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Cloud, Plus, Trash2, Edit3, Loader2, BookOpen, Gamepad2 } from 'lucide-react'
import { banksApi, type BankListItem } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { useLanguage } from '../i18n/LanguageContext'

export default function MyBanksPage() {
  const { isLoggedIn } = useAuth()
  const { t, d } = useLanguage()
  const navigate = useNavigate()

  const [banks, setBanks] = useState<BankListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<number | null>(null)

  // 如果未登录，跳转到登录页
  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login', { replace: true })
    }
  }, [isLoggedIn, navigate])

  const fetchBanks = useCallback(async () => {
    try {
      const data = await banksApi.list()
      setBanks(data)
    } catch (err) {
      console.error('Failed to fetch banks:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (isLoggedIn) fetchBanks()
  }, [isLoggedIn, fetchBanks])

  const handleDelete = async (bank: BankListItem) => {
    const msg = t('mybanks.deleteConfirm').replace('{name}', bank.title)
    if (!window.confirm(msg)) return

    setDeleting(bank.id)
    try {
      await banksApi.delete(bank.id)
      setBanks(prev => prev.filter(b => b.id !== bank.id))
    } catch (err) {
      console.error('Delete failed:', err)
    } finally {
      setDeleting(null)
    }
  }

  // 游戏类型对应的颜色
  const gameColors: Record<string, string> = {
    quiz: 'from-blue-500 to-cyan-500',
    'true-false': 'from-emerald-500 to-teal-500',
    'fill-blank': 'from-amber-500 to-orange-500',
    anagram: 'from-pink-500 to-rose-500',
    hangman: 'from-purple-500 to-violet-500',
    'bomb-game': 'from-red-500 to-orange-500',
    'balloon-pop': 'from-sky-500 to-blue-500',
    'maze-chase': 'from-lime-500 to-green-500',
    'speed-match': 'from-yellow-500 to-amber-500',
    'sentence-order': 'from-indigo-500 to-blue-500',
    'group-sort': 'from-teal-500 to-cyan-500',
    'treasure-box': 'from-amber-500 to-yellow-500',
    'whack-a-mole': 'from-orange-500 to-red-500',
    'memory-cards': 'from-violet-500 to-purple-500',
    'word-search': 'from-cyan-500 to-blue-500',
    'spin-wheel': 'from-fuchsia-500 to-pink-500',
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="animate-spin text-blue-500" size={32} />
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* 标题区域 */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Cloud className="text-white" size={20} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('mybanks.title')}</h1>
            <p className="text-sm text-gray-500">{t('mybanks.subtitle')}</p>
          </div>
        </div>
      </div>

      {banks.length === 0 ? (
        /* 空状态 */
        <div className="text-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
          <BookOpen className="mx-auto text-gray-300 mb-4" size={48} />
          <p className="text-gray-500 font-medium mb-2">{t('mybanks.empty')}</p>
          <p className="text-gray-400 text-sm mb-6">{t('mybanks.emptyHint')}</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all shadow-lg shadow-blue-500/25"
          >
            <Plus size={18} />
            {t('mybanks.goCreate')}
          </Link>
        </div>
      ) : (
        /* 题库列表 */
        <div className="grid gap-4">
          {banks.map(bank => (
            <div
              key={bank.id}
              className="group bg-white border border-gray-200 rounded-xl p-5 hover:shadow-lg hover:border-blue-200 transition-all"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  {/* 游戏类型色块 */}
                  <div className={`w-12 h-12 bg-gradient-to-br ${gameColors[bank.gameType] || 'from-gray-400 to-gray-500'} rounded-xl flex items-center justify-center shadow-md flex-shrink-0`}>
                    <Gamepad2 className="text-white" size={22} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 truncate">{bank.title}</h3>
                    {bank.description && (
                      <p className="text-sm text-gray-500 mt-0.5 truncate">{bank.description}</p>
                    )}
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md font-medium">
                        {t(`game.${bank.gameType}.name`)}
                      </span>
                      <span>{d(bank.subject)}</span>
                      <span>{d(bank.gradeLevel)}</span>
                      <span>{t('mybanks.count').replace('{count}', String(bank.questionCount))}</span>
                      <span className="flex items-center gap-1 text-green-500">
                        <Cloud size={12} />
                        {t('mybanks.syncTip')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 操作按钮 */}
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Link
                    to={`/game/${bank.gameType}/custom`}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                    title={t('detail.bank.edit')}
                  >
                    <Edit3 size={16} />
                  </Link>
                  <button
                    onClick={() => handleDelete(bank)}
                    disabled={deleting === bank.id}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all disabled:opacity-50"
                    title={t('detail.bank.delete')}
                  >
                    {deleting === bank.id ? (
                      <Loader2 className="animate-spin" size={16} />
                    ) : (
                      <Trash2 size={16} />
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
