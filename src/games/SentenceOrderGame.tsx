import { useState, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { GameProps } from './types'
import type { SentenceOrderQuestion, GameResult, WrongAnswer } from '../types'
import GameHeader from './GameHeader'
import GameResultScreen from './GameResultScreen'
import { useLanguage } from '../i18n/LanguageContext'

export default function SentenceOrderGame({ bank, game, onExit }: GameProps) {
  const { t } = useLanguage()
  const gameName = t(`game.${game.id}.name`)
  const questions = bank.questions as SentenceOrderQuestion[]
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedWords, setSelectedWords] = useState<number[]>([])
  const [score, setScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [finished, setFinished] = useState(false)
  const [startTime, setStartTime] = useState(Date.now())
  const [feedback, setFeedback] = useState<string | null>(null)
  const [feedbackCorrect, setFeedbackCorrect] = useState(false)
  const [wrongAnswers, setWrongAnswers] = useState<WrongAnswer[]>([])

  const currentQ = questions[currentIndex]

  // 打乱词语顺序
  const shuffledWords = useMemo(() => {
    const words = [...currentQ.correctOrder]
    for (let i = words.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [words[i], words[j]] = [words[j], words[i]]
    }
    return words
  }, [currentIndex]) // eslint-disable-line

  const handleSelectWord = useCallback((index: number) => {
    if (selectedWords.includes(index)) return
    const newSelected = [...selectedWords, index]
    setSelectedWords(newSelected)

    // 检查是否已全选
    if (newSelected.length === shuffledWords.length) {
      const userOrder = newSelected.map(i => shuffledWords[i])
      const isCorrect = JSON.stringify(userOrder) === JSON.stringify(currentQ.correctOrder)

      if (isCorrect) {
        setScore(s => s + 20)
        setCorrectCount(c => c + 1)
        setFeedback(t('game.correct'))
        setFeedbackCorrect(true)
      } else {
        setFeedback(t('sentence.wrong').replace('{order}', currentQ.correctOrder.join(' ')))
        setFeedbackCorrect(false)
        setWrongAnswers(prev => [...prev, {
          question: currentQ.hint || currentQ.correctOrder.join(' '),
          userAnswer: userOrder.join(' '),
          correctAnswer: currentQ.correctOrder.join(' '),
        }])
      }

      setTimeout(() => {
        if (currentIndex < questions.length - 1) {
          setCurrentIndex(i => i + 1)
          setSelectedWords([])
          setFeedback(null)
        } else {
          setFinished(true)
        }
      }, 2000)
    }
  }, [selectedWords, shuffledWords, currentQ, currentIndex, questions.length])

  const handleRemoveWord = useCallback((posIndex: number) => {
    if (feedback) return
    setSelectedWords(prev => prev.filter((_, i) => i !== posIndex))
  }, [feedback])

  const handleClear = useCallback(() => {
    if (feedback) return
    setSelectedWords([])
  }, [feedback])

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
          setSelectedWords([])
          setScore(0)
          setCorrectCount(0)
          setFinished(false)
          setFeedback(null)
          setWrongAnswers([])
          setStartTime(Date.now())
        }}
        onExit={onExit}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50">
      <GameHeader
        gameName={gameName}
        gameId={game.id}
        score={score}
        current={currentIndex + 1}
        total={questions.length}
        onExit={onExit}
      />

      <div className="max-w-3xl mx-auto px-4 py-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center"
          >
            {/* 提示 */}
            {currentQ.hint && (
              <div className="bg-white rounded-2xl shadow-lg p-4 mb-6 inline-block">
                <p className="text-gray-500 text-sm">{t('game.hint.with').replace('{hint}', currentQ.hint!)}</p>
              </div>
            )}

            <p className="text-gray-500 mb-6">{t('sentence.instruction')}</p>

            {/* 已选区域（句子） */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 min-h-[80px] flex items-center justify-center flex-wrap gap-2">
              {selectedWords.length === 0 ? (
                <span className="text-gray-300 text-lg">{t('sentence.placeholder')}</span>
              ) : (
                selectedWords.map((wordIndex, posIndex) => (
                  <motion.button
                    key={`${posIndex}-${wordIndex}`}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    onClick={() => handleRemoveWord(posIndex)}
                    className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg font-medium text-lg hover:bg-indigo-200 transition-colors"
                  >
                    {shuffledWords[wordIndex]}
                  </motion.button>
                ))
              )}
            </div>

            {/* 反馈 */}
            <AnimatePresence>
              {feedback && (
                <motion.p
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ opacity: 0 }}
                  className={`text-xl font-bold mb-4 ${feedbackCorrect ? 'text-green-500' : 'text-red-500'}`}
                >
                  {feedback}
                </motion.p>
              )}
            </AnimatePresence>

            {/* 可选词语 */}
            <div className="flex flex-wrap justify-center gap-3">
              {shuffledWords.map((word, i) => (
                <motion.button
                  key={i}
                  onClick={() => handleSelectWord(i)}
                  disabled={selectedWords.includes(i) || !!feedback}
                  whileHover={!selectedWords.includes(i) ? { scale: 1.05 } : {}}
                  whileTap={!selectedWords.includes(i) ? { scale: 0.95 } : {}}
                  className={`px-5 py-3 rounded-xl text-lg font-medium transition-all ${
                    selectedWords.includes(i)
                      ? 'bg-gray-100 text-gray-300 border-2 border-gray-200'
                      : 'bg-white text-gray-800 border-2 border-gray-200 hover:border-indigo-400 hover:bg-indigo-50 shadow-md cursor-pointer'
                  }`}
                >
                  {word}
                </motion.button>
              ))}
            </div>

            {/* 清除按钮 */}
            <button
              onClick={handleClear}
              disabled={!!feedback}
              className="mt-6 px-6 py-2 text-gray-500 hover:text-gray-700 text-sm font-medium disabled:opacity-50"
            >
              {t('game.clear')}
            </button>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
