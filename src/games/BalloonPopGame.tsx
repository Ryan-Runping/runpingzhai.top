import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import type { GameProps } from './types'
import type { BalloonPopQuestion, GameResult, WrongAnswer } from '../types'
import GameHeader from './GameHeader'
import GameResultScreen from './GameResultScreen'
import { useLanguage } from '../i18n/LanguageContext'

const BALLOON_COLORS = [
  'from-red-400 to-red-600',
  'from-blue-400 to-blue-600',
  'from-green-400 to-green-600',
  'from-yellow-400 to-yellow-600',
  'from-purple-400 to-purple-600',
  'from-pink-400 to-pink-600',
  'from-orange-400 to-orange-600',
  'from-cyan-400 to-cyan-600',
]

export default function BalloonPopGame({ bank, game, onExit }: GameProps) {
  const { t } = useLanguage()
  const gameName = t(`game.${game.id}.name`)
  const questions = bank.questions as BalloonPopQuestion[]
  const [currentIndex, setCurrentIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [popped, setPopped] = useState<number | null>(null)
  const [isCorrect, setIsCorrect] = useState(false)
  const [finished, setFinished] = useState(false)
  const [startTime, setStartTime] = useState(Date.now())
  const [timeLeft, setTimeLeft] = useState(12)
  const [streak, setStreak] = useState(0)
  const [wrongAnswers, setWrongAnswers] = useState<WrongAnswer[]>([])

  const currentQ = questions[currentIndex]

  // 打乱选项
  const shuffledOptions = useMemo(() => {
    const all = [currentQ.correctAnswer, ...currentQ.wrongAnswers]
    return all.sort(() => Math.random() - 0.5).map((text, i) => ({
      text,
      color: BALLOON_COLORS[i % BALLOON_COLORS.length],
      isCorrect: text === currentQ.correctAnswer,
    }))
  }, [currentIndex, currentQ.correctAnswer, currentQ.wrongAnswers])

  useEffect(() => {
    if (popped !== null || finished) return
    if (timeLeft <= 0) {
      handlePop(-1, false)
      return
    }
    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000)
    return () => clearTimeout(timer)
  }, [popped, finished, timeLeft])

  const handlePop = (index: number, correct: boolean) => {
    if (popped !== null) return
    setPopped(index)
    setIsCorrect(correct)
    if (correct) {
      const bonus = Math.min(streak, 5) * 5
      setScore(s => s + 12 + bonus)
      setCorrectCount(c => c + 1)
      setStreak(s => s + 1)
    } else {
      setStreak(0)
      // 记录错题 — index == -1 表示超时
      const clickedText = index >= 0 ? shuffledOptions[index]?.text ?? '' : ''
      setWrongAnswers(prev => [...prev, {
        question: currentQ.question,
        userAnswer: clickedText,
        correctAnswer: currentQ.correctAnswer,
      }])
    }

    setTimeout(() => {
      if (currentIndex + 1 >= questions.length) {
        setFinished(true)
      } else {
        setCurrentIndex(i => i + 1)
        setPopped(null)
        setIsCorrect(false)
        setTimeLeft(12)
      }
    }, 1200)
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
          setPopped(null); setIsCorrect(false); setTimeLeft(12); setStreak(0); setWrongAnswers([]);
          setStartTime(Date.now());
        }}
        onExit={onExit}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-rose-100">
      <GameHeader
        gameName={gameName}
        gameId={game.id}
        score={score}
        current={currentIndex + 1}
        total={questions.length}
        onExit={onExit}
      />
      <div className="max-w-3xl mx-auto px-4 pt-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-8"
          >
            {/* 问题 */}
            <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
              <p className="text-xl font-bold text-gray-900">{currentQ.question}</p>
            </div>

            {/* 气球区 */}
            <div className="flex flex-wrap justify-center gap-6 py-4">
              {shuffledOptions.map((opt, i) => (
                <motion.div
                  key={`${currentIndex}-${i}`}
                  initial={{ y: 100, opacity: 0 }}
                  animate={{
                    y: popped === i
                      ? opt.isCorrect ? -30 : 50
                      : [0, -10, 0],
                    opacity: popped !== null && popped !== i && !opt.isCorrect ? 0.3 : 1,
                    scale: popped === i ? (opt.isCorrect ? 1.2 : 0) : 1,
                  }}
                  transition={{
                    y: popped === null ? { repeat: Infinity, duration: 2 + i * 0.3, ease: 'easeInOut' } : { duration: 0.3 },
                    opacity: { duration: 0.3 },
                    scale: { duration: 0.3 },
                  }}
                  onClick={() => handlePop(i, opt.isCorrect)}
                  className="cursor-pointer select-none"
                >
                  <div className={`w-28 h-36 rounded-[50%] bg-gradient-to-b ${opt.color} flex items-center justify-center shadow-lg relative ${
                    popped !== null ? 'pointer-events-none' : 'hover:scale-110 transition-transform'
                  }`}>
                    {/* 气球高光 */}
                    <div className="absolute top-3 left-5 w-6 h-8 bg-white/30 rounded-full rotate-[-20deg]" />
                    <span className="text-white font-bold text-sm px-2 text-center drop-shadow-md relative z-10">
                      {opt.text}
                    </span>
                    {/* 气球嘴 */}
                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-gray-600 rounded-full" />
                    {/* 气球线 */}
                    <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-0.5 h-8 bg-gray-300" />
                  </div>

                  {/* 爆炸效果 */}
                  {popped === i && !opt.isCorrect && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 2, opacity: 0 }}
                      className="absolute inset-0 flex items-center justify-center"
                    >
                      <Sparkles className="text-orange-500" size={36} />
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>

            {/* 反馈 */}
            {popped !== null && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`text-center text-2xl font-bold ${isCorrect ? 'text-green-600' : 'text-red-500'}`}
              >
                {isCorrect ? t('balloon.correct') : t('balloon.wrong').replace('{answer}', currentQ.correctAnswer)}
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
