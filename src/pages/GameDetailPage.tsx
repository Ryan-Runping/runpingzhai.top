import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { AlertCircle, Inbox } from 'lucide-react'
import { gameTemplates } from '../data/gameTemplates'
import { getQuestionBanksByGameType } from '../data/questionBanks'
import { useState, useCallback } from 'react'
import { isCustomBank, deleteCustomBank } from '../utils/customBankStorage'
import type { Subject, GradeLevel } from '../types'
import { useLanguage } from '../i18n/LanguageContext'
import GameIcon from '../components/GameIcon'

export default function GameDetailPage() {
  const { gameId } = useParams()
  const navigate = useNavigate()
  const { t, d } = useLanguage()
  const game = gameTemplates.find(g => g.id === gameId)

  const [subjectFilter, setSubjectFilter] = useState<string>('全部')
  const [gradeFilter, setGradeFilter] = useState<string>('全部')
  const [refreshKey, setRefreshKey] = useState(0)

  const forceRefresh = useCallback(() => setRefreshKey(k => k + 1), [])

  if (!game) {
    return (
      <div className="text-center py-20">
        <AlertCircle className="mx-auto mb-4 text-gray-300" size={56} />
        <p className="text-lg text-gray-600 mb-4">{t('detail.notfound.text')}</p>
        <Link to="/" className="text-blue-600 hover:underline">{t('detail.notfound.link')}</Link>
      </div>
    )
  }

  const gameName = t(`game.${game.id}.name`)
  const gameDesc = t(`game.${game.id}.desc`)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const allBanks = getQuestionBanksByGameType(game.id)
  void refreshKey

  const banks = allBanks.filter(b => {
    if (subjectFilter !== '全部' && b.subject !== subjectFilter) return false
    if (gradeFilter !== '全部' && b.gradeLevel !== gradeFilter) return false
    return true
  })

  const allSubjects: (Subject | '全部')[] = ['全部', ...Array.from(new Set(allBanks.map(b => b.subject))) as Subject[]]
  const allGrades: (GradeLevel | '全部')[] = ['全部', ...Array.from(new Set(allBanks.map(b => b.gradeLevel))) as GradeLevel[]]

  const handleDeleteBank = (bankId: string, bankTitle: string) => {
    if (window.confirm(t('detail.bank.confirmDelete').replace('{name}', bankTitle))) {
      deleteCustomBank(bankId)
      forceRefresh()
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* 面包屑 */}
      <nav className="mb-6 text-sm">
        <Link to="/" className="text-gray-400 hover:text-blue-600 transition-colors">{t('detail.breadcrumb.home')}</Link>
        <span className="mx-2 text-gray-300">/</span>
        <span className="text-gray-700 font-medium">{gameName}</span>
      </nav>

      {/* 游戏信息 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-2xl bg-gradient-to-br ${game.bgGradient} p-8 text-white mb-8 relative overflow-hidden`}
      >
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full" />
        <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-white/10 rounded-full" />
        <div className="relative z-10 flex items-start gap-6">
          <span className="text-white drop-shadow-lg"><GameIcon gameId={game.id} size={64} strokeWidth={1.5} /></span>
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2">{gameName}</h1>
            <p className="text-white/80 text-lg mb-4">{gameDesc}</p>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="bg-white/20 px-3 py-1 rounded-full text-sm">{d(game.category)}</span>
              {game.subjects.map(s => (
                <span key={s} className="bg-white/20 px-3 py-1 rounded-full text-sm">{d(s)}</span>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* 题库筛选 + 创建自定义题库按钮 */}
      <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-sm font-medium text-gray-500">{t('detail.filter.subject')}</span>
          {allSubjects.map(s => (
            <button
              key={s}
              onClick={() => setSubjectFilter(s)}
              className={`px-3 py-1 rounded-lg text-sm transition-all ${
                subjectFilter === s ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {d(s)}
            </button>
          ))}
          <span className="text-gray-300 mx-1">|</span>
          <span className="text-sm font-medium text-gray-500">{t('detail.filter.grade')}</span>
          {allGrades.map(g => (
            <button
              key={g}
              onClick={() => setGradeFilter(g)}
              className={`px-3 py-1 rounded-lg text-sm transition-all ${
                gradeFilter === g ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {d(g)}
            </button>
          ))}
        </div>
        <button
          onClick={() => navigate(`/game/${gameId}/custom`)}
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all text-sm font-medium shadow-sm hover:shadow-md"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          {t('detail.create.custom')}
        </button>
      </div>

      {/* 题库列表 */}
      <h2 className="text-xl font-bold text-gray-900 mb-4">{t('detail.bank.title')}</h2>
      {banks.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {banks.map((bank, i) => {
            const custom = isCustomBank(bank.id)
            const bankTitle = custom ? bank.title : (t(`bank.${bank.id}.title`) !== `bank.${bank.id}.title` ? t(`bank.${bank.id}.title`) : bank.title)
            const bankDesc = custom ? bank.description : (t(`bank.${bank.id}.desc`) !== `bank.${bank.id}.desc` ? t(`bank.${bank.id}.desc`) : bank.description)
            return (
              <motion.div
                key={bank.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`bg-white rounded-xl p-5 border hover:shadow-md transition-all cursor-pointer group relative ${
                  custom ? 'border-purple-200 ring-1 ring-purple-100' : 'border-gray-100 hover:border-blue-200'
                }`}
                onClick={() => navigate(`/play/${game.id}/${bank.id}`)}
              >
                {custom && (
                  <div className="absolute -top-2 -right-2 bg-purple-600 text-white text-xs px-2 py-0.5 rounded-full shadow-sm">
                    {t('detail.bank.custom')}
                  </div>
                )}
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                    {bankTitle}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-md">{d(bank.subject)}</span>
                    <span className="text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-md">{d(bank.gradeLevel)}</span>
                  </div>
                </div>
                <p className="text-sm text-gray-500 mb-3">{bankDesc}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">{t('detail.bank.count').replace('{count}', String(bank.questionCount))}</span>
                  <div className="flex items-center gap-2">
                    {custom && (
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                        <button
                          onClick={() => navigate(`/game/${gameId}/custom?edit=${bank.id}`)}
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title={t('detail.bank.edit')}
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteBank(bank.id, bankTitle)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                          title={t('detail.bank.delete')}
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    )}
                    <span className="text-sm font-medium text-blue-600 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                      {t('detail.bank.play')}
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </span>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-12 text-gray-400">
          <Inbox className="mx-auto mb-2 text-gray-300" size={40} />
          {t('detail.bank.empty')}
        </div>
      )}
    </div>
  )
}
