import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Lightbulb } from 'lucide-react'
import type { GameProps } from './types'
import type { QuizQuestion, GameResult, WrongAnswer } from '../types'
import GameHeader from './GameHeader'
import GameResultScreen from './GameResultScreen'
import { useLanguage } from '../i18n/LanguageContext'

export default function QuizGame({ bank, game, onExit }: GameProps) {
  const { t } = useLanguage()
  const gameName = t(`game.${game.id}.name`)
  const questions = bank.questions as QuizQuestion[]
  const [currentIndex, setCurrentIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [showAnswer, setShowAnswer] = useState(false)
  const [finished, setFinished] = useState(false)
  const [startTime, setStartTime] = useState(Date.now())
  const [timeLeft, setTimeLeft] = useState(15)
  const [streak, setStreak] = useState(0)
  const [wrongAnswers, setWrongAnswers] = useState<WrongAnswer[]>([])

  const currentQ = questions[currentIndex]

  const handleSelect = useCallback((index: number) => {
    if (showAnswer) return
    setSelected(index)
    setShowAnswer(true)

    const isCorrect = index === currentQ.correctIndex
    if (isCorrect) {
      const streakBonus = streak >= 3 ? 5 : streak >= 2 ? 3 : 0
      const timeBonus = Math.max(0, timeLeft)
      setScore(s => s + 10 + streakBonus + timeBonus)
      setCorrectCount(c => c + 1)
      setStreak(s => s + 1)
    } else {
      setStreak(0)
      setWrongAnswers(prev => [...prev, {
        question: currentQ.question,
        userAnswer: index >= 0 ? currentQ.options[index] : '',
        correctAnswer: currentQ.options[currentQ.correctIndex],
        explanation: currentQ.explanation,
      }])
    }

    setTimeout(() => {
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(i => i + 1)
        setSelected(null)
        setShowAnswer(false)
        setTimeLeft(15)
      } else {
        setFinished(true)
      }
    }, 1500)
  }, [showAnswer, currentQ, currentIndex, questions.length, streak, timeLeft])

  // 倒计时
  useEffect(() => {
    if (showAnswer || finished) return
    if (timeLeft <= 0) {
      handleSelect(-1) // 超时
      return
    }
    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000)
    return () => clearTimeout(timer)
  }, [timeLeft, showAnswer, finished, handleSelect])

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
          setSelected(null)
          setShowAnswer(false)
          setFinished(false)
          setTimeLeft(15)
          setStreak(0)
          setWrongAnswers([])
          setStartTime(Date.now())
        }}
        onExit={onExit}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      <GameHeader
        gameName={gameName}
        gameId={game.id}
        score={score}
        current={currentIndex + 1}
        total={questions.length}
        onExit={onExit}
      >
        {/* 连击显示 */}
        {streak >= 2 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="bg-orange-50 text-orange-600 px-3 py-1.5 rounded-lg text-sm font-bold"
          >
            {t('quiz.streak').replace('{streak}', String(streak))}
          </motion.div>
        )}
      </GameHeader>

      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* 倒计时 */}
        <div className="mb-6">
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${timeLeft <= 5 ? 'bg-red-500' : 'bg-blue-500'}`}
              animate={{ width: `${(timeLeft / 15) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <p className={`text-right text-sm mt-1 font-medium ${timeLeft <= 5 ? 'text-red-500' : 'text-gray-400'}`}>
            {timeLeft}s
          </p>
        </div>

        {/* 题目 */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
          >
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
              <h3 className="text-2xl font-bold text-gray-800 text-center leading-relaxed">
                {currentQ.question}
              </h3>
            </div>

            {/* 选项 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {currentQ.options.map((option, i) => {
                const isCorrectAnswer = i === currentQ.correctIndex
                const isSelected = selected === i
                let bgClass = 'bg-white hover:bg-gray-50 border-gray-200 hover:border-blue-300'
                if (showAnswer) {
                  if (isCorrectAnswer) bgClass = 'bg-green-50 border-green-500 ring-2 ring-green-500/20'
                  else if (isSelected) bgClass = 'bg-red-50 border-red-500 ring-2 ring-red-500/20'
                  else bgClass = 'bg-gray-50 border-gray-200 opacity-50'
                }

                return (
                  <motion.button
                    key={i}
                    onClick={() => handleSelect(i)}
                    disabled={showAnswer}
                    whileHover={!showAnswer ? { scale: 1.02 } : {}}
                    whileTap={!showAnswer ? { scale: 0.98 } : {}}
                    className={`p-5 rounded-xl border-2 text-left font-medium text-lg transition-all ${bgClass} ${
                      !showAnswer ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-600 text-sm mr-3 font-bold">
                      {String.fromCharCode(65 + i)}
                    </span>
                    {option}
                    {showAnswer && isCorrectAnswer && <span className="float-right text-green-500 text-xl">✓</span>}
                    {showAnswer && isSelected && !isCorrectAnswer && <span className="float-right text-red-500 text-xl">✗</span>}
                  </motion.button>
                )
              })}
            </div>

            {/* 解析 */}
            {showAnswer && currentQ.explanation && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 bg-blue-50 rounded-xl p-4 text-blue-700 text-sm flex items-center gap-2"
              >
                <Lightbulb size={16} className="shrink-0" /> {currentQ.explanation}
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
