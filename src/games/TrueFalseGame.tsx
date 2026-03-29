import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CircleCheck, CircleX, Lightbulb } from 'lucide-react'
import type { GameProps } from './types'
import type { TrueFalseQuestion, GameResult, WrongAnswer } from '../types'
import GameHeader from './GameHeader'
import GameResultScreen from './GameResultScreen'
import { useLanguage } from '../i18n/LanguageContext'

export default function TrueFalseGame({ bank, game, onExit }: GameProps) {
  const { t } = useLanguage()
  const gameName = t(`game.${game.id}.name`)
  const questions = bank.questions as TrueFalseQuestion[]
  const [currentIndex, setCurrentIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [answered, setAnswered] = useState(false)
  const [selectedAnswer, setSelectedAnswer] = useState<boolean | null>(null)
  const [finished, setFinished] = useState(false)
  const [startTime, setStartTime] = useState(Date.now())
  const [timeLeft, setTimeLeft] = useState(10)
  const [streak, setStreak] = useState(0)
  const [wrongAnswers, setWrongAnswers] = useState<WrongAnswer[]>([])

  const currentQ = questions[currentIndex]

  useEffect(() => {
    if (answered || finished) return
    if (timeLeft <= 0) {
      handleAnswer(null)
      return
    }
    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000)
    return () => clearTimeout(timer)
  }, [answered, finished, timeLeft])

  const handleAnswer = (answer: boolean | null) => {
    if (answered) return
    setAnswered(true)
    setSelectedAnswer(answer)

    const isCorrect = answer === currentQ.isTrue
    if (isCorrect) {
      const bonus = Math.min(streak, 5) * 5
      setScore(s => s + 10 + bonus)
      setCorrectCount(c => c + 1)
      setStreak(s => s + 1)
    } else {
      setStreak(0)
      setWrongAnswers(prev => [...prev, {
        question: currentQ.statement,
        userAnswer: answer === null ? '' : answer ? 'True' : 'False',
        correctAnswer: currentQ.isTrue ? 'True' : 'False',
        explanation: currentQ.explanation,
      }])
    }

    setTimeout(() => {
      if (currentIndex + 1 >= questions.length) {
        setFinished(true)
      } else {
        setCurrentIndex(i => i + 1)
        setAnswered(false)
        setSelectedAnswer(null)
        setTimeLeft(10)
      }
    }, 1500)
  }

  if (finished) {
    const result: GameResult = {
      score,
      totalQuestions: questions.length,
      correctCount,
      timeSpent: Math.round((Date.now() - startTime) / 1000),
      accuracy: Math.round((correctCount / questions.length) * 100),
      wrongAnswers,
    }
    return (
      <GameResultScreen
        result={result}
        gameName={gameName}
        onRestart={() => {
          setCurrentIndex(0); setScore(0); setCorrectCount(0);
          setAnswered(false); setSelectedAnswer(null); setTimeLeft(10); setStreak(0); setWrongAnswers([]);
          setStartTime(Date.now());
        }}
        onExit={onExit}
      />
    )
  }

  const isCorrect = selectedAnswer === currentQ.isTrue

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100">
      <GameHeader
        gameName={gameName}
        gameId={game.id}
        score={score}
        current={currentIndex + 1}
        total={questions.length}
        onExit={onExit}
      />
      <div className="max-w-2xl mx-auto px-4 pt-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="space-y-8"
          >
            {/* 陈述句 */}
            <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
              <p className="text-xl font-bold text-gray-900 leading-relaxed">
                {currentQ.statement}
              </p>
            </div>

            {/* 判断按钮 */}
            <div className="grid grid-cols-2 gap-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleAnswer(true)}
                disabled={answered}
                className={`py-8 rounded-2xl text-2xl font-bold transition-all ${
                  answered
                    ? selectedAnswer === true
                      ? isCorrect
                        ? 'bg-green-500 text-white scale-105'
                        : 'bg-red-500 text-white'
                      : currentQ.isTrue
                        ? 'bg-green-500 text-white ring-4 ring-green-300'
                        : 'bg-gray-100 text-gray-400'
                    : 'bg-green-100 text-green-700 hover:bg-green-200 hover:shadow-md'
                }`}
              >
                <span className="block mb-1"><CircleCheck className="mx-auto" size={36} /></span>
                {t('truefalse.true')}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleAnswer(false)}
                disabled={answered}
                className={`py-8 rounded-2xl text-2xl font-bold transition-all ${
                  answered
                    ? selectedAnswer === false
                      ? isCorrect
                        ? 'bg-green-500 text-white scale-105'
                        : 'bg-red-500 text-white'
                      : !currentQ.isTrue
                        ? 'bg-green-500 text-white ring-4 ring-green-300'
                        : 'bg-gray-100 text-gray-400'
                    : 'bg-red-100 text-red-700 hover:bg-red-200 hover:shadow-md'
                }`}
              >
                <span className="block mb-1"><CircleX className="mx-auto" size={36} /></span>
                {t('truefalse.false')}
              </motion.button>
            </div>

            {/* 解析 */}
            {answered && currentQ.explanation && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-center text-blue-700 flex items-center justify-center gap-2"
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
