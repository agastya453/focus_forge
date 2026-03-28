import { useTheme } from '../../context/ThemeContext';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';

export default function Layout({ children }) {
  const { theme, cycleTheme, THEME_LABELS } = useTheme();

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      <Sidebar />
      <BottomNav />

      {/* Mobile Header */}
      <header
        className="lg:hidden sticky top-0 z-40 flex items-center justify-between px-4 py-3 border-b backdrop-blur-md"
        style={{
          background: 'var(--bg-secondary)',
          borderColor: 'var(--border-color)',
        }}
      >
        <h1
          className="text-lg font-extrabold"
          style={{ color: 'var(--text-primary)' }}
        >
          🔥 FocusForge
        </h1>
        <button
          onClick={cycleTheme}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-all"
          style={{
            background: 'var(--bg-tertiary)',
            color: 'var(--text-secondary)',
            border: '1px solid var(--border-color)',
          }}
        >
          {THEME_LABELS[theme]}
        </button>
      </header>

      {/* Main Content */}
      <main className="lg:ml-[260px] pb-24 lg:pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
