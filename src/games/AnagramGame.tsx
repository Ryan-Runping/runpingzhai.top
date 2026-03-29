import { useState, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { GameProps } from './types'
import type { AnagramQuestion, GameResult, WrongAnswer } from '../types'
import GameHeader from './GameHeader'
import GameResultScreen from './GameResultScreen'
import { useLanguage } from '../i18n/LanguageContext'

export default function AnagramGame({ bank, game, onExit }: GameProps) {
  const { t } = useLanguage()
  const gameName = t(`game.${game.id}.name`)
  const questions = bank.questions as AnagramQuestion[]
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedLetters, setSelectedLetters] = useState<number[]>([])
  const [score, setScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [finished, setFinished] = useState(false)
  const [startTime, setStartTime] = useState(Date.now())
  const [feedbackCorrect, setFeedbackCorrect] = useState(false)
  const [wrongAnswers, setWrongAnswers] = useState<WrongAnswer[]>([])

  const currentQ = questions[currentIndex]

  // 打乱字母
  const shuffledLetters = useMemo(() => {
    if (!currentQ) return []
    const letters = currentQ.word.split('')
    // Fisher-Yates 洗牌
    const shuffled = [...letters]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    // 确保不等于原始单词
    if (shuffled.join('') === currentQ.word) {
      [shuffled[0], shuffled[shuffled.length - 1]] = [shuffled[shuffled.length - 1], shuffled[0]]
    }
    return shuffled
  }, [currentIndex]) // eslint-disable-line

  const handleSelectLetter = useCallback((index: number) => {
    if (selectedLetters.includes(index)) return
    const newSelected = [...selectedLetters, index]
    setSelectedLetters(newSelected)

    // 检查是否已填满
    const answer = newSelected.map(i => shuffledLetters[i]).join('')
    if (answer.length === currentQ.word.length) {
      if (answer.toUpperCase() === currentQ.word.toUpperCase()) {
        setScore(s => s + 15)
        setCorrectCount(c => c + 1)
        setFeedbackCorrect(true)
      } else {
        setFeedbackCorrect(false)
        setWrongAnswers(prev => [...prev, {
          question: currentQ.hint,
          userAnswer: answer,
          correctAnswer: currentQ.word,
        }])
      }

      setTimeout(() => {
        if (currentIndex < questions.length - 1) {
          setCurrentIndex(i => i + 1)
          setSelectedLetters([])
          setFeedbackCorrect(false)
        } else {
          setFinished(true)
        }
      }, 1200)
    }
  }, [selectedLetters, shuffledLetters, currentQ, currentIndex, questions.length])

  const handleRemoveLetter = useCallback((posIndex: number) => {
    // 只能从最后一个开始删
    if (posIndex === selectedLetters.length - 1) {
      setSelectedLetters(prev => prev.slice(0, -1))
    }
  }, [selectedLetters])

  const handleClear = useCallback(() => {
    setSelectedLetters([])
    setFeedbackCorrect(false)
  }, [])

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
          setSelectedLetters([])
          setScore(0)
          setCorrectCount(0)
          setFinished(false)
          setFeedbackCorrect(false)
          setWrongAnswers([])
          setStartTime(Date.now())
        }}
        onExit={onExit}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-50">
      <GameHeader
        gameName={gameName}
        gameId={game.id}
        score={score}
        current={currentIndex + 1}
        total={questions.length}
        onExit={onExit}
      />

      <div className="max-w-2xl mx-auto px-4 py-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center"
          >
            {/* 提示 */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
              <p className="text-gray-400 text-sm mb-1">{t('game.hint')}</p>
              <p className="text-xl font-medium text-gray-700">{currentQ.hint}</p>
            </div>

            {/* 答案区域 */}
            <div className="flex justify-center gap-2 mb-4">
              {currentQ.word.split('').map((_, i) => (
                <motion.button
                  key={i}
                  onClick={() => handleRemoveLetter(i)}
                  className={`w-12 h-14 sm:w-14 sm:h-16 rounded-xl border-2 flex items-center justify-center text-2xl font-bold transition-all ${
                    selectedLetters[i] !== undefined
                      ? 'bg-cyan-100 border-cyan-400 text-cyan-700'
                      : 'bg-gray-50 border-gray-200 border-dashed'
                  }`}
                >
                  {selectedLetters[i] !== undefined ? shuffledLetters[selectedLetters[i]] : ''}
                </motion.button>
              ))}
            </div>

            {/* 反馈 */}
            <AnimatePresence>
              {selectedLetters.length === currentQ.word.length && (
                <motion.p
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ opacity: 0 }}
                  className={`text-2xl font-bold mb-4 ${feedbackCorrect ? 'text-green-500' : 'text-red-500'}`}
                >
                  {feedbackCorrect ? t('game.correct') : t('game.wrong.retry')}
                </motion.p>
              )}
            </AnimatePresence>

            {/* 可选字母 */}
            <div className="flex justify-center gap-2 flex-wrap mt-8">
              {shuffledLetters.map((letter, i) => (
                <motion.button
                  key={i}
                  onClick={() => handleSelectLetter(i)}
                  disabled={selectedLetters.includes(i)}
                  whileHover={!selectedLetters.includes(i) ? { scale: 1.1 } : {}}
                  whileTap={!selectedLetters.includes(i) ? { scale: 0.9 } : {}}
                  className={`w-12 h-14 sm:w-14 sm:h-16 rounded-xl text-2xl font-bold transition-all ${
                    selectedLetters.includes(i)
                      ? 'bg-gray-100 text-gray-300 border-2 border-gray-200'
                      : 'bg-white text-gray-800 border-2 border-gray-200 hover:border-cyan-400 hover:bg-cyan-50 shadow-md cursor-pointer'
                  }`}
                >
                  {letter}
                </motion.button>
              ))}
            </div>

            {/* 清除按钮 */}
            <button
              onClick={handleClear}
              className="mt-6 px-6 py-2 text-gray-500 hover:text-gray-700 text-sm font-medium"
            >
              {t('game.clear')}
            </button>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
