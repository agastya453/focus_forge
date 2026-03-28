import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import * as api from '../services/api';
import { HiPlus, HiOutlineFlag, HiOutlineCalendar, HiOutlineClock } from 'react-icons/hi';

const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: (i) => ({
    opacity: 1, y: 0, scale: 1,
    transition: { delay: i * 0.06, duration: 0.4 },
  }),
  exit: { opacity: 0, scale: 0.9, transition: { duration: 0.2 } },
};

const GRADIENT_COLORS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
];

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [progress, setProgress] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ subject: '', target_hours: '', target_date: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [goalsRes, progressRes] = await Promise.all([
        api.getGoals(),
        api.getProgress(),
      ]);
      setGoals(goalsRes.data || []);
      setProgress(progressRes.data || []);
    } catch (err) {
      console.error('Goals fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject || !form.target_hours || !form.target_date) return;
    setSubmitting(true);
    try {
      await api.createGoal(form);
      setForm({ subject: '', target_hours: '', target_date: '' });
      setShowForm(false);
      fetchData();
    } catch (err) {
      console.error('Create goal error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const getProgressForGoal = (goalId) => {
    return progress.find((p) => p.id === goalId);
  };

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
        title="Goals"
        subtitle="Set and track your study goals"
        action={
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{ background: 'var(--accent-gradient)' }}
          >
            <HiPlus className="w-4 h-4" /> Add Goal
          </motion.button>
        }
      />

      {/* Goals Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <AnimatePresence mode="popLayout">
          {goals.map((goal, i) => {
            const prog = getProgressForGoal(goal.id);
            const pct = prog?.percentage || 0;
            return (
              <motion.div
                key={goal.id}
                custom={i}
                variants={cardVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                layout
                whileHover={{ y: -6, boxShadow: 'var(--shadow-lg)' }}
                className="rounded-2xl overflow-hidden"
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)',
                  boxShadow: 'var(--shadow-md)',
                }}
              >
                {/* Gradient Header */}
                <div
                  className="h-2 w-full"
                  style={{ background: GRADIENT_COLORS[i % GRADIENT_COLORS.length] }}
                />

                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                      {goal.subject}
                    </h3>
                    <span
                      className="text-xs font-bold px-2 py-1 rounded-lg"
                      style={{
                        background: pct >= 100 ? 'var(--success)' : 'var(--accent-primary)',
                        color: 'white',
                      }}
                    >
                      {pct}%
                    </span>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                      <HiOutlineClock className="w-3.5 h-3.5" />
                      <span>Target: {goal.target_hours}h/week</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                      <HiOutlineCalendar className="w-3.5 h-3.5" />
                      <span>Due: {new Date(goal.target_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                    {prog && (
                      <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        <HiOutlineFlag className="w-3.5 h-3.5" />
                        <span>Logged: {prog.actual_hours}h ({prog.session_count} sessions)</span>
                      </div>
                    )}
                  </div>

                  {/* Progress Bar */}
                  <div className="h-2.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-tertiary)' }}>
                    <motion.div
                      className="h-full rounded-full"
                      style={{
                        background: pct >= 100 ? 'var(--success)' : 'var(--accent-gradient)',
                      }}
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, pct)}%` }}
                      transition={{ duration: 1, ease: 'easeOut', delay: 0.3 + i * 0.1 }}
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {goals.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20"
        >
          <span className="text-5xl mb-4">🎯</span>
          <p className="text-base font-semibold" style={{ color: 'var(--text-secondary)' }}>
            No goals yet. Set your first goal!
          </p>
        </motion.div>
      )}

      {/* Add Goal Modal */}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Add New Goal">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Subject
            </label>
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
                '--tw-ring-color': 'var(--accent-primary)',
              }}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Target Hours
            </label>
            <input
              type="number"
              step="0.5"
              min="0.5"
              value={form.target_hours}
              onChange={(e) => setForm({ ...form, target_hours: e.target.value })}
              placeholder="e.g., 10"
              required
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none focus:ring-2"
              style={{
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
                '--tw-ring-color': 'var(--accent-primary)',
              }}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Target Date
            </label>
            <input
              type="date"
              value={form.target_date}
              onChange={(e) => setForm({ ...form, target_date: e.target.value })}
              required
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none focus:ring-2"
              style={{
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
                '--tw-ring-color': 'var(--accent-primary)',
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
            {submitting ? 'Creating...' : 'Create Goal'}
          </motion.button>
        </form>
      </Modal>
    </div>
  );
}
