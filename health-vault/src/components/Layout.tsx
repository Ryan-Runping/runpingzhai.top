import { useState, useRef, useEffect } from 'react'
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { Heart, LogOut, User, ChevronDown } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'
import { useAuth } from '../auth/AuthContext'

export default function Layout() {
  const { lang, toggleLang, t } = useLanguage()
  const { user, isLoggedIn, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const isDashboard = location.pathname.includes('dashboard')

  const [showMenu, setShowMenu] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  // 点击外部关闭菜单
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleLogout = () => {
    setShowMenu(false)
    logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="fixed top-0 left-0 right-0 z-50 h-14 flex items-center justify-between px-4 md:px-8 bg-surface/80 backdrop-blur-xl border-b border-border">
        <div className="flex items-center gap-3">
          {/* 品牌 Logo */}
          <Link to="/" className="flex items-center gap-2 no-underline">
            <Heart className="text-red-400" size={20} fill="currentColor" />
            <span className="font-bold text-base bg-gradient-to-r from-red-400 to-pink-400 bg-clip-text text-transparent">
              {t('app.title')}
            </span>
          </Link>

          {/* Dashboard 页面：显示返回上传入口 */}
          {isDashboard && (
            <>
              <div className="w-px h-5 bg-border" />
              <Link
                to="/"
                className="group flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-gray-500 hover:text-gray-200 hover:bg-white/5 transition-all"
              >
                <svg className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
                <span className="text-xs font-medium">{t('nav.back')}</span>
              </Link>
            </>
          )}
        </div>
        <div className="flex items-center gap-3">
          {/* 返回主站 */}
          <a
            href="/"
            className="group flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
            title={t('nav.mainsite')}
          >
            <svg className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <span className="text-xs font-medium">{t('nav.mainsite')}</span>
          </a>

          {/* 分隔线 */}
          <div className="w-px h-5 bg-border" />

          {/* 语言切换 */}
          <button
            onClick={toggleLang}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-gray-400 hover:text-gray-200 bg-surface-card border border-border hover:border-border-hover transition-all"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
            </svg>
            {lang === 'zh' ? 'EN' : '\u4e2d'}
          </button>

          {/* 分隔线 */}
          <div className="w-px h-5 bg-border" />

          {/* 用户区域 */}
          {isLoggedIn && user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-white/5 transition-all"
              >
                <div className="w-7 h-7 bg-gradient-to-br from-red-500 to-pink-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                  {(user.nickname || user.email || '?').charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium text-gray-300 hidden sm:block max-w-[80px] truncate">
                  {user.nickname}
                </span>
                <ChevronDown size={14} className={`text-gray-500 transition-transform ${showMenu ? 'rotate-180' : ''}`} />
              </button>

              {/* 下拉菜单 */}
              {showMenu && (
                <div className="absolute right-0 top-full mt-2 w-52 bg-surface-card border border-border rounded-xl shadow-xl py-2 z-50">
                  <div className="px-4 py-2 border-b border-border">
                    <p className="text-sm font-medium text-gray-200 truncate">{user.nickname}</p>
                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
                  >
                    <LogOut size={16} />
                    {t('header.logout')}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium bg-gradient-to-r from-red-500 to-pink-600 text-white hover:from-red-600 hover:to-pink-700 transition-all shadow-md shadow-red-500/20"
            >
              <User size={15} />
              {t('header.login')}
            </Link>
          )}
        </div>
      </nav>

      <main className="flex-1 pt-14">
        <Outlet />
      </main>

      <footer className="border-t border-border py-4 px-4 text-center">
        <p className="text-xs text-gray-500">
          HealthVault &copy; {new Date().getFullYear()} Ryan Zhai
        </p>
      </footer>
    </div>
  )
}
