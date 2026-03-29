import {
  Target,
  RotateCw,
  Hammer,
  Layers,
  Package,
  CaseSensitive,
  FileText,
  Tags,
  CheckCircle,
  PenTool,
  CircleDot,
  PersonStanding,
  Skull,
  Search,
  Zap,
  Bomb,
  type LucideIcon,
} from 'lucide-react'

/** 游戏 ID → Lucide 图标映射 */
const gameIconMap: Record<string, LucideIcon> = {
  quiz: Target,
  'spin-wheel': RotateCw,
  'whack-a-mole': Hammer,
  'memory-cards': Layers,
  'treasure-box': Package,
  anagram: CaseSensitive,
  'sentence-order': FileText,
  'group-sort': Tags,
  'true-false': CheckCircle,
  'fill-blank': PenTool,
  'balloon-pop': CircleDot,
  'maze-chase': PersonStanding,
  hangman: Skull,
  'word-search': Search,
  'speed-match': Zap,
  'bomb-game': Bomb,
}

interface GameIconProps {
  gameId: string
  className?: string
  size?: number
  strokeWidth?: number
}

/** 通用游戏图标组件 —— 根据 gameId 渲染对应 Lucide 图标 */
export default function GameIcon({ gameId, className = '', size = 24, strokeWidth = 2 }: GameIconProps) {
  const Icon = gameIconMap[gameId]
  if (!Icon) return null
  return <Icon className={className} size={size} strokeWidth={strokeWidth} />
}

/** 获取某个 gameId 对应的 Lucide 图标组件 */
export function getGameIcon(gameId: string): LucideIcon | null {
  return gameIconMap[gameId] || null
}
