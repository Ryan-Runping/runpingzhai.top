import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, Lightbulb } from 'lucide-react'
import type { GameProps } from './types'
import type { HangmanQuestion, GameResult, WrongAnswer } from '../types'
import GameHeader from './GameHeader'
import GameResultScreen from './GameResultScreen'
import { useLanguage } from '../i18n/LanguageContext'

const MAX_WRONG = 6
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

export default function HangmanGame({ bank, game, onExit }: GameProps) {
  const { t } = useLanguage()
  const gameName = t(`game.${game.id}.name`)
  const questions = bank.questions as HangmanQuestion[]
  const [currentIndex, setCurrentIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [guessedLetters, setGuessedLetters] = useState<Set<string>>(new Set())
  const [wrongCount, setWrongCount] = useState(0)
  const [finished, setFinished] = useState(false)
  const [roundFinished, setRoundFinished] = useState(false)
  const [roundWon, setRoundWon] = useState(false)
  const [startTime, setStartTime] = useState(Date.now())
  const [streak, setStreak] = useState(0)
  const [wrongAnswers, setWrongAnswers] = useState<WrongAnswer[]>([])

  const currentQ = questions[currentIndex]
  const word = currentQ.word.toUpperCase()

  const handleGuess = useCallback((letter: string) => {
    if (guessedLetters.has(letter) || roundFinished) return
    const newGuessed = new Set(guessedLetters)
    newGuessed.add(letter)
    setGuessedLetters(newGuessed)

    if (!word.includes(letter)) {
      const newWrong = wrongCount + 1
      setWrongCount(newWrong)
      if (newWrong >= MAX_WRONG) {
        setRoundFinished(true)
        setRoundWon(false)
        setStreak(0)
      }
    } else {
      // 检查是否全部猜出
      const allGuessed = word.split('').every(
        ch => ch === ' ' || newGuessed.has(ch)
      )
      if (allGuessed) {
        const bonus = Math.min(streak, 5) * 5
        const lifeBonus = (MAX_WRONG - wrongCount) * 3
        setScore(s => s + 20 + bonus + lifeBonus)
        setCorrectCount(c => c + 1)
        setStreak(s => s + 1)
        setRoundFinished(true)
        setRoundWon(true)
      }
    }
  }, [guessedLetters, roundFinished, word, wrongCount, streak])

  const handleNext = () => {
    // 如果这一轮失败了，记录错题
    if (!roundWon) {
      setWrongAnswers(prev => [...prev, {
        question: currentQ.hint,
        userAnswer: Array.from(guessedLetters).join(', '),
        correctAnswer: word,
      }])
    }
    if (currentIndex + 1 >= questions.length) {
      setFinished(true)
    } else {
      setCurrentIndex(i => i + 1)
      setGuessedLetters(new Set())
      setWrongCount(0)
      setRoundFinished(false)
      setRoundWon(false)
    }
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
          setGuessedLetters(new Set()); setWrongCount(0);
          setRoundFinished(false); setRoundWon(false); setStreak(0); setWrongAnswers([]);
          setStartTime(Date.now());
        }}
        onExit={onExit}
      />
    )
  }

  // 火柴人部件
  const hangmanParts = [
    // 头
    <circle key="head" cx="200" cy="80" r="20" stroke="currentColor" strokeWidth="3" fill="none" />,
    // 身体
    <line key="body" x1="200" y1="100" x2="200" y2="160" stroke="currentColor" strokeWidth="3" />,
    // 左臂
    <line key="leftArm" x1="200" y1="120" x2="170" y2="145" stroke="currentColor" strokeWidth="3" />,
    // 右臂
    <line key="rightArm" x1="200" y1="120" x2="230" y2="145" stroke="currentColor" strokeWidth="3" />,
    // 左腿
    <line key="leftLeg" x1="200" y1="160" x2="175" y2="195" stroke="currentColor" strokeWidth="3" />,
    // 右腿
    <line key="rightLeg" x1="200" y1="160" x2="225" y2="195" stroke="currentColor" strokeWidth="3" />,
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-gray-200">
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
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            {/* 火柴人绘图 */}
            <div className="bg-white rounded-2xl shadow-lg p-4 flex items-center justify-center">
              <svg width="300" height="220" className="text-gray-700">
                {/* 绞架 */}
                <line x1="60" y1="210" x2="160" y2="210" stroke="currentColor" strokeWidth="3" />
                <line x1="110" y1="210" x2="110" y2="30" stroke="currentColor" strokeWidth="3" />
                <line x1="110" y1="30" x2="200" y2="30" stroke="currentColor" strokeWidth="3" />
                <line x1="200" y1="30" x2="200" y2="60" stroke="currentColor" strokeWidth="3" />
                {/* 火柴人 */}
                {hangmanParts.slice(0, wrongCount)}
              </svg>
              <div className="ml-4 text-center">
                <p className="text-sm text-gray-400 mb-1">{t('hangman.lives')}</p>
                <div className="flex gap-1">
                  {Array.from({ length: MAX_WRONG }).map((_, i) => (
                    <span key={i} className={`${i < wrongCount ? 'opacity-20' : ''}`}>
                      <Heart className="text-red-500" size={18} fill={i < wrongCount ? 'none' : 'currentColor'} />
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* 提示 */}
            <div className="text-center">
              <span className="text-sm bg-yellow-50 text-yellow-700 px-3 py-1 rounded-full inline-flex items-center gap-1">
                <Lightbulb size={14} /> {t('game.hint')}: {currentQ.hint}
              </span>
            </div>

            {/* 单词显示 */}
            <div className="flex justify-center flex-wrap gap-2">
              {word.split('').map((ch, i) => (
                <motion.div
                  key={i}
                  initial={{ rotateX: 90 }}
                  animate={{ rotateX: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`w-10 h-12 border-b-4 flex items-center justify-center text-2xl font-bold ${
                    ch === ' '
                      ? 'border-transparent w-4'
                      : guessedLetters.has(ch) || (roundFinished && !roundWon)
                        ? guessedLetters.has(ch)
                          ? 'border-green-500 text-green-700'
                          : 'border-red-400 text-red-500'
                        : 'border-gray-300 text-transparent'
                  }`}
                >
                  {ch === ' ' ? '' : (guessedLetters.has(ch) || roundFinished) ? ch : '_'}
                </motion.div>
              ))}
            </div>

            {/* 字母键盘 */}
            {!roundFinished ? (
              <div className="flex flex-wrap justify-center gap-1.5 max-w-lg mx-auto">
                {ALPHABET.map(letter => {
                  const used = guessedLetters.has(letter)
                  const inWord = word.includes(letter)
                  return (
                    <motion.button
                      key={letter}
                      whileHover={!used ? { scale: 1.1 } : {}}
                      whileTap={!used ? { scale: 0.9 } : {}}
                      onClick={() => handleGuess(letter)}
                      disabled={used}
                      className={`w-10 h-10 rounded-lg font-bold text-sm transition-all ${
                        used
                          ? inWord
                            ? 'bg-green-100 text-green-600 border border-green-300'
                            : 'bg-red-100 text-red-400 border border-red-200'
                          : 'bg-white text-gray-700 border border-gray-200 hover:bg-blue-50 hover:border-blue-300 shadow-sm'
                      }`}
                    >
                      {letter}
                    </motion.button>
                  )
                })}
              </div>
            ) : (
              <div className="space-y-4">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className={`text-center text-2xl font-bold ${roundWon ? 'text-green-600' : 'text-red-500'}`}
                >
                  {roundWon ? t('hangman.correct') : t('hangman.wrong').replace('{word}', word)}
                </motion.div>
                <button
                  onClick={handleNext}
                  className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors"
                >
                  {currentIndex + 1 >= questions.length ? t('game.viewResult') : t('game.next')}
                </button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
