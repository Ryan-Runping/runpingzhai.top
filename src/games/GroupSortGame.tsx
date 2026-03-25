import { useState, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { GameProps } from './types'
import type { GroupSortQuestion, GameResult } from '../types'
import GameResultScreen from './GameResultScreen'
import { useLanguage } from '../i18n/LanguageContext'

interface DragItem {
  text: string
  originalGroup: string
  placed: boolean
}

export default function GroupSortGame({ bank, game, onExit }: GameProps) {
  const { t } = useLanguage()
  const gameName = t(`game.${game.id}.name`)
  const question = bank.questions[0] as GroupSortQuestion
  const groups = question.groups

  // 所有项目打散
  const allItems: DragItem[] = useMemo(() => {
    const items: DragItem[] = []
    groups.forEach(group => {
      group.items.forEach(item => {
        items.push({ text: item, originalGroup: group.name, placed: false })
      })
    })
    // 洗牌
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]]
    }
    return items
  }, []) // eslint-disable-line

  const [placements, setPlacements] = useState<Record<string, string[]>>(() => {
    const init: Record<string, string[]> = {}
    groups.forEach(g => { init[g.name] = [] })
    return init
  })
  const [placedItems, setPlacedItems] = useState<Set<string>>(new Set())
  const [selectedItem, setSelectedItem] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [finished, setFinished] = useState(false)
  const [startTime] = useState(Date.now())
  const [feedback, setFeedback] = useState<{ text: string; type: 'correct' | 'wrong' } | null>(null)

  const totalItems = allItems.length

  const handleSelectItem = useCallback((itemText: string) => {
    if (placedItems.has(itemText)) return
    setSelectedItem(itemText)
  }, [placedItems])

  const handlePlaceInGroup = useCallback((groupName: string) => {
    if (!selectedItem) return

    const item = allItems.find(i => i.text === selectedItem)
    if (!item) return

    if (item.originalGroup === groupName) {
      // 正确
      setPlacements(prev => ({
        ...prev,
        [groupName]: [...prev[groupName], selectedItem],
      }))
      setPlacedItems(prev => new Set(prev).add(selectedItem))
      setScore(s => s + 10)
      setFeedback({ text: t('group.correct'), type: 'correct' })

      // 检查是否全部完成
      if (placedItems.size + 1 >= totalItems) {
        setTimeout(() => setFinished(true), 800)
      }
    } else {
      // 错误
      setMistakes(m => m + 1)
      setFeedback({ text: t('group.wrong'), type: 'wrong' })
    }

    setSelectedItem(null)
    setTimeout(() => setFeedback(null), 800)
  }, [selectedItem, allItems, placedItems, totalItems])

  if (finished) {
    const correctCount = totalItems - mistakes
    const result: GameResult = {
      score,
      totalQuestions: totalItems,
      correctCount: Math.max(0, correctCount),
      timeSpent: Math.round((Date.now() - startTime) / 1000),
      accuracy: Math.max(0, (correctCount / totalItems) * 100),
    }
    return (
      <GameResultScreen
        result={result}
        gameName={gameName}
        onRestart={() => {
          const init: Record<string, string[]> = {}
          groups.forEach(g => { init[g.name] = [] })
          setPlacements(init)
          setPlacedItems(new Set())
          setSelectedItem(null)
          setScore(0)
          setMistakes(0)
          setFinished(false)
          setFeedback(null)
        }}
        onExit={onExit}
      />
    )
  }

  const groupColors = ['bg-blue-50 border-blue-200', 'bg-green-50 border-green-200', 'bg-purple-50 border-purple-200', 'bg-orange-50 border-orange-200']
  const groupHeaderColors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500']

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
      {/* 头部 */}
      <div className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onExit} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <span className="text-2xl">{game.icon}</span>
            <span className="font-semibold text-gray-800">{gameName}</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-rose-50 px-3 py-1.5 rounded-lg">
              <span className="text-sm text-rose-600">{t('game.score')}</span>
              <span className="font-bold text-rose-700">{score}</span>
            </div>
            <div className="text-sm text-gray-500">
              {placedItems.size} / {totalItems}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <p className="text-center text-gray-500 mb-2">{t('group.instruction')}</p>

        {/* 反馈 */}
        <div className="h-10 flex items-center justify-center">
          <AnimatePresence>
            {feedback && (
              <motion.p
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ opacity: 0 }}
                className={`text-xl font-bold ${feedback.type === 'correct' ? 'text-green-500' : 'text-red-500'}`}
              >
                {feedback.text}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* 分组区域 */}
        <div className={`grid gap-4 mb-8`} style={{ gridTemplateColumns: `repeat(${Math.min(groups.length, 4)}, 1fr)` }}>
          {groups.map((group, i) => (
            <motion.button
              key={group.name}
              onClick={() => handlePlaceInGroup(group.name)}
              className={`rounded-2xl border-2 p-4 min-h-[200px] transition-all cursor-pointer ${groupColors[i % groupColors.length]} ${
                selectedItem ? 'hover:shadow-lg hover:scale-[1.02]' : ''
              }`}
            >
              <div className={`${groupHeaderColors[i % groupHeaderColors.length]} text-white rounded-lg px-3 py-2 mb-3 text-center font-bold`}>
                {group.name}
              </div>
              <div className="flex flex-wrap gap-2">
                {placements[group.name]?.map((item, j) => (
                  <motion.span
                    key={j}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="bg-white px-3 py-1.5 rounded-lg text-sm font-medium shadow-sm"
                  >
                    {item}
                  </motion.span>
                ))}
              </div>
            </motion.button>
          ))}
        </div>

        {/* 待分类的项目 */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <p className="text-sm text-gray-400 mb-3">{t('group.pickItem')}</p>
          <div className="flex flex-wrap gap-3 justify-center">
            {allItems.map((item, i) => (
              <motion.button
                key={i}
                onClick={() => handleSelectItem(item.text)}
                disabled={placedItems.has(item.text)}
                whileHover={!placedItems.has(item.text) ? { scale: 1.05 } : {}}
                whileTap={!placedItems.has(item.text) ? { scale: 0.95 } : {}}
                className={`px-5 py-3 rounded-xl font-medium text-lg transition-all ${
                  placedItems.has(item.text)
                    ? 'bg-gray-100 text-gray-300 border-2 border-gray-200'
                    : selectedItem === item.text
                    ? 'bg-rose-100 text-rose-700 border-2 border-rose-400 shadow-lg ring-2 ring-rose-300'
                    : 'bg-white text-gray-800 border-2 border-gray-200 hover:border-rose-300 hover:bg-rose-50 shadow-md cursor-pointer'
                }`}
              >
                {item.text}
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
