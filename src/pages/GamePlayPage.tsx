import { useParams, useNavigate } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import { AlertCircle } from 'lucide-react'
import { getAllBanks } from '../data/questionBanks'
import { gameTemplates } from '../data/gameTemplates'
import { useLanguage } from '../i18n/LanguageContext'

// Lazy load game components for code splitting
const QuizGame = lazy(() => import('../games/QuizGame'))
const SpinWheelGame = lazy(() => import('../games/SpinWheelGame'))
const WhackAMoleGame = lazy(() => import('../games/WhackAMoleGame'))
const MemoryCardsGame = lazy(() => import('../games/MemoryCardsGame'))
const TreasureBoxGame = lazy(() => import('../games/TreasureBoxGame'))
const AnagramGame = lazy(() => import('../games/AnagramGame'))
const SentenceOrderGame = lazy(() => import('../games/SentenceOrderGame'))
const GroupSortGame = lazy(() => import('../games/GroupSortGame'))
const TrueFalseGame = lazy(() => import('../games/TrueFalseGame'))
const FillBlankGame = lazy(() => import('../games/FillBlankGame'))
const BalloonPopGame = lazy(() => import('../games/BalloonPopGame'))
const MazeChaseGame = lazy(() => import('../games/MazeChaseGame'))
const HangmanGame = lazy(() => import('../games/HangmanGame'))
const WordSearchGame = lazy(() => import('../games/WordSearchGame'))
const SpeedMatchGame = lazy(() => import('../games/SpeedMatchGame'))
const BombGame = lazy(() => import('../games/BombGame'))

export default function GamePlayPage() {
  const { gameId, bankId } = useParams()
  const navigate = useNavigate()
  const { t } = useLanguage()

  const bank = getAllBanks().find(b => b.id === bankId)
  const game = gameTemplates.find(g => g.id === gameId)

  if (!bank || !game) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <AlertCircle className="mx-auto mb-4 text-gray-300" size={56} />
          <p className="text-lg text-gray-600 mb-4">{t('play.notfound')}</p>
          <button onClick={() => navigate('/')} className="text-blue-600 hover:underline">{t('play.back')}</button>
        </div>
      </div>
    )
  }

  const handleExit = () => {
    navigate(`/game/${gameId}`)
  }

  const gameProps = {
    bank,
    game,
    onExit: handleExit,
  }

  const renderGame = () => {
    switch (gameId) {
      case 'quiz':
        return <QuizGame {...gameProps} />
      case 'spin-wheel':
        return <SpinWheelGame {...gameProps} />
      case 'whack-a-mole':
        return <WhackAMoleGame {...gameProps} />
      case 'memory-cards':
        return <MemoryCardsGame {...gameProps} />
      case 'treasure-box':
        return <TreasureBoxGame {...gameProps} />
      case 'anagram':
        return <AnagramGame {...gameProps} />
      case 'sentence-order':
        return <SentenceOrderGame {...gameProps} />
      case 'group-sort':
        return <GroupSortGame {...gameProps} />
      case 'true-false':
        return <TrueFalseGame {...gameProps} />
      case 'fill-blank':
        return <FillBlankGame {...gameProps} />
      case 'balloon-pop':
        return <BalloonPopGame {...gameProps} />
      case 'maze-chase':
        return <MazeChaseGame {...gameProps} />
      case 'hangman':
        return <HangmanGame {...gameProps} />
      case 'word-search':
        return <WordSearchGame {...gameProps} />
      case 'speed-match':
        return <SpeedMatchGame {...gameProps} />
      case 'bomb-game':
        return <BombGame {...gameProps} />
      default:
        return <div>{t('play.unknown')}</div>
    }
  }

  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="animate-pulse text-gray-400 text-lg">Loading...</div>
      </div>
    }>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        {renderGame()}
      </div>
    </Suspense>
  )
}
