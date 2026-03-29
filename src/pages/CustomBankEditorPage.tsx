import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { AlertCircle, CheckCircle, FileText, PenLine, ClipboardList, Lightbulb, Save } from 'lucide-react'
import { gameTemplates } from '../data/gameTemplates'
import { useLanguage } from '../i18n/LanguageContext'
import GameIcon from '../components/GameIcon'
import {
  getCustomBankById,
  addCustomBank,
  updateCustomBank,
  generateCustomBankId,
} from '../utils/customBankStorage'
import type {
  QuestionBank,
  Subject,
  GradeLevel,
  GameType,
  Question,
  QuizQuestion,
  SpinWheelItem,
  WhackAMoleQuestion,
  MemoryCardPair,
  TreasureBoxQuestion,
  AnagramQuestion,
  SentenceOrderQuestion,
  GroupSortQuestion,
  TrueFalseQuestion,
  FillBlankQuestion,
  BalloonPopQuestion,
  MazeChaseQuestion,
  HangmanQuestion,
  WordSearchQuestion,
  SpeedMatchQuestion,
  BombGameQuestion,
} from '../types'

// ==================== 主页面 ====================

export default function CustomBankEditorPage() {
  const { t, d } = useLanguage()
  const { gameId } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const editBankId = searchParams.get('edit') // 编辑模式

  const game = gameTemplates.find(g => g.id === gameId)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [subject, setSubject] = useState<Subject>('英语')
  const [gradeLevel, setGradeLevel] = useState<GradeLevel>('小学')
  const [questions, setQuestions] = useState<Question[]>([])
  const [saving, setSaving] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  // 编辑模式：加载已有题库
  useEffect(() => {
    if (editBankId) {
      const bank = getCustomBankById(editBankId)
      if (bank) {
        setTitle(bank.title)
        setDescription(bank.description)
        setSubject(bank.subject)
        setGradeLevel(bank.gradeLevel)
        setQuestions(bank.questions)
      }
    }
  }, [editBankId])

  if (!game) {
    return (
      <div className="text-center py-20">
        <AlertCircle className="mx-auto mb-4 text-gray-300" size={56} />
        <p className="text-lg text-gray-600 mb-4">{t('editor.notfound')}</p>
        <Link to="/" className="text-blue-600 hover:underline">{t('editor.back')}</Link>
      </div>
    )
  }

  const gameType = game.id as GameType

  // 添加一道空题
  const addQuestion = () => {
    setQuestions(prev => [...prev, createEmptyQuestion(gameType)])
  }

  // 删除一道题
  const removeQuestion = (index: number) => {
    setQuestions(prev => prev.filter((_, i) => i !== index))
  }

  // 更新某道题
  const updateQuestion = (index: number, q: Question) => {
    setQuestions(prev => prev.map((item, i) => (i === index ? q : item)))
  }

  // 复制一道题
  const duplicateQuestion = (index: number) => {
    setQuestions(prev => {
      const copy = JSON.parse(JSON.stringify(prev[index]))
      return [...prev.slice(0, index + 1), copy, ...prev.slice(index + 1)]
    })
  }

  // 保存
  const handleSave = () => {
    if (!title.trim()) {
      alert(t('editor.alert.title'))
      return
    }
    if (questions.length === 0) {
      alert(t('editor.alert.questions'))
      return
    }

    setSaving(true)

    const bank: QuestionBank = {
      id: editBankId || generateCustomBankId(),
      title: title.trim(),
      subject,
      gradeLevel,
      gameType,
      description: description.trim() || t('editor.defaultDesc').replace('{title}', title.trim()),
      questionCount: questions.length,
      questions,
    }

    if (editBankId) {
      updateCustomBank(bank)
    } else {
      addCustomBank(bank)
    }

    setTimeout(() => {
      setSaving(false)
      setShowSuccess(true)
      setTimeout(() => {
        navigate(`/game/${gameId}`)
      }, 1200)
    }, 400)
  }

  const subjects: Subject[] = ['语文', '数学', '英语', '理科']
  const grades: GradeLevel[] = ['小学', '初中', '高中']

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* 保存成功提示 */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.9 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
          >
            <div className="bg-white rounded-2xl shadow-2xl p-8 text-center">
              <CheckCircle className="mx-auto mb-3 text-green-500" size={56} />
              <p className="text-xl font-bold text-gray-900">{t('editor.success')}</p>
              <p className="text-gray-500 mt-1">{t('editor.success.redirect')}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 面包屑 */}
      <nav className="mb-6 text-sm">
        <Link to="/" className="text-gray-400 hover:text-blue-600 transition-colors">{t('editor.breadcrumb.home')}</Link>
        <span className="mx-2 text-gray-300">/</span>
        <Link to={`/game/${gameId}`} className="text-gray-400 hover:text-blue-600 transition-colors">{t(`game.${game.id}.name`)}</Link>
        <span className="mx-2 text-gray-300">/</span>
        <span className="text-gray-700 font-medium">{editBankId ? t('editor.breadcrumb.edit') : t('editor.breadcrumb.create')}</span>
      </nav>

      {/* 标题区 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3 mb-2">
          <GameIcon gameId={game.id} size={36} className="text-gray-700" />
          <h1 className="text-2xl font-bold text-gray-900">
            {editBankId ? t('editor.title.edit') : t('editor.title.create')}
          </h1>
        </div>
        <p className="text-gray-500">{t('editor.subtitle').replace('{name}', t(`game.${game.id}.name`))}</p>
      </motion.div>

      {/* 基本信息 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="bg-white rounded-xl border border-gray-100 p-6 mb-6"
      >
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2"><ClipboardList size={18} className="text-gray-500" /> {t('editor.section.basic')}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('editor.label.name')}</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder={t('editor.placeholder.name')}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('editor.label.desc')}</label>
            <input
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder={t('editor.placeholder.desc')}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('editor.label.subject')}</label>
            <div className="flex flex-wrap gap-2">
              {subjects.map(s => (
                <button
                  key={s}
                  onClick={() => setSubject(s)}
                  className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                    subject === s
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {d(s)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('editor.label.grade')}</label>
            <div className="flex flex-wrap gap-2">
              {grades.map(g => (
                <button
                  key={g}
                  onClick={() => setGradeLevel(g)}
                  className={`px-3 py-1.5 rounded-lg text-sm transition-all ${
                    gradeLevel === g
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {d(g)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* 题目编辑区 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-xl border border-gray-100 p-6 mb-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <PenLine size={18} className="text-gray-500" /> {t('editor.section.questions')} <span className="text-sm font-normal text-gray-400">{t('editor.questions.count').replace('{count}', String(questions.length))}</span>
          </h2>
          <button
            onClick={addQuestion}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            {t('editor.btn.add')}
          </button>
        </div>

        {/* 游戏类型说明 */}
        <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 mb-4 text-sm text-blue-700 flex items-center gap-2">
          <Lightbulb size={16} className="shrink-0" />
          {t(`hint.${gameType}`)}
        </div>

        {questions.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <FileText className="mx-auto mb-3 text-gray-300" size={48} />
            <p>{t('editor.empty')}</p>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {questions.map((q, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="border border-gray-100 rounded-lg p-4 relative group"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-gray-500">{t('editor.question.num').replace('{n}', String(i + 1))}</span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => duplicateQuestion(i)}
                        className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        title={t('editor.question.copy')}
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => removeQuestion(i)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                        title={t('editor.question.delete')}
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <QuestionEditor
                    gameType={gameType}
                    question={q}
                    onChange={(updated) => updateQuestion(i, updated)}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {questions.length > 0 && (
          <button
            onClick={addQuestion}
            className="mt-4 w-full py-3 border-2 border-dashed border-gray-200 rounded-lg text-gray-400 hover:text-blue-600 hover:border-blue-300 transition-colors text-sm"
          >
            {t('editor.btn.addMore')}
          </button>
        )}
      </motion.div>

      {/* 底部操作栏 */}
      <div className="flex items-center justify-between bg-white rounded-xl border border-gray-100 p-4 sticky bottom-4 shadow-lg">
        <button
          onClick={() => navigate(`/game/${gameId}`)}
          className="px-5 py-2.5 text-gray-600 hover:text-gray-800 transition-colors font-medium"
        >
          {t('editor.btn.cancel')}
        </button>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-400">{t('editor.questions.total').replace('{count}', String(questions.length))}</span>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-all font-medium flex items-center gap-2"
          >
            {saving ? (
              <>
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                {t('editor.btn.saving')}
              </>
            ) : (
              <><Save size={16} /> {t('editor.btn.save')}</>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

// ==================== 题目编辑器（根据游戏类型渲染不同表单） ====================

function QuestionEditor({
  gameType,
  question,
  onChange,
}: {
  gameType: GameType
  question: Question
  onChange: (q: Question) => void
}) {
  switch (gameType) {
    case 'quiz':
      return <QuizEditor question={question as QuizQuestion} onChange={onChange} />
    case 'spin-wheel':
      return <SpinWheelEditor question={question as SpinWheelItem} onChange={onChange} />
    case 'whack-a-mole':
      return <WhackAMoleEditor question={question as WhackAMoleQuestion} onChange={onChange} />
    case 'memory-cards':
      return <MemoryCardEditor question={question as MemoryCardPair} onChange={onChange} />
    case 'treasure-box':
      return <TreasureBoxEditor question={question as TreasureBoxQuestion} onChange={onChange} />
    case 'anagram':
      return <AnagramEditor question={question as AnagramQuestion} onChange={onChange} />
    case 'sentence-order':
      return <SentenceOrderEditor question={question as SentenceOrderQuestion} onChange={onChange} />
    case 'group-sort':
      return <GroupSortEditor question={question as GroupSortQuestion} onChange={onChange} />
    case 'true-false':
      return <TrueFalseEditor question={question as TrueFalseQuestion} onChange={onChange} />
    case 'fill-blank':
      return <FillBlankEditor question={question as FillBlankQuestion} onChange={onChange} />
    case 'balloon-pop':
      return <BalloonPopEditor question={question as BalloonPopQuestion} onChange={onChange} />
    case 'maze-chase':
      return <MazeChaseEditor question={question as MazeChaseQuestion} onChange={onChange} />
    case 'hangman':
      return <HangmanEditor question={question as HangmanQuestion} onChange={onChange} />
    case 'word-search':
      return <WordSearchEditor question={question as WordSearchQuestion} onChange={onChange} />
    case 'speed-match':
      return <SpeedMatchEditor question={question as SpeedMatchQuestion} onChange={onChange} />
    case 'bomb-game':
      return <BombGameEditor question={question as BombGameQuestion} onChange={onChange} />
    default:
      return <UnsupportedEditor />
  }
}

// ==================== 各游戏类型的编辑器 ====================

const inputClass = "w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none text-sm"
const labelClass = "block text-xs font-medium text-gray-500 mb-1"

/** 知识竞答编辑器 */
function QuizEditor({ question, onChange }: { question: QuizQuestion; onChange: (q: Question) => void }) {
  const { t } = useLanguage()
  const q = question
  return (
    <div className="space-y-3">
      <div>
        <label className={labelClass}>{t('editor.quiz.question')}</label>
        <input
          type="text"
          value={q.question}
          onChange={e => onChange({ ...q, question: e.target.value })}
          placeholder={t('editor.quiz.questionPH')}
          className={inputClass}
        />
      </div>
      <div>
        <label className={labelClass}>{t('editor.quiz.options')}</label>
        <div className="grid grid-cols-2 gap-2">
          {(q.options || ['', '', '', '']).map((opt, i) => (
            <div key={i} className="relative">
              <input
                type="text"
                value={opt}
                onChange={e => {
                  const newOpts = [...(q.options || ['', '', '', ''])]
                  newOpts[i] = e.target.value
                  onChange({ ...q, options: newOpts })
                }}
                placeholder={t('editor.quiz.optionPH').replace('{letter}', String.fromCharCode(65 + i))}
                className={`${inputClass} ${q.correctIndex === i ? 'ring-2 ring-green-500 border-green-500 bg-green-50' : ''}`}
              />
              <button
                onClick={() => onChange({ ...q, correctIndex: i })}
                className={`absolute right-2 top-1/2 -translate-y-1/2 text-xs px-1.5 py-0.5 rounded transition-all ${
                  q.correctIndex === i
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-100 text-gray-400 hover:bg-green-100 hover:text-green-600'
                }`}
                title={t('editor.quiz.setCorrect')}
              >
                ✓
              </button>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-1">{t('editor.quiz.correctHint').replace('{letter}', String.fromCharCode(65 + (q.correctIndex ?? 0)))}</p>
      </div>
      <div>
        <label className={labelClass}>{t('editor.quiz.explanation')}</label>
        <input
          type="text"
          value={q.explanation || ''}
          onChange={e => onChange({ ...q, explanation: e.target.value })}
          placeholder={t('editor.quiz.explanationPH')}
          className={inputClass}
        />
      </div>
    </div>
  )
}

/** 幸运转盘编辑器 */
function SpinWheelEditor({ question, onChange }: { question: SpinWheelItem; onChange: (q: Question) => void }) {
  const { t } = useLanguage()
  const q = question
  return (
    <div className="space-y-3">
      <div>
        <label className={labelClass}>{t('editor.spin.label')}</label>
        <input
          type="text"
          value={q.label}
          onChange={e => onChange({ ...q, label: e.target.value })}
          placeholder={t('editor.spin.labelPH')}
          className={inputClass}
        />
      </div>
      <div>
        <label className={labelClass}>{t('editor.spin.question')}</label>
        <input
          type="text"
          value={q.question || ''}
          onChange={e => onChange({ ...q, question: e.target.value })}
          placeholder={t('editor.spin.questionPH')}
          className={inputClass}
        />
      </div>
      <div>
        <label className={labelClass}>{t('editor.spin.answer')}</label>
        <input
          type="text"
          value={q.answer || ''}
          onChange={e => onChange({ ...q, answer: e.target.value })}
          placeholder={t('editor.spin.answerPH')}
          className={inputClass}
        />
      </div>
    </div>
  )
}

/** 打地鼠编辑器 */
function WhackAMoleEditor({ question, onChange }: { question: WhackAMoleQuestion; onChange: (q: Question) => void }) {
  const { t } = useLanguage()
  const q = question
  return (
    <div className="space-y-3">
      <div>
        <label className={labelClass}>{t('editor.whack.target')}</label>
        <input
          type="text"
          value={q.target}
          onChange={e => onChange({ ...q, target: e.target.value })}
          placeholder="例如：Cat"
          className={inputClass}
        />
      </div>
      <div>
        <label className={labelClass}>{t('editor.whack.distractors')}</label>
        <input
          type="text"
          value={(q.distractors || []).join(', ')}
          onChange={e => onChange({ ...q, distractors: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
          placeholder="例如：Cap, Car, Can, Cab"
          className={inputClass}
        />
        <p className="text-xs text-gray-400 mt-1">{t('editor.whack.count').replace('{count}', String((q.distractors || []).length))}</p>
      </div>
    </div>
  )
}

/** 记忆翻牌编辑器 */
function MemoryCardEditor({ question, onChange }: { question: MemoryCardPair; onChange: (q: Question) => void }) {
  const { t } = useLanguage()
  const q = question
  return (
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className={labelClass}>{t('editor.memory.front')}</label>
        <input
          type="text"
          value={q.card1}
          onChange={e => onChange({ ...q, card1: e.target.value })}
          placeholder="例如：Apple"
          className={inputClass}
        />
      </div>
      <div>
        <label className={labelClass}>{t('editor.memory.back')}</label>
        <input
          type="text"
          value={q.card2}
          onChange={e => onChange({ ...q, card2: e.target.value })}
          placeholder="例如：苹果"
          className={inputClass}
        />
      </div>
    </div>
  )
}

/** 开宝箱编辑器 */
function TreasureBoxEditor({ question, onChange }: { question: TreasureBoxQuestion; onChange: (q: Question) => void }) {
  const { t } = useLanguage()
  const q = question
  return (
    <div className="space-y-3">
      <div>
        <label className={labelClass}>{t('editor.treasure.question')}</label>
        <input
          type="text"
          value={q.question}
          onChange={e => onChange({ ...q, question: e.target.value })}
          placeholder={t('editor.treasure.questionPH')}
          className={inputClass}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>{t('editor.treasure.answer')}</label>
          <input
            type="text"
            value={q.answer}
            onChange={e => onChange({ ...q, answer: e.target.value })}
            placeholder={t('editor.treasure.answerPH')}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>{t('editor.treasure.hint')}</label>
          <input
            type="text"
            value={q.hint || ''}
            onChange={e => onChange({ ...q, hint: e.target.value })}
            placeholder={t('editor.treasure.hintPH')}
            className={inputClass}
          />
        </div>
      </div>
      <div>
        <label className={labelClass}>{t('editor.treasure.points')}</label>
        <input
          type="number"
          value={q.points}
          onChange={e => onChange({ ...q, points: parseInt(e.target.value) || 10 })}
          min={5}
          max={100}
          step={5}
          className={`${inputClass} w-24`}
        />
      </div>
    </div>
  )
}

/** 字母排序编辑器 */
function AnagramEditor({ question, onChange }: { question: AnagramQuestion; onChange: (q: Question) => void }) {
  const { t } = useLanguage()
  const q = question
  return (
    <div className="space-y-3">
      <div>
        <label className={labelClass}>{t('editor.anagram.word')}</label>
        <input
          type="text"
          value={q.word}
          onChange={e => onChange({ ...q, word: e.target.value.toUpperCase() })}
          placeholder="例如：APPLE"
          className={`${inputClass} uppercase tracking-widest font-mono`}
        />
        <p className="text-xs text-gray-400 mt-1">{t('editor.anagram.desc')}</p>
      </div>
      <div>
        <label className={labelClass}>{t('editor.anagram.hint')}</label>
        <input
          type="text"
          value={q.hint}
          onChange={e => onChange({ ...q, hint: e.target.value })}
          placeholder={t('editor.anagram.hintPH')}
          className={inputClass}
        />
      </div>
    </div>
  )
}

/** 句子排序编辑器 */
function SentenceOrderEditor({ question, onChange }: { question: SentenceOrderQuestion; onChange: (q: Question) => void }) {
  const { t } = useLanguage()
  const q = question
  return (
    <div className="space-y-3">
      <div>
        <label className={labelClass}>{t('editor.sentence.order')}</label>
        <input
          type="text"
          value={(q.correctOrder || []).join(' / ')}
          onChange={e =>
            onChange({
              ...q,
              correctOrder: e.target.value.split('/').map(s => s.trim()).filter(Boolean),
            })
          }
          placeholder="例如：I / like / to / eat / apples"
          className={inputClass}
        />
        <p className="text-xs text-gray-400 mt-1">
          {t('editor.sentence.preview')}{(q.correctOrder || []).length > 0
            ? q.correctOrder.map((w, i) => (
                <span key={i} className="inline-block bg-gray-100 px-1.5 py-0.5 rounded text-xs mx-0.5">{w}</span>
              ))
            : t('editor.sentence.empty')}
        </p>
      </div>
      <div>
        <label className={labelClass}>{t('editor.sentence.hint')}</label>
        <input
          type="text"
          value={q.hint || ''}
          onChange={e => onChange({ ...q, hint: e.target.value })}
          placeholder={t('editor.sentence.hintPH')}
          className={inputClass}
        />
      </div>
    </div>
  )
}

/** 分组归类编辑器 */
function GroupSortEditor({ question, onChange }: { question: GroupSortQuestion; onChange: (q: Question) => void }) {
  const { t } = useLanguage()
  const q = question
  const groups = q.groups || []

  const addGroup = () => {
    onChange({ ...q, groups: [...groups, { name: '', items: [] }] })
  }

  const removeGroup = (gi: number) => {
    onChange({ ...q, groups: groups.filter((_, i) => i !== gi) })
  }

  const updateGroupName = (gi: number, name: string) => {
    const newGroups = [...groups]
    newGroups[gi] = { ...newGroups[gi], name }
    onChange({ ...q, groups: newGroups })
  }

  const updateGroupItems = (gi: number, text: string) => {
    const newGroups = [...groups]
    newGroups[gi] = {
      ...newGroups[gi],
      items: text.split(',').map(s => s.trim()).filter(Boolean),
    }
    onChange({ ...q, groups: newGroups })
  }

  return (
    <div className="space-y-3">
      {groups.map((group, gi) => (
        <div key={gi} className="bg-gray-50 rounded-lg p-3 relative">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-gray-400">{t('editor.group.num').replace('{n}', String(gi + 1))}</span>
            {groups.length > 2 && (
              <button
                onClick={() => removeGroup(gi)}
                className="text-xs text-red-400 hover:text-red-600"
              >
                {t('editor.group.delete')}
              </button>
            )}
          </div>
          <div className="space-y-2">
            <input
              type="text"
              value={group.name}
              onChange={e => updateGroupName(gi, e.target.value)}
              placeholder={`分组名称，例如：Farm Animals 🐄`}
              className={inputClass}
            />
            <input
              type="text"
              value={group.items.join(', ')}
              onChange={e => updateGroupItems(gi, e.target.value)}
              placeholder={t('editor.group.itemsPH')}
              className={inputClass}
            />
            <p className="text-xs text-gray-400">{t('editor.group.itemCount').replace('{count}', String(group.items.length))}</p>
          </div>
        </div>
      ))}
      <button
        onClick={addGroup}
        className="w-full py-2 border border-dashed border-gray-300 rounded-lg text-sm text-gray-400 hover:text-blue-600 hover:border-blue-300 transition-colors"
      >
        {t('editor.group.add')}
      </button>
    </div>
  )
}

/** 判断正误编辑器 */
function TrueFalseEditor({ question, onChange }: { question: TrueFalseQuestion; onChange: (q: Question) => void }) {
  const { t } = useLanguage()
  const q = question
  return (
    <div className="space-y-3">
      <div>
        <label className={labelClass}>{t('editor.truefalse.statement')}</label>
        <input
          type="text"
          value={q.statement}
          onChange={e => onChange({ ...q, statement: e.target.value })}
          placeholder={t('editor.truefalse.statementPH')}
          className={inputClass}
        />
      </div>
      <div>
        <label className={labelClass}>{t('editor.truefalse.isTrue')}</label>
        <div className="flex gap-3">
          <button
            onClick={() => onChange({ ...q, isTrue: true })}
            className={`px-4 py-2 rounded-lg text-sm transition-all ${q.isTrue ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            {t('editor.truefalse.true')}
          </button>
          <button
            onClick={() => onChange({ ...q, isTrue: false })}
            className={`px-4 py-2 rounded-lg text-sm transition-all ${!q.isTrue ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            {t('editor.truefalse.false')}
          </button>
        </div>
      </div>
      <div>
        <label className={labelClass}>{t('editor.truefalse.explanation')}</label>
        <input
          type="text"
          value={q.explanation || ''}
          onChange={e => onChange({ ...q, explanation: e.target.value })}
          placeholder={t('editor.truefalse.explanationPH')}
          className={inputClass}
        />
      </div>
    </div>
  )
}

/** 填空编辑器 */
function FillBlankEditor({ question, onChange }: { question: FillBlankQuestion; onChange: (q: Question) => void }) {
  const { t } = useLanguage()
  const q = question
  return (
    <div className="space-y-3">
      <div>
        <label className={labelClass}>{t('editor.fillblank.sentence')}</label>
        <input
          type="text"
          value={q.sentence}
          onChange={e => onChange({ ...q, sentence: e.target.value })}
          placeholder="例如：She ___ to school every day."
          className={inputClass}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>{t('editor.fillblank.answer')}</label>
          <input
            type="text"
            value={q.answer}
            onChange={e => onChange({ ...q, answer: e.target.value })}
            placeholder="goes"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>{t('editor.fillblank.hint')}</label>
          <input
            type="text"
            value={q.hint || ''}
            onChange={e => onChange({ ...q, hint: e.target.value })}
            placeholder={t('editor.fillblank.hintPH')}
            className={inputClass}
          />
        </div>
      </div>
    </div>
  )
}

/** 气球爆破编辑器 */
function BalloonPopEditor({ question, onChange }: { question: BalloonPopQuestion; onChange: (q: Question) => void }) {
  const { t } = useLanguage()
  const q = question
  return (
    <div className="space-y-3">
      <div>
        <label className={labelClass}>{t('editor.balloon.question')}</label>
        <input
          type="text"
          value={q.question}
          onChange={e => onChange({ ...q, question: e.target.value })}
          placeholder={t('editor.balloon.questionPH')}
          className={inputClass}
        />
      </div>
      <div>
        <label className={labelClass}>{t('editor.balloon.correct')}</label>
        <input
          type="text"
          value={q.correctAnswer}
          onChange={e => onChange({ ...q, correctAnswer: e.target.value })}
          placeholder="Red"
          className={`${inputClass} ring-2 ring-green-500 border-green-500 bg-green-50`}
        />
      </div>
      <div>
        <label className={labelClass}>{t('editor.balloon.wrong')}</label>
        <input
          type="text"
          value={(q.wrongAnswers || []).join(', ')}
          onChange={e => onChange({ ...q, wrongAnswers: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
          placeholder="Blue, Green, Yellow"
          className={inputClass}
        />
      </div>
    </div>
  )
}

/** 迷宫追逐编辑器 */
function MazeChaseEditor({ question, onChange }: { question: MazeChaseQuestion; onChange: (q: Question) => void }) {
  const { t } = useLanguage()
  const q = question
  return (
    <div className="space-y-3">
      <div>
        <label className={labelClass}>{t('editor.maze.question')}</label>
        <input
          type="text"
          value={q.question}
          onChange={e => onChange({ ...q, question: e.target.value })}
          placeholder={t('editor.maze.questionPH')}
          className={inputClass}
        />
      </div>
      <div>
        <label className={labelClass}>{t('editor.maze.correct')}</label>
        <input
          type="text"
          value={q.correctAnswer}
          onChange={e => onChange({ ...q, correctAnswer: e.target.value })}
          placeholder="Cat"
          className={`${inputClass} ring-2 ring-green-500 border-green-500 bg-green-50`}
        />
      </div>
      <div>
        <label className={labelClass}>{t('editor.maze.wrong')}</label>
        <input
          type="text"
          value={(q.wrongAnswers || []).join(', ')}
          onChange={e => onChange({ ...q, wrongAnswers: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
          placeholder="Cap, Car, Can"
          className={inputClass}
        />
      </div>
    </div>
  )
}

/** 猜词编辑器 */
function HangmanEditor({ question, onChange }: { question: HangmanQuestion; onChange: (q: Question) => void }) {
  const { t } = useLanguage()
  const q = question
  return (
    <div className="space-y-3">
      <div>
        <label className={labelClass}>{t('editor.hangman.word')}</label>
        <input
          type="text"
          value={q.word}
          onChange={e => onChange({ ...q, word: e.target.value.toUpperCase() })}
          placeholder="例如：ELEPHANT"
          className={`${inputClass} uppercase tracking-widest font-mono`}
        />
      </div>
      <div>
        <label className={labelClass}>{t('editor.hangman.hint')}</label>
        <input
          type="text"
          value={q.hint}
          onChange={e => onChange({ ...q, hint: e.target.value })}
          placeholder={t('editor.hangman.hintPH')}
          className={inputClass}
        />
      </div>
      <div>
        <label className={labelClass}>{t('editor.hangman.category')}</label>
        <input
          type="text"
          value={q.category || ''}
          onChange={e => onChange({ ...q, category: e.target.value })}
          placeholder={t('editor.hangman.categoryPH')}
          className={inputClass}
        />
      </div>
    </div>
  )
}

/** 单词搜索编辑器 */
function WordSearchEditor({ question, onChange }: { question: WordSearchQuestion; onChange: (q: Question) => void }) {
  const { t } = useLanguage()
  const q = question
  return (
    <div className="space-y-3">
      <div>
        <label className={labelClass}>{t('editor.wordsearch.words')}</label>
        <input
          type="text"
          value={(q.words || []).join(', ')}
          onChange={e => onChange({ ...q, words: e.target.value.split(',').map(s => s.trim().toUpperCase()).filter(Boolean) })}
          placeholder="例如：APPLE, BANANA, GRAPE, MANGO"
          className={`${inputClass} uppercase font-mono`}
        />
        <p className="text-xs text-gray-400 mt-1">{t('editor.wordsearch.count').replace('{count}', String((q.words || []).length))}</p>
      </div>
      <div>
        <label className={labelClass}>{t('editor.wordsearch.hint')}</label>
        <input
          type="text"
          value={q.hint || ''}
          onChange={e => onChange({ ...q, hint: e.target.value })}
          placeholder={t('editor.wordsearch.hintPH')}
          className={inputClass}
        />
      </div>
    </div>
  )
}

/** 速度配对编辑器 */
function SpeedMatchEditor({ question, onChange }: { question: SpeedMatchQuestion; onChange: (q: Question) => void }) {
  const { t } = useLanguage()
  const q = question
  return (
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className={labelClass}>{t('editor.speed.term')}</label>
        <input
          type="text"
          value={q.term}
          onChange={e => onChange({ ...q, term: e.target.value })}
          placeholder="例如：Apple"
          className={inputClass}
        />
      </div>
      <div>
        <label className={labelClass}>{t('editor.speed.definition')}</label>
        <input
          type="text"
          value={q.definition}
          onChange={e => onChange({ ...q, definition: e.target.value })}
          placeholder="例如：苹果"
          className={inputClass}
        />
      </div>
    </div>
  )
}

/** 炸弹拆除编辑器 */
function BombGameEditor({ question, onChange }: { question: BombGameQuestion; onChange: (q: Question) => void }) {
  const { t } = useLanguage()
  const q = question
  return (
    <div className="space-y-3">
      <div>
        <label className={labelClass}>{t('editor.bomb.question')}</label>
        <input
          type="text"
          value={q.question}
          onChange={e => onChange({ ...q, question: e.target.value })}
          placeholder={t('editor.bomb.questionPH')}
          className={inputClass}
        />
      </div>
      <div>
        <label className={labelClass}>{t('editor.bomb.options')}</label>
        <div className="grid grid-cols-2 gap-2">
          {(q.options || ['', '', '', '']).map((opt, i) => (
            <div key={i} className="relative">
              <input
                type="text"
                value={opt}
                onChange={e => {
                  const newOpts = [...(q.options || ['', '', '', ''])]
                  newOpts[i] = e.target.value
                  onChange({ ...q, options: newOpts })
                }}
                placeholder={t('editor.quiz.optionPH').replace('{letter}', String.fromCharCode(65 + i))}
                className={`${inputClass} ${q.correctIndex === i ? 'ring-2 ring-green-500 border-green-500 bg-green-50' : ''}`}
              />
              <button
                onClick={() => onChange({ ...q, correctIndex: i })}
                className={`absolute right-2 top-1/2 -translate-y-1/2 text-xs px-1.5 py-0.5 rounded transition-all ${
                  q.correctIndex === i
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-100 text-gray-400 hover:bg-green-100 hover:text-green-600'
                }`}
              >
                ✓
              </button>
            </div>
          ))}
        </div>
      </div>
      <div>
        <label className={labelClass}>{t('editor.bomb.time')}</label>
        <input
          type="number"
          value={q.timeLimit || 15}
          onChange={e => onChange({ ...q, timeLimit: parseInt(e.target.value) || 15 })}
          min={5}
          max={30}
          className={`${inputClass} w-24`}
        />
      </div>
    </div>
  )
}

function UnsupportedEditor() {
  const { t } = useLanguage()
  return <div className="text-gray-400">{t('editor.unsupported')}</div>
}

// ==================== 辅助函数 ====================

/** 根据游戏类型创建空题模板 */
function createEmptyQuestion(gameType: GameType): Question {
  switch (gameType) {
    case 'quiz':
      return { type: 'quiz', question: '', options: ['', '', '', ''], correctIndex: 0, explanation: '' }
    case 'spin-wheel':
      return { type: 'spin-wheel', label: '', question: '', answer: '' }
    case 'whack-a-mole':
      return { type: 'whack-a-mole', target: '', distractors: [] }
    case 'memory-cards':
      return { type: 'memory-cards', card1: '', card2: '' }
    case 'treasure-box':
      return { type: 'treasure-box', question: '', answer: '', hint: '', points: 10 }
    case 'anagram':
      return { type: 'anagram', word: '', hint: '' }
    case 'sentence-order':
      return { type: 'sentence-order', correctOrder: [], hint: '' }
    case 'group-sort':
      return { type: 'group-sort', groups: [{ name: '', items: [] }, { name: '', items: [] }] }
    case 'true-false':
      return { type: 'true-false', statement: '', isTrue: true, explanation: '' }
    case 'fill-blank':
      return { type: 'fill-blank', sentence: '', answer: '', hint: '' }
    case 'balloon-pop':
      return { type: 'balloon-pop', question: '', correctAnswer: '', wrongAnswers: ['', '', ''] }
    case 'maze-chase':
      return { type: 'maze-chase', question: '', correctAnswer: '', wrongAnswers: ['', '', ''] }
    case 'hangman':
      return { type: 'hangman', word: '', hint: '', category: '' }
    case 'word-search':
      return { type: 'word-search', words: [], hint: '' }
    case 'speed-match':
      return { type: 'speed-match', term: '', definition: '' }
    case 'bomb-game':
      return { type: 'bomb-game', question: '', options: ['', '', '', ''], correctIndex: 0, timeLimit: 15 }
  }
}

