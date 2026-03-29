import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import type { GameProps } from './types'
import type { MemoryCardPair, GameResult } from '../types'
import GameHeader from './GameHeader'
import GameResultScreen from './GameResultScreen'
import { useLanguage } from '../i18n/LanguageContext'

interface Card {
  id: number
  text: string
  pairId: number
  flipped: boolean
  matched: boolean
}

export default function MemoryCardsGame({ bank, game, onExit }: GameProps) {
  const { t } = useLanguage()
  const gameName = t(`game.${game.id}.name`)
  const pairs = bank.questions as MemoryCardPair[]
  const [cards, setCards] = useState<Card[]>([])
  const [flippedIds, setFlippedIds] = useState<number[]>([])
  const [score, setScore] = useState(0)
  const [moves, setMoves] = useState(0)
  const [matchedCount, setMatchedCount] = useState(0)
  const [finished, setFinished] = useState(false)
  const [startTime, setStartTime] = useState(Date.now())

  // 初始化卡片
  useEffect(() => {
    const allCards: Card[] = []
    pairs.forEach((pair, i) => {
      allCards.push({ id: i * 2, text: pair.card1, pairId: i, flipped: false, matched: false })
      allCards.push({ id: i * 2 + 1, text: pair.card2, pairId: i, flipped: false, matched: false })
    })
    // 洗牌
    for (let i = allCards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allCards[i], allCards[j]] = [allCards[j], allCards[i]]
    }
    setCards(allCards)
  }, [pairs])

  const handleFlip = useCallback((cardId: number) => {
    if (flippedIds.length >= 2) return
    const card = cards.find(c => c.id === cardId)
    if (!card || card.flipped || card.matched) return

    const newFlipped = [...flippedIds, cardId]
    setFlippedIds(newFlipped)
    setCards(prev => prev.map(c => c.id === cardId ? { ...c, flipped: true } : c))

    if (newFlipped.length === 2) {
      setMoves(m => m + 1)
      const [first, _second] = newFlipped.map(id => cards.find(c => c.id === id)!)
      const secondCard = cards.find(c => c.id === newFlipped[1])!

      // 检查配对（用实际点击的卡）
      const card1 = first
      const card2 = { ...secondCard, flipped: true }

      setTimeout(() => {
        if (card1.pairId === card2.pairId) {
          // 配对成功
          setCards(prev => prev.map(c =>
            c.pairId === card1.pairId ? { ...c, matched: true, flipped: true } : c
          ))
          setScore(s => s + 20)
          setMatchedCount(m => {
            const newCount = m + 1
            if (newCount >= pairs.length) {
              setTimeout(() => setFinished(true), 500)
            }
            return newCount
          })
        } else {
          // 翻回去
          setCards(prev => prev.map(c =>
            newFlipped.includes(c.id) ? { ...c, flipped: false } : c
          ))
        }
        setFlippedIds([])
      }, 800)
    }
  }, [flippedIds, cards, pairs.length])

  if (finished) {
    const result: GameResult = {
      score,
      totalQuestions: pairs.length,
      correctCount: matchedCount,
      timeSpent: Math.round((Date.now() - startTime) / 1000),
      accuracy: (matchedCount / pairs.length) * 100,
    }
    return (
      <GameResultScreen
        result={result}
        gameName={gameName}
        onRestart={() => {
          setCards([])
          setFlippedIds([])
          setScore(0)
          setMoves(0)
          setMatchedCount(0)
          setFinished(false)
          // 重新初始化
          const allCards: Card[] = []
          pairs.forEach((pair, i) => {
            allCards.push({ id: i * 2, text: pair.card1, pairId: i, flipped: false, matched: false })
            allCards.push({ id: i * 2 + 1, text: pair.card2, pairId: i, flipped: false, matched: false })
          })
          for (let i = allCards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [allCards[i], allCards[j]] = [allCards[j], allCards[i]]
          }
          setCards(allCards)
          setStartTime(Date.now())
        }}
        onExit={onExit}
      />
    )
  }

  const gridCols = cards.length <= 8 ? 4 : cards.length <= 16 ? 4 : 6

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50">
      <GameHeader
        gameName={gameName}
        gameId={game.id}
        score={score}
        current={matchedCount}
        total={pairs.length}
        onExit={onExit}
      >
        <div className="text-sm text-gray-500">{t('memory.moves').replace('{moves}', String(moves))}</div>
      </GameHeader>

      <div className="max-w-3xl mx-auto px-4 py-8">
        <p className="text-center text-gray-500 mb-6">{t('memory.instruction')}</p>

        <div className={`grid grid-cols-${gridCols} gap-3`} style={{ gridTemplateColumns: `repeat(${gridCols}, 1fr)` }}>
          {cards.map(card => (
            <motion.button
              key={card.id}
              onClick={() => handleFlip(card.id)}
              whileHover={!card.flipped && !card.matched ? { scale: 1.05 } : {}}
              whileTap={!card.flipped && !card.matched ? { scale: 0.95 } : {}}
              className={`aspect-square rounded-xl text-center font-bold flex items-center justify-center transition-all duration-300 text-sm sm:text-base ${
                card.matched
                  ? 'bg-green-100 border-2 border-green-400 text-green-700 shadow-green-200/50 shadow-lg'
                  : card.flipped
                  ? 'bg-white border-2 border-orange-400 text-gray-800 shadow-lg'
                  : 'bg-gradient-to-br from-orange-400 to-amber-500 text-white cursor-pointer shadow-md hover:shadow-xl border-2 border-orange-300'
              }`}
            >
              {card.flipped || card.matched ? (
                <span className="px-1">{card.text}</span>
              ) : (
                <span className="text-2xl">?</span>
              )}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  )
}
