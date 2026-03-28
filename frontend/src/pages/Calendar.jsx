import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import * as api from '../services/api';
import { HiOutlineChevronLeft, HiOutlineChevronRight, HiOutlineClock } from 'react-icons/hi';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [sessions, setSessions] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [daySessions, setDaySessions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSessions = useCallback(async () => {
    try {
      const res = await api.getSessions();
      setSessions(res.data || []);
    } catch (err) {
      console.error('Calendar fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchSessions(); }, [fetchSessions]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  // Map sessions to dates
  const sessionMap = {};
  sessions.forEach((s) => {
    const d = new Date(s.date).toISOString().slice(0, 10);
    if (!sessionMap[d]) sessionMap[d] = [];
    sessionMap[d].push(s);
  });

  const handleDateClick = (day) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDate(dateStr);
    setDaySessions(sessionMap[dateStr] || []);
  };

  const formatSelectedDate = (dateStr) => {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
    });
  };

  const calendarDays = [];
  for (let i = 0; i < firstDay; i++) calendarDays.push(null);
  for (let d = 1; d <= daysInMonth; d++) calendarDays.push(d);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-10 h-10 border-3 rounded-full"
          style={{ borderColor: 'var(--border-color)', borderTopColor: 'var(--accent-primary)' }}
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Calendar" subtitle="View your study sessions by date" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card"
      >
        {/* Month Navigation */}
        <div className="flex items-center justify-between mb-6">
          <motion.button
            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
            onClick={prevMonth}
            className="p-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
          >
            <HiOutlineChevronLeft className="w-5 h-5" />
          </motion.button>
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            {MONTHS[month]} {year}
          </h2>
          <motion.button
            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
            onClick={nextMonth}
            className="p-2 rounded-xl" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}
          >
            <HiOutlineChevronRight className="w-5 h-5" />
          </motion.button>
        </div>

        {/* Day Headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {DAYS.map((d) => (
            <div key={d} className="text-center text-xs font-bold py-2" style={{ color: 'var(--text-muted)' }}>
              {d}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((day, idx) => {
            if (day === null) return <div key={`empty-${idx}`} />;
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const hasSessions = !!sessionMap[dateStr];
            const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();

            return (
              <motion.button
                key={day}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleDateClick(day)}
                className="relative aspect-square flex flex-col items-center justify-center rounded-xl text-sm font-medium transition-all"
                style={{
                  background: isToday ? 'var(--accent-gradient)' : 'transparent',
                  color: isToday ? 'white' : 'var(--text-primary)',
                  border: hasSessions && !isToday ? '2px solid var(--accent-primary)' : '2px solid transparent',
                }}
              >
                {day}
                {hasSessions && (
                  <div
                    className="absolute bottom-1.5 w-1.5 h-1.5 rounded-full"
                    style={{ background: isToday ? 'white' : 'var(--accent-primary)' }}
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* Day Sessions Modal */}
      <Modal
        isOpen={!!selectedDate}
        onClose={() => setSelectedDate(null)}
        title={selectedDate ? formatSelectedDate(selectedDate) : ''}
      >
        {daySessions.length > 0 ? (
          <div className="space-y-3">
            {daySessions.map((s) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-xl flex items-center gap-3"
                style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)' }}
              >
                <div className="flex-1">
                  <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{s.subject}</p>
                  {s.notes && <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{s.notes}</p>}
                </div>
                <div className="flex items-center gap-1" style={{ color: 'var(--accent-primary)' }}>
                  <HiOutlineClock className="w-4 h-4" />
                  <span className="text-sm font-bold">{s.duration}h</span>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-center py-8" style={{ color: 'var(--text-muted)' }}>
            No sessions on this day 📅
          </p>
        )}
      </Modal>
    </div>
  );
}
