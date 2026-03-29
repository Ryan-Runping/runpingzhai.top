import { useState, useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { User, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react'
import type { GameProps } from './types'
import type { MazeChaseQuestion, GameResult, WrongAnswer } from '../types'
import GameHeader from './GameHeader'
import GameResultScreen from './GameResultScreen'
import { useLanguage } from '../i18n/LanguageContext'

const GRID_SIZE = 7
const CELL_SIZE = 56

interface Position { x: number; y: number }

export default function MazeChaseGame({ bank, game, onExit }: GameProps) {
  const { t } = useLanguage()
  const gameName = t(`game.${game.id}.name`)
  const questions = bank.questions as MazeChaseQuestion[]
  const [currentIndex, setCurrentIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [finished, setFinished] = useState(false)
  const [startTime, setStartTime] = useState(Date.now())
  const [timeLeft, setTimeLeft] = useState(15)
  const [streak, setStreak] = useState(0)
  const [player, setPlayer] = useState<Position>({ x: 3, y: 3 })
  const [collected, setCollected] = useState<number | null>(null)
  const [isCorrect, setIsCorrect] = useState(false)
  const [wrongAnswers, setWrongAnswers] = useState<WrongAnswer[]>([])

  const currentQ = questions[currentIndex]

  // 随机放置选项
  const optionPositions = useMemo(() => {
    const all = [currentQ.correctAnswer, ...currentQ.wrongAnswers]
    const shuffled = all.sort(() => Math.random() - 0.5)
    const positions: { text: string; pos: Position; isCorrect: boolean }[] = []
    const used = new Set<string>()
    used.add('3,3') // player start

    shuffled.forEach(text => {
      let attempts = 0
      while (attempts < 50) {
        const x = Math.floor(Math.random() * GRID_SIZE)
        const y = Math.floor(Math.random() * GRID_SIZE)
        const key = `${x},${y}`
        if (!used.has(key) && (Math.abs(x - 3) > 1 || Math.abs(y - 3) > 1)) {
          used.add(key)
          positions.push({ text, pos: { x, y }, isCorrect: text === currentQ.correctAnswer })
          break
        }
        attempts++
      }
    })
    return positions
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex])

  // 键盘控制
  const handleMove = useCallback((dx: number, dy: number) => {
    if (collected !== null) return
    setPlayer(prev => {
      const nx = Math.max(0, Math.min(GRID_SIZE - 1, prev.x + dx))
      const ny = Math.max(0, Math.min(GRID_SIZE - 1, prev.y + dy))
      return { x: nx, y: ny }
    })
  }, [collected])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
        case 'w': handleMove(0, -1); break
        case 'ArrowDown':
        case 's': handleMove(0, 1); break
        case 'ArrowLeft':
        case 'a': handleMove(-1, 0); break
        case 'ArrowRight':
        case 'd': handleMove(1, 0); break
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleMove])

  // 碰撞检测
  useEffect(() => {
    if (collected !== null) return
    const hitIndex = optionPositions.findIndex(
      opt => opt.pos.x === player.x && opt.pos.y === player.y
    )
    if (hitIndex >= 0) {
      const opt = optionPositions[hitIndex]
      setCollected(hitIndex)
      setIsCorrect(opt.isCorrect)
      if (opt.isCorrect) {
        const bonus = Math.min(streak, 5) * 5
        setScore(s => s + 15 + bonus)
        setCorrectCount(c => c + 1)
        setStreak(s => s + 1)
      } else {
        setStreak(0)
        setWrongAnswers(prev => [...prev, {
          question: currentQ.question,
          userAnswer: opt.text,
          correctAnswer: currentQ.correctAnswer,
        }])
      }

      setTimeout(() => {
        if (currentIndex + 1 >= questions.length) {
          setFinished(true)
        } else {
          setCurrentIndex(i => i + 1)
          setCollected(null)
          setIsCorrect(false)
          setPlayer({ x: 3, y: 3 })
          setTimeLeft(15)
        }
      }, 1200)
    }
  }, [player, optionPositions, collected, currentIndex, questions.length, streak])

  // 倒计时
  useEffect(() => {
    if (collected !== null || finished) return
    if (timeLeft <= 0) {
      setCollected(-1)
      setIsCorrect(false)
      setStreak(0)
      setWrongAnswers(prev => [...prev, {
        question: questions[currentIndex].question,
        userAnswer: '',
        correctAnswer: questions[currentIndex].correctAnswer,
      }])
      setTimeout(() => {
        if (currentIndex + 1 >= questions.length) {
          setFinished(true)
        } else {
          setCurrentIndex(i => i + 1)
          setCollected(null)
          setPlayer({ x: 3, y: 3 })
          setTimeLeft(15)
        }
      }, 1200)
      return
    }
    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000)
    return () => clearTimeout(timer)
  }, [collected, finished, timeLeft, currentIndex, questions.length])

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
          setCollected(null); setIsCorrect(false); setPlayer({ x: 3, y: 3 }); setTimeLeft(15); setStreak(0); setWrongAnswers([]);
          setStartTime(Date.now());
        }}
        onExit={onExit}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-lime-50 to-green-100">
      <GameHeader
        gameName={gameName}
        gameId={game.id}
        score={score}
        current={currentIndex + 1}
        total={questions.length}
        onExit={onExit}
      />
      <div className="max-w-xl mx-auto px-4 pt-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {/* 问题 */}
            <div className="bg-white rounded-xl shadow-lg p-4 text-center">
              <p className="text-lg font-bold text-gray-900">{t('maze.question').replace('{question}', currentQ.question)}</p>
              <p className="text-sm text-gray-400 mt-1">{t('maze.instruction')}</p>
            </div>

            {/* 迷宫网格 */}
            <div className="flex justify-center">
              <div
                className="relative bg-white rounded-xl shadow-lg border-2 border-green-200"
                style={{ width: GRID_SIZE * CELL_SIZE, height: GRID_SIZE * CELL_SIZE }}
              >
                {/* 网格线 */}
                {Array.from({ length: GRID_SIZE }).map((_, row) =>
                  Array.from({ length: GRID_SIZE }).map((_, col) => (
                    <div
                      key={`${row}-${col}`}
                      className="absolute border border-green-50"
                      style={{
                        left: col * CELL_SIZE,
                        top: row * CELL_SIZE,
                        width: CELL_SIZE,
                        height: CELL_SIZE,
                      }}
                    />
                  ))
                )}

                {/* 选项方块 */}
                {optionPositions.map((opt, i) => (
                  <motion.div
                    key={i}
                    className={`absolute rounded-lg flex items-center justify-center text-xs font-bold text-white shadow-md ${
                      collected === i
                        ? opt.isCorrect ? 'bg-green-500' : 'bg-red-500'
                        : opt.isCorrect ? 'bg-emerald-500' : 'bg-orange-500'
                    }`}
                    animate={{
                      scale: collected === i ? [1, 1.3, 0] : 1,
                      opacity: collected !== null && collected !== i ? 0.4 : 1,
                    }}
                    style={{
                      left: opt.pos.x * CELL_SIZE + 4,
                      top: opt.pos.y * CELL_SIZE + 4,
                      width: CELL_SIZE - 8,
                      height: CELL_SIZE - 8,
                    }}
                  >
                    {opt.text}
                  </motion.div>
                ))}

                {/* 玩家 */}
                <motion.div
                  className="absolute text-3xl flex items-center justify-center pointer-events-none"
                  animate={{
                    left: player.x * CELL_SIZE,
                    top: player.y * CELL_SIZE,
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  style={{ width: CELL_SIZE, height: CELL_SIZE }}
                >
                  <User className="text-blue-600" size={32} />
                </motion.div>
              </div>
            </div>

            {/* 移动端方向键 */}
            <div className="flex justify-center">
              <div className="grid grid-cols-3 gap-1 w-36">
                <div />
                <button onClick={() => handleMove(0, -1)} className="bg-white rounded-lg shadow p-3 flex items-center justify-center active:bg-gray-100"><ArrowUp size={20} /></button>
                <div />
                <button onClick={() => handleMove(-1, 0)} className="bg-white rounded-lg shadow p-3 flex items-center justify-center active:bg-gray-100"><ArrowLeft size={20} /></button>
                <button onClick={() => handleMove(0, 1)} className="bg-white rounded-lg shadow p-3 flex items-center justify-center active:bg-gray-100"><ArrowDown size={20} /></button>
                <button onClick={() => handleMove(1, 0)} className="bg-white rounded-lg shadow p-3 flex items-center justify-center active:bg-gray-100"><ArrowRight size={20} /></button>
              </div>
            </div>

            {/* 反馈 */}
            {collected !== null && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`text-center text-xl font-bold ${isCorrect ? 'text-green-600' : 'text-red-500'}`}
              >
                {isCorrect ? t('maze.correct') : collected === -1 ? t('maze.timeout') : t('maze.wrong').replace('{answer}', currentQ.correctAnswer)}
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
