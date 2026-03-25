import type { QuestionBank, GameTemplate } from '../types'

export interface GameProps {
  bank: QuestionBank
  game: GameTemplate
  onExit: () => void
}
