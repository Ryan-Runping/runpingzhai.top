import { useState, useMemo, useCallback } from 'react'
import { motion } from 'framer-motion'
import type { GameProps } from './types'
import type { WordSearchQuestion, GameResult } from '../types'
import GameHeader from './GameHeader'
import GameResultScreen from './GameResultScreen'
import { useLanguage } from '../i18n/LanguageContext'

const GRID_SIZE = 10
const DIRECTIONS = [
  [0, 1],   // 右
  [1, 0],   // 下
  [1, 1],   // 右下
  [0, -1],  // 左
  [-1, 0],  // 上
  [-1, -1], // 左上
  [1, -1],  // 左下
  [-1, 1],  // 右上
]

function generateGrid(words: string[]): { grid: string[][]; wordPositions: Map<string, [number, number][]> } {
  const grid: string[][] = Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => '')
  )
  const wordPositions = new Map<string, [number, number][]>()

  // 放置单词
  for (const word of words) {
    const upper = word.toUpperCase()
    let placed = false
    for (let attempt = 0; attempt < 100 && !placed; attempt++) {
      const dir = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)]
      const row = Math.floor(Math.random() * GRID_SIZE)
      const col = Math.floor(Math.random() * GRID_SIZE)

      // 检查是否能放
      let canPlace = true
      const positions: [number, number][] = []
      for (let i = 0; i < upper.length; i++) {
        const r = row + dir[0] * i
        const c = col + dir[1] * i
        if (r < 0 || r >= GRID_SIZE || c < 0 || c >= GRID_SIZE) { canPlace = false; break }
        if (grid[r][c] !== '' && grid[r][c] !== upper[i]) { canPlace = false; break }
        positions.push([r, c])
      }

      if (canPlace) {
        for (let i = 0; i < upper.length; i++) {
          grid[positions[i][0]][positions[i][1]] = upper[i]
        }
        wordPositions.set(upper, positions)
        placed = true
      }
    }
  }

  // 填充空格
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] === '') {
        grid[r][c] = String.fromCharCode(65 + Math.floor(Math.random() * 26))
      }
    }
  }

  return { grid, wordPositions }
}

export default function WordSearchGame({ bank, game, onExit }: GameProps) {
  const { t } = useLanguage()
  const gameName = t(`game.${game.id}.name`)
  const allQuestions = bank.questions as WordSearchQuestion[]
  const words = useMemo(() => {
    const allWords: string[] = []
    allQuestions.forEach(q => allWords.push(...q.words))
    return allWords.slice(0, 8) // 限制8个词
  }, [allQuestions])

  const { grid, wordPositions } = useMemo(() => generateGrid(words), [words])
  const [found, setFound] = useState<Set<string>>(new Set())
  const [selecting, setSelecting] = useState<[number, number][]>([])
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const [startTime, setStartTime] = useState(Date.now())
  const [streak, setStreak] = useState(0)

  // 获取所有已找到单词的格子坐标
  const foundCells = useMemo(() => {
    const cells = new Set<string>()
    found.forEach(w => {
      const positions = wordPositions.get(w.toUpperCase())
      positions?.forEach(([r, c]) => cells.add(`${r},${c}`))
    })
    return cells
  }, [found, wordPositions])

  const selectingSet = useMemo(() =>
    new Set(selecting.map(([r, c]) => `${r},${c}`)),
    [selecting]
  )

  const handleCellClick = useCallback((row: number, col: number) => {
    if (finished) return

    setSelecting(prev => {
      const existing = prev.findIndex(([r, c]) => r === row && c === col)
      if (existing >= 0) {
        return prev.filter((_, i) => i !== existing)
      }
      const next = [...prev, [row, col] as [number, number]]

      // 检查选中的格子是否组成一个单词
      const selectedLetters = next.map(([r, c]) => grid[r][c]).join('')
      const upperWords = words.map(w => w.toUpperCase())

      for (const w of upperWords) {
        if (selectedLetters === w && !found.has(w)) {
          // 找到单词 - 使用 setTimeout 延迟更新避免在 updater 内调用其他 setState
          setTimeout(() => {
            setFound(prev => {
              const newFound = new Set(prev)
              newFound.add(w)
              if (newFound.size >= words.length) {
                setTimeout(() => setFinished(true), 800)
              }
              return newFound
            })
            setScore(s => s + 20 + Math.min(streak, 5) * 5)
            setStreak(s => s + 1)
          }, 0)
          return []
        }
      }

      // 如果选了太多格子，重置
      if (next.length > Math.max(...words.map(w => w.length)) + 2) {
        return [[row, col] as [number, number]]
      }
      return next
    })
  }, [finished, grid, words, found, streak])

  const handleClear = () => setSelecting([])

  if (finished) {
    const result: GameResult = {
      score,
      totalQuestions: words.length,
      correctCount: found.size,
      timeSpent: Math.round((Date.now() - startTime) / 1000),
      accuracy: Math.round((found.size / words.length) * 100),
    }
    return (
      <GameResultScreen
        result={result}
        gameName={gameName}
        onRestart={() => {
          setFound(new Set()); setSelecting([]);
          setScore(0); setFinished(false); setStreak(0);
          setStartTime(Date.now());
        }}
        onExit={onExit}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 to-purple-100">
      <GameHeader
        gameName={gameName}
        gameId={game.id}
        score={score}
        current={found.size}
        total={words.length}
        onExit={onExit}
      />
      <div className="max-w-lg mx-auto px-4 pt-4">
        <div className="space-y-4">
          {/* 待找单词列表 */}
          <div className="bg-white rounded-xl shadow p-3">
            <p className="text-xs text-gray-400 mb-2">{t('wordsearch.findWords')}</p>
            <div className="flex flex-wrap gap-2">
              {words.map(w => (
                <span
                  key={w}
                  className={`px-2.5 py-1 rounded-full text-sm font-medium transition-all ${
                    found.has(w.toUpperCase())
                      ? 'bg-green-100 text-green-700 line-through'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {w}
                </span>
              ))}
            </div>
          </div>

          {/* 字母网格 */}
          <div className="bg-white rounded-xl shadow-lg p-3">
            <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)` }}>
              {grid.map((row, ri) =>
                row.map((cell, ci) => {
                  const key = `${ri},${ci}`
                  const isFound = foundCells.has(key)
                  const isSelecting = selectingSet.has(key)
                  return (
                    <motion.button
                      key={key}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleCellClick(ri, ci)}
                      className={`aspect-square flex items-center justify-center font-bold text-sm rounded-md transition-all ${
                        isFound
                          ? 'bg-green-500 text-white'
                          : isSelecting
                            ? 'bg-blue-500 text-white scale-105'
                            : 'bg-gray-50 text-gray-700 hover:bg-blue-100'
                      }`}
                    >
                      {cell}
                    </motion.button>
                  )
                })
              )}
            </div>
          </div>

          {/* 操作 */}
          <div className="flex justify-center gap-3">
            <button
              onClick={handleClear}
              className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm hover:bg-gray-200 transition-colors"
            >
              {t('wordsearch.clear')}
            </button>
            <span className="text-sm text-gray-400 self-center">
              {t('wordsearch.selected').replace('{count}', String(selecting.length)).replace('{letters}', selecting.map(([r, c]) => grid[r][c]).join(''))}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
