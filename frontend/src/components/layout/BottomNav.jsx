import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HiOutlineViewGrid,
  HiOutlineFlag,
  HiOutlineClock,
  HiOutlineDocumentText,
  HiOutlineCalendar,
} from 'react-icons/hi';

const navItems = [
  { to: '/', label: 'Home', icon: HiOutlineViewGrid },
  { to: '/goals', label: 'Goals', icon: HiOutlineFlag },
  { to: '/sessions', label: 'Sessions', icon: HiOutlineClock },
  { to: '/notes', label: 'Notes', icon: HiOutlineDocumentText },
  { to: '/calendar', label: 'Calendar', icon: HiOutlineCalendar },
];

export default function BottomNav() {
  return (
    <motion.nav
      initial={{ y: 80 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 120, damping: 20 }}
      className="lg:hidden fixed bottom-0 left-0 right-0 z-50 border-t"
      style={{
        background: 'var(--bg-secondary)',
        borderColor: 'var(--border-color)',
        boxShadow: 'var(--shadow-md)', // ✅ fixed
      }}
    >
      <div className="flex items-center justify-around py-2 px-1">
        {navItems.map((item) => {
          const Icon = item.icon; // ✅ FIX (important)

          return (
            <NavLink key={item.to} to={item.to} className="block">
              {({ isActive }) => (
                <motion.div
                  whileTap={{ scale: 0.9 }}
                  className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-200"
                >
                  <div
                    className={`p-1.5 rounded-xl transition-all duration-200 ${
                      isActive ? 'scale-110' : ''
                    }`}
                    style={
                      isActive
                        ? {
                            background: 'var(--accent-gradient)',
                            color: 'var(--bg-primary)', // ✅ fixed
                          }
                        : {
                            color: 'var(--text-muted)',
                          }
                    }
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  <span
                    className="text-[10px] font-semibold"
                    style={{
                      color: isActive
                        ? 'var(--accent-primary)'
                        : 'var(--text-muted)',
                    }}
                  >
                    {item.label}
                  </span>
                </motion.div>
              )}
            </NavLink>
          );
        })}
      </div>
    </motion.nav>
  );
}