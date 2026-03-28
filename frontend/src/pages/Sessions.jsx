import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import * as api from '../services/api';
import { HiPlus, HiOutlineClock, HiOutlineBookOpen, HiOutlineCalendar } from 'react-icons/hi';

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.05, duration: 0.35 },
  }),
  exit: { opacity: 0, x: -20, transition: { duration: 0.2 } },
};

export default function Sessions() {
  const [sessions, setSessions] = useState([]);
  const [goals, setGoals] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ subject: '', duration: '', notes: '', date: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [sessionsRes, goalsRes] = await Promise.all([
        api.getSessions(),
        api.getGoals(),
      ]);
      setSessions(sessionsRes.data || []);
      setGoals(goalsRes.data || []);
    } catch (err) {
      console.error('Sessions fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject || !form.duration || !form.date) return;
    setSubmitting(true);
    try {
      await api.createSession(form);
      setForm({ subject: '', duration: '', notes: '', date: '' });
      setShowForm(false);
      fetchData();
    } catch (err) {
      console.error('Create session error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  // Get unique subjects from goals for dropdown
  const subjects = [...new Set(goals.map((g) => g.subject))];

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric',
    });
  };

  // Group sessions by date
  const grouped = sessions.reduce((acc, s) => {
    const d = new Date(s.date).toISOString().slice(0, 10);
    if (!acc[d]) acc[d] = [];
    acc[d].push(s);
    return acc;
  }, {});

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
      <PageHeader
        title="Study Sessions"
        subtitle="Log and track your study time"
        action={
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{ background: 'var(--accent-gradient)' }}
          >
            <HiPlus className="w-4 h-4" /> Log Session
          </motion.button>
        }
      />

      {/* Sessions grouped by date */}
      <div className="space-y-6">
        <AnimatePresence mode="popLayout">
          {Object.entries(grouped).map(([date, dateSessions]) => (
            <motion.div
              key={date}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <h3 className="text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2" style={{ color: 'var(--text-muted)' }}>
                <HiOutlineCalendar className="w-3.5 h-3.5" />
                {formatDate(date)}
              </h3>
              <div className="space-y-3">
                {dateSessions.map((session, i) => (
                  <motion.div
                    key={session.id}
                    custom={i}
                    variants={cardVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    layout
                    whileHover={{ x: 4, boxShadow: 'var(--shadow-lg)' }}
                    className="glass-card flex items-center gap-4"
                  >
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: 'var(--accent-gradient)' }}
                    >
                      <HiOutlineBookOpen className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                        {session.subject}
                      </p>
                      {session.notes && (
                        <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                          {session.notes}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <HiOutlineClock className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                      <span className="text-sm font-bold" style={{ color: 'var(--accent-primary)' }}>
                        {session.duration}h
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {sessions.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20"
        >
          <span className="text-5xl mb-4">📚</span>
          <p className="text-base font-semibold" style={{ color: 'var(--text-secondary)' }}>
            No sessions logged yet. Start studying!
          </p>
        </motion.div>
      )}

      {/* Log Session Modal */}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Log Study Session">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Subject
            </label>
            {subjects.length > 0 ? (
              <select
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                required
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none focus:ring-2"
                style={{
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="">Select subject...</option>
                {subjects.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="e.g., Mathematics"
                required
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none focus:ring-2"
                style={{
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-primary)',
                }}
              />
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Duration (hours)
            </label>
            <input
              type="number"
              step="0.25"
              min="0.25"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
              placeholder="e.g., 1.5"
              required
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none focus:ring-2"
              style={{
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Date
            </label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              required
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none focus:ring-2"
              style={{
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Notes (optional)
            </label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="What did you study?"
              rows={3}
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none focus:ring-2 resize-none"
              style={{
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-50 mt-2"
            style={{ background: 'var(--accent-gradient)' }}
          >
            {submitting ? 'Logging...' : 'Log Session'}
          </motion.button>
        </form>
      </Modal>
    </div>
  );
}
