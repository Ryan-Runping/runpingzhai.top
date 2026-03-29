import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { GameProps } from './types'
import type { WhackAMoleQuestion, GameResult, WrongAnswer } from '../types'
import GameHeader from './GameHeader'
import GameResultScreen from './GameResultScreen'
import { useLanguage } from '../i18n/LanguageContext'

interface Mole {
  id: number
  text: string
  isTarget: boolean
  position: number
  visible: boolean
}

export default function WhackAMoleGame({ bank, game, onExit }: GameProps) {
  const { t } = useLanguage()
  const gameName = t(`game.${game.id}.name`)
  const questions = bank.questions as WhackAMoleQuestion[]
  const [currentIndex, setCurrentIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [moles, setMoles] = useState<Mole[]>([])
  const [finished, setFinished] = useState(false)
  const [startTime, setStartTime] = useState(Date.now())
  const [feedback, setFeedback] = useState<{ text: string; type: 'correct' | 'wrong' } | null>(null)
  const [wrongAnswers, setWrongAnswers] = useState<WrongAnswer[]>([])
  const moleIdRef = useRef(0)
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined)

  const currentQ = questions[currentIndex]
  const gridSize = 9 // 3x3 grid

  // 生成地鼠
  const spawnMoles = useCallback(() => {
    if (!currentQ) return
    const allTexts = [currentQ.target, ...currentQ.distractors]
    const shuffled = allTexts.sort(() => Math.random() - 0.5)

    // 随机选 3-5 个位置
    const positions = Array.from({ length: gridSize }, (_, i) => i)
      .sort(() => Math.random() - 0.5)
      .slice(0, Math.min(shuffled.length, 5))

    const newMoles: Mole[] = positions.map((pos, i) => ({
      id: ++moleIdRef.current,
      text: shuffled[i % shuffled.length],
      isTarget: shuffled[i % shuffled.length] === currentQ.target,
      position: pos,
      visible: true,
    }))

    setMoles(newMoles)

    // 2.5秒后地鼠消失
    setTimeout(() => {
      setMoles(prev => prev.map(m => ({ ...m, visible: false })))
    }, 2500)
  }, [currentQ, gridSize])

  // 循环出现
  useEffect(() => {
    if (finished) return
    spawnMoles()
    timerRef.current = setInterval(spawnMoles, 3500)
    return () => clearInterval(timerRef.current)
  }, [currentIndex, finished, spawnMoles])

  const handleWhack = useCallback((mole: Mole) => {
    if (!mole.visible) return

    if (mole.isTarget) {
      setScore(s => s + 15)
      setCorrectCount(c => c + 1)
      setFeedback({ text: t('whack.correct'), type: 'correct' })
    } else {
      setScore(s => Math.max(0, s - 5))
      setFeedback({ text: t('whack.wrong'), type: 'wrong' })
      setWrongAnswers(prev => [...prev, {
        question: currentQ.target,
        userAnswer: mole.text,
        correctAnswer: currentQ.target,
      }])
    }

    setMoles(prev => prev.map(m => m.id === mole.id ? { ...m, visible: false } : m))

    setTimeout(() => setFeedback(null), 800)

    // 打对了就进入下一题
    if (mole.isTarget) {
      clearInterval(timerRef.current)
      setTimeout(() => {
        if (currentIndex < questions.length - 1) {
          setCurrentIndex(i => i + 1)
        } else {
          setFinished(true)
        }
      }, 1000)
    }
  }, [currentIndex, questions.length, t, currentQ])

  if (finished) {
    const result: GameResult = {
      score,
      totalQuestions: questions.length,
      correctCount,
      timeSpent: Math.round((Date.now() - startTime) / 1000),
      accuracy: (correctCount / questions.length) * 100,
      wrongAnswers,
    }
    return (
      <GameResultScreen
        result={result}
        gameName={gameName}
        onRestart={() => {
          setCurrentIndex(0)
          setScore(0)
          setCorrectCount(0)
          setFinished(false)
          setMoles([])
          setWrongAnswers([])
          setStartTime(Date.now())
        }}
        onExit={onExit}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      <GameHeader
        gameName={gameName}
        gameId={game.id}
        score={score}
        current={currentIndex + 1}
        total={questions.length}
        onExit={onExit}
      />

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* 提示 */}
        <div className="text-center mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6 inline-block">
            <p className="text-gray-500 text-sm mb-1">{t('whack.instruction')}</p>
            <p className="text-2xl font-bold text-gray-900">{t('whack.find')}<span className="text-green-600">{currentQ.target}</span></p>
          </div>
        </div>

        {/* 反馈 */}
        <AnimatePresence>
          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              className={`text-center mb-4 text-2xl font-bold ${
                feedback.type === 'correct' ? 'text-green-500' : 'text-red-500'
              }`}
            >
              {feedback.text}
            </motion.div>
          )}
        </AnimatePresence>

        {/* 3x3 地鼠格子 */}
        <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
          {Array.from({ length: gridSize }).map((_, pos) => {
            const mole = moles.find(m => m.position === pos && m.visible)
            return (
              <div
                key={pos}
                className="aspect-square bg-gradient-to-b from-green-200 to-green-300 rounded-2xl flex items-center justify-center relative overflow-hidden border-2 border-green-400/50"
              >
                {/* 洞 */}
                <div className="absolute bottom-0 w-full h-1/3 bg-gradient-to-t from-green-800/30 to-transparent rounded-b-2xl" />

                {/* 地鼠 */}
                <AnimatePresence>
                  {mole && (
                    <motion.button
                      initial={{ y: 80, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: 80, opacity: 0 }}
                      transition={{ type: 'spring', damping: 15 }}
                      onClick={() => handleWhack(mole)}
                      className="absolute inset-0 flex items-center justify-center cursor-pointer z-10"
                    >
                      <div className="bg-white rounded-xl shadow-lg px-4 py-3 text-center hover:scale-110 transition-transform">
                        <span className="text-lg font-bold text-gray-800">
                          {mole.text}
                        </span>
                      </div>
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
