import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { GameProps } from './types'
import type { SpinWheelItem } from '../types'
import { useLanguage } from '../i18n/LanguageContext'

export default function SpinWheelGame({ bank, game, onExit }: GameProps) {
  const { t } = useLanguage()
  const gameName = t(`game.${game.id}.name`)
  const items = bank.questions as SpinWheelItem[]
  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [selectedItem, setSelectedItem] = useState<SpinWheelItem | null>(null)
  const [showResult, setShowResult] = useState(false)
  const spinRef = useRef(0)

  const colors = [
    '#3B82F6', '#EF4444', '#10B981', '#F59E0B',
    '#8B5CF6', '#EC4899', '#06B6D4', '#F97316',
  ]

  const segmentAngle = 360 / items.length

  const spin = useCallback(() => {
    if (spinning) return
    setSpinning(true)
    setShowResult(false)
    setSelectedItem(null)

    const extraRotations = 5 + Math.random() * 5
    const targetAngle = Math.random() * 360
    const totalRotation = extraRotations * 360 + targetAngle

    spinRef.current = rotation + totalRotation
    setRotation(spinRef.current)

    setTimeout(() => {
      // 计算停在哪个区域
      const normalizedAngle = (360 - (spinRef.current % 360)) % 360
      const index = Math.floor(normalizedAngle / segmentAngle) % items.length
      setSelectedItem(items[index])
      setShowResult(true)
      setSpinning(false)
    }, 4000)
  }, [spinning, rotation, items, segmentAngle])

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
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
          <span className="text-sm text-gray-500">{bank.title}</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 flex flex-col items-center">
        {/* 转盘 */}
        <div className="relative mb-8">
          {/* 指针 */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
            <div className="w-0 h-0 border-l-[16px] border-r-[16px] border-t-[28px] border-l-transparent border-r-transparent border-t-red-500 drop-shadow-lg" />
          </div>

          {/* 转盘本体 */}
          <motion.div
            className="w-80 h-80 sm:w-96 sm:h-96 rounded-full relative overflow-hidden shadow-2xl border-4 border-white"
            animate={{ rotate: rotation }}
            transition={{ duration: 4, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <svg viewBox="0 0 400 400" className="w-full h-full">
              {items.map((item, i) => {
                const startAngle = i * segmentAngle
                const endAngle = (i + 1) * segmentAngle
                const startRad = (startAngle - 90) * Math.PI / 180
                const endRad = (endAngle - 90) * Math.PI / 180
                const x1 = 200 + 200 * Math.cos(startRad)
                const y1 = 200 + 200 * Math.sin(startRad)
                const x2 = 200 + 200 * Math.cos(endRad)
                const y2 = 200 + 200 * Math.sin(endRad)
                const largeArc = segmentAngle > 180 ? 1 : 0

                const midAngle = (startAngle + segmentAngle / 2 - 90) * Math.PI / 180
                const textX = 200 + 120 * Math.cos(midAngle)
                const textY = 200 + 120 * Math.sin(midAngle)
                const textRotation = startAngle + segmentAngle / 2

                return (
                  <g key={i}>
                    <path
                      d={`M200,200 L${x1},${y1} A200,200 0 ${largeArc},1 ${x2},${y2} Z`}
                      fill={colors[i % colors.length]}
                    />
                    <text
                      x={textX}
                      y={textY}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="white"
                      fontSize="16"
                      fontWeight="bold"
                      transform={`rotate(${textRotation}, ${textX}, ${textY})`}
                    >
                      {item.label}
                    </text>
                  </g>
                )
              })}
              {/* 中心圆 */}
              <circle cx="200" cy="200" r="30" fill="white" />
              <text x="200" y="200" textAnchor="middle" dominantBaseline="middle" fontSize="20">
                🎡
              </text>
            </svg>
          </motion.div>
        </div>

        {/* 转按钮 */}
        <motion.button
          onClick={spin}
          disabled={spinning}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`px-12 py-4 rounded-2xl text-white font-bold text-xl shadow-lg transition-all ${
            spinning
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 shadow-purple-500/30'
          }`}
        >
          {spinning ? t('spin.spinning') : t('spin.start')}
        </motion.button>

        {/* 结果显示 */}
        <AnimatePresence>
          {showResult && selectedItem && (
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-8 bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center"
            >
              <span className="text-4xl block mb-3">🎉</span>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                {selectedItem.label}
              </h3>
              {selectedItem.question && (
                <div className="bg-purple-50 rounded-xl p-4 mt-4">
                  <p className="text-purple-800 font-medium text-lg">{selectedItem.question}</p>
                  {selectedItem.answer && (
                    <details className="mt-3">
                      <summary className="text-sm text-purple-500 cursor-pointer hover:text-purple-700">
                        {t('spin.showAnswer')}
                      </summary>
                      <p className="mt-2 text-purple-700 font-semibold">{selectedItem.answer}</p>
                    </details>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
