import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bomb, Flame, Sparkles } from 'lucide-react'
import type { GameProps } from './types'
import type { BombGameQuestion, GameResult, WrongAnswer } from '../types'
import GameHeader from './GameHeader'
import GameResultScreen from './GameResultScreen'
import { useLanguage } from '../i18n/LanguageContext'

export default function BombGame({ bank, game, onExit }: GameProps) {
  const { t } = useLanguage()
  const gameName = t(`game.${game.id}.name`)
  const questions = bank.questions as BombGameQuestion[]
  const [currentIndex, setCurrentIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [answered, setAnswered] = useState(false)
  const [finished, setFinished] = useState(false)
  const [exploded, setExploded] = useState(false)
  const [startTime, setStartTime] = useState(Date.now())
  const [bombTime, setBombTime] = useState(0)
  const [streak, setStreak] = useState(0)
  const [shaking, setShaking] = useState(false)
  const [wrongAnswers, setWrongAnswers] = useState<WrongAnswer[]>([])

  const currentQ = questions[currentIndex]

  // 初始化炸弹时间
  useEffect(() => {
    setBombTime(currentQ.timeLimit || 15)
  }, [currentIndex, currentQ.timeLimit])

  // 炸弹倒计时
  useEffect(() => {
    if (answered || finished || exploded) return
    if (bombTime <= 0) {
      // 爆炸！
      setExploded(true)
      setTimeout(() => setFinished(true), 2000)
      return
    }
    if (bombTime <= 5) {
      setShaking(true)
    }
    const timer = setTimeout(() => setBombTime(t => Math.max(0, +(t - 0.1).toFixed(1))), 100)
    return () => clearTimeout(timer)
  }, [answered, finished, exploded, bombTime])

  const handleSelect = (optionIndex: number) => {
    if (answered || exploded) return
    setSelected(optionIndex)
    setAnswered(true)

    const correct = optionIndex === currentQ.correctIndex
    if (correct) {
      const bonus = Math.min(streak, 5) * 5
      const timeBonus = Math.round(bombTime)
      setScore(s => s + 15 + bonus + timeBonus)
      setCorrectCount(c => c + 1)
      setStreak(s => s + 1)
      // 答对加时间
      setBombTime(t => Math.min(t + 5, 30))
    } else {
      setStreak(0)
      // 答错扣时间
      setBombTime(t => Math.max(0, t - 5))
      setWrongAnswers(prev => [...prev, {
        question: currentQ.question,
        userAnswer: currentQ.options[optionIndex],
        correctAnswer: currentQ.options[currentQ.correctIndex],
      }])
    }

    setTimeout(() => {
      if (currentIndex + 1 >= questions.length) {
        setFinished(true)
      } else {
        setCurrentIndex(i => i + 1)
        setSelected(null)
        setAnswered(false)
        setShaking(false)
      }
    }, 1000)
  }

  if (finished) {
    const result: GameResult = {
      score,
      totalQuestions: exploded ? currentIndex + 1 : questions.length,
      correctCount,
      timeSpent: Math.round((Date.now() - startTime) / 1000),
      accuracy: Math.round((correctCount / Math.max(1, exploded ? currentIndex + 1 : questions.length)) * 100),
      wrongAnswers,
    }
    return (
      <GameResultScreen
        result={result}
        gameName={gameName}
        onRestart={() => {
          setCurrentIndex(0); setScore(0); setCorrectCount(0);
          setSelected(null); setAnswered(false); setFinished(false);
          setExploded(false); setBombTime(questions[0]?.timeLimit || 15);
          setStreak(0); setShaking(false); setWrongAnswers([]);
          setStartTime(Date.now());
        }}
        onExit={onExit}
      />
    )
  }

  // 爆炸画面
  if (exploded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-900 to-gray-900 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: [0, 3, 2] }}
          className="text-center"
        >
          <span className="block"><Sparkles className="text-orange-400" size={120} /></span>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-3xl font-bold text-white mt-4"
          >
            {t('bomb.exploded')}
          </motion.p>
        </motion.div>
      </div>
    )
  }

  const bombPercent = (bombTime / (currentQ.timeLimit || 15)) * 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-red-950">
      <GameHeader
        gameName={gameName}
        gameId={game.id}
        score={score}
        current={currentIndex + 1}
        total={questions.length}
        onExit={onExit}
      />
      <div className="max-w-2xl mx-auto px-4 pt-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="space-y-6"
          >
            {/* 炸弹 */}
            <div className="flex justify-center">
              <motion.div
                animate={shaking ? {
                  rotate: [-2, 2, -2, 2, 0],
                  transition: { repeat: Infinity, duration: 0.2 },
                } : {}}
                className="relative"
              >
                <span className="block"><Bomb className="text-white" size={80} /></span>
                {/* 引线火花 */}
                <motion.span
                  animate={{ opacity: [1, 0.3, 1], scale: [1, 1.3, 1] }}
                  transition={{ repeat: Infinity, duration: 0.3 }}
                  className="absolute -top-3 right-2"
                >
                  <Flame className="text-orange-400" size={24} />
                </motion.span>
                {/* 倒计时 */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className={`text-2xl font-mono font-bold ${
                    bombTime <= 5 ? 'text-red-400' : 'text-white'
                  }`}>
                    {Math.ceil(bombTime)}
                  </span>
                </div>
              </motion.div>
            </div>

            {/* 时间条 */}
            <div className="bg-gray-700 rounded-full h-3 overflow-hidden">
              <motion.div
                className={`h-3 rounded-full transition-colors ${
                  bombPercent > 50 ? 'bg-green-500' :
                  bombPercent > 25 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                animate={{ width: `${bombPercent}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>

            {/* 问题 */}
            <div className="bg-white/10 backdrop-blur rounded-2xl p-6 text-center border border-white/20">
              <p className="text-xl font-bold text-white">{currentQ.question}</p>
            </div>

            {/* 选项 */}
            <div className="grid grid-cols-2 gap-3">
              {currentQ.options.map((opt, i) => (
                <motion.button
                  key={i}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSelect(i)}
                  disabled={answered}
                  className={`py-4 px-4 rounded-xl text-lg font-bold transition-all ${
                    answered
                      ? i === currentQ.correctIndex
                        ? 'bg-green-500 text-white ring-2 ring-green-300'
                        : selected === i
                          ? 'bg-red-500 text-white'
                          : 'bg-white/10 text-white/40'
                      : 'bg-white/15 text-white hover:bg-white/25 border border-white/20'
                  }`}
                >
                  <span className="mr-2 opacity-60">{String.fromCharCode(65 + i)}</span>
                  {opt}
                </motion.button>
              ))}
            </div>

            {/* 提示 */}
            <p className="text-center text-white/40 text-sm">
              {t('bomb.hint')}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
