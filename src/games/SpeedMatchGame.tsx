import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { GameProps } from './types'
import type { SpeedMatchQuestion, GameResult, WrongAnswer } from '../types'
import GameHeader from './GameHeader'
import GameResultScreen from './GameResultScreen'
import { useLanguage } from '../i18n/LanguageContext'

export default function SpeedMatchGame({ bank, game, onExit }: GameProps) {
  const { t } = useLanguage()
  const gameName = t(`game.${game.id}.name`)
  const questions = bank.questions as SpeedMatchQuestion[]
  const [round, setRound] = useState(0)
  const [score, setScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [answered, setAnswered] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)
  const [finished, setFinished] = useState(false)
  const [startTime, setStartTime] = useState(Date.now())
  const [timeLeft, setTimeLeft] = useState(60) // 60秒限时
  const [streak, setStreak] = useState(0)
  const [showFeedback, setShowFeedback] = useState(false)
  const [wrongAnswers, setWrongAnswers] = useState<WrongAnswer[]>([])

  // 生成配对（一半正确，一半错误）
  const pairs = useMemo(() => {
    const result: { term: string; definition: string; isMatch: boolean }[] = []
    const shuffled = [...questions].sort(() => Math.random() - 0.5)

    shuffled.forEach((q, i) => {
      if (i % 2 === 0) {
        // 正确配对
        result.push({ term: q.term, definition: q.definition, isMatch: true })
      } else {
        // 错误配对：随机拿另一个定义
        const others = questions.filter(oq => oq.term !== q.term)
        if (others.length === 0) {
          // 只有一个题目时，标记为正确配对（避免无效的假错误）
          result.push({ term: q.term, definition: q.definition, isMatch: true })
        } else {
          const rand = others[Math.floor(Math.random() * others.length)]
          result.push({ term: q.term, definition: rand.definition, isMatch: false })
        }
      }
    })
    return result.sort(() => Math.random() - 0.5)
  }, [questions])

  const currentPair = round < pairs.length ? pairs[round] : null

  // 倒计时
  useEffect(() => {
    if (finished) return
    if (timeLeft <= 0) {
      setFinished(true)
      return
    }
    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000)
    return () => clearTimeout(timer)
  }, [finished, timeLeft])

  const handleAnswer = (userSaysMatch: boolean) => {
    if (answered || !currentPair) return
    setAnswered(true)
    const correct = userSaysMatch === currentPair.isMatch
    setIsCorrect(correct)
    setShowFeedback(true)

    if (correct) {
      const bonus = Math.min(streak, 10) * 3
      setScore(s => s + 10 + bonus)
      setCorrectCount(c => c + 1)
      setStreak(s => s + 1)
    } else {
      setStreak(0)
      setTimeLeft(t => Math.max(0, t - 3)) // 答错扣3秒
      setWrongAnswers(prev => [...prev, {
        question: `${currentPair.term} → ${currentPair.definition}`,
        userAnswer: userSaysMatch ? 'Match' : 'No Match',
        correctAnswer: currentPair.isMatch ? 'Match' : 'No Match',
      }])
    }

    setTimeout(() => {
      setShowFeedback(false)
      if (round + 1 >= pairs.length) {
        setFinished(true)
      } else {
        setRound(r => r + 1)
        setAnswered(false)
      }
    }, 600)
  }

  if (finished) {
    const result: GameResult = {
      score,
      totalQuestions: Math.min(round + 1, pairs.length),
      correctCount,
      timeSpent: Math.round((Date.now() - startTime) / 1000),
      accuracy: Math.round((correctCount / Math.max(1, Math.min(round + 1, pairs.length))) * 100),
      wrongAnswers,
    }
    return (
      <GameResultScreen
        result={result}
        gameName={gameName}
        onRestart={() => {
          setRound(0); setScore(0); setCorrectCount(0);
          setAnswered(false); setIsCorrect(false); setFinished(false);
          setTimeLeft(60); setStreak(0); setShowFeedback(false); setWrongAnswers([]);
          setStartTime(Date.now());
        }}
        onExit={onExit}
      />
    )
  }

  if (!currentPair) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100">
      <GameHeader
        gameName={gameName}
        gameId={game.id}
        score={score}
        current={round + 1}
        total={pairs.length}
        onExit={onExit}
      />
      <div className="max-w-md mx-auto px-4 pt-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={round}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* 连击提示 */}
            {streak >= 3 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="text-center"
              >
                <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-4 py-1 rounded-full text-sm font-bold">
                  {t('speed.streak').replace('{streak}', String(streak))}
                </span>
              </motion.div>
            )}

            {/* 术语卡片 */}
            <motion.div
              className="bg-white rounded-2xl shadow-lg p-8 text-center"
              animate={showFeedback ? {
                backgroundColor: isCorrect ? '#dcfce7' : '#fee2e2',
                borderColor: isCorrect ? '#22c55e' : '#ef4444',
              } : {}}
            >
              <p className="text-sm text-gray-400 mb-2">{t('speed.term')}</p>
              <p className="text-2xl font-bold text-gray-900 mb-6">{currentPair.term}</p>
              <div className="h-px bg-gray-100 my-4" />
              <p className="text-sm text-gray-400 mb-2">{t('speed.definition')}</p>
              <p className="text-xl text-gray-700">{currentPair.definition}</p>
            </motion.div>

            {/* 判断按钮 */}
            <div className="grid grid-cols-2 gap-4">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleAnswer(true)}
                disabled={answered}
                className="py-5 rounded-xl text-xl font-bold bg-green-100 text-green-700 hover:bg-green-200 transition-all shadow-sm"
              >
                {t('speed.match')}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleAnswer(false)}
                disabled={answered}
                className="py-5 rounded-xl text-xl font-bold bg-red-100 text-red-700 hover:bg-red-200 transition-all shadow-sm"
              >
                {t('speed.noMatch')}
              </motion.button>
            </div>

            {/* 进度条 */}
            <div className="bg-gray-200 rounded-full h-2">
              <motion.div
                className="bg-gradient-to-r from-amber-500 to-orange-500 h-2 rounded-full"
                animate={{ width: `${((round + 1) / pairs.length) * 100}%` }}
              />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
