import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import {
  HiOutlineViewGrid,
  HiOutlineFlag,
  HiOutlineClock,
  HiOutlineDocumentText,
  HiOutlineCalendar,
} from 'react-icons/hi';

const navItems = [
  { to: '/', label: 'Dashboard', icon: HiOutlineViewGrid },
  { to: '/goals', label: 'Goals', icon: HiOutlineFlag },
  { to: '/sessions', label: 'Sessions', icon: HiOutlineClock },
  { to: '/notes', label: 'Notes', icon: HiOutlineDocumentText },
  { to: '/calendar', label: 'Calendar', icon: HiOutlineCalendar },
];

export default function Sidebar() {
  const { theme, cycleTheme, THEME_LABELS } = useTheme();

  return (
    <motion.aside
      initial={{ x: -280 }}
      animate={{ x: 0 }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
      className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 w-[260px] z-50"
      style={{ background: 'var(--bg-sidebar)' }}
    >
      {/* Logo */}
      <div className="px-6 py-8">
        <motion.h1
          className="text-2xl font-extrabold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          🔥 FocusForge
        </motion.h1>

        <p
          className="text-xs mt-1 font-medium"
          style={{ color: 'var(--text-muted)' }}
        >
          Smart Study Planner
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item, i) => (
          <NavLink key={item.to} to={item.to} className="block">
            {({ isActive }) => (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * i }}
                whileHover={{ x: 4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-[var(--bg-tertiary)] text-[var(--text-primary)] shadow-lg'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                <span>{item.label}</span>

                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="ml-auto w-2 h-2 rounded-full bg-[var(--accent-primary)]"
                  />
                )}
              </motion.div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Theme Switcher */}
      <div className="px-4 pb-6">
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={cycleTheme}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200"
          style={{
            background: 'var(--bg-tertiary)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-color)',
          }}
        >
          {THEME_LABELS[theme]}
        </motion.button>
      </div>
    </motion.aside>
  );
}