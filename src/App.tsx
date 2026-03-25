import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import GameDetailPage from './pages/GameDetailPage'
import GamePlayPage from './pages/GamePlayPage'
import CustomBankEditorPage from './pages/CustomBankEditorPage'
import Layout from './components/Layout'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/game/:gameId" element={<GameDetailPage />} />
        <Route path="/game/:gameId/custom" element={<CustomBankEditorPage />} />
      </Route>
      {/* 游戏进行页面不使用 Layout（全屏模式） */}
      <Route path="/play/:gameId/:bankId" element={<GamePlayPage />} />
    </Routes>
  )
}

export default App
