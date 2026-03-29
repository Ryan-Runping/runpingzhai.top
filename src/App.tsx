import { Routes, Route, Navigate } from 'react-router-dom'
import HomePage from './pages/HomePage'
import GameDetailPage from './pages/GameDetailPage'
import GamePlayPage from './pages/GamePlayPage'
import CustomBankEditorPage from './pages/CustomBankEditorPage'
import LoginPage from './pages/LoginPage'
import MyBanksPage from './pages/MyBanksPage'
import Layout from './components/Layout'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/game/:gameId" element={<GameDetailPage />} />
        <Route path="/game/:gameId/custom" element={<CustomBankEditorPage />} />
        <Route path="/my-banks" element={<MyBanksPage />} />
      </Route>
      {/* 登录页面（全屏模式，不使用 Layout） */}
      <Route path="/login" element={<LoginPage />} />
      {/* 游戏进行页面不使用 Layout（全屏模式） */}
      <Route path="/play/:gameId/:bankId" element={<GamePlayPage />} />
      {/* 404 fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
