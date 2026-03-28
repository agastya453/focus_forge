import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import * as api from '../services/api';
import { getEarnedBadges, getNextBadge, getMotivationalMessage } from '../utils/badges';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell,
} from 'recharts';
import {
  HiOutlineClock, HiOutlineFlag, HiOutlineLightningBolt, HiOutlineTrendingUp,
} from 'react-icons/hi';

const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { delay: i * 0.08, duration: 0.4, ease: 'easeOut' },
  }),
};

const CHART_COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c084fc', '#e879f9', '#f472b6'];

function StatCard({ icon: Icon, label, value, color, index }) {
  return (
    <motion.div
      custom={index}
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover={{ y: -4, boxShadow: 'var(--shadow-lg)' }}
      className="glass-card flex items-center gap-4"
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: `${color}18`, color }}
      >
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          {label}
        </p>
        <p className="text-2xl font-extrabold mt-0.5" style={{ color: 'var(--text-primary)' }}>
          {value}
        </p>
      </div>
    </motion.div>
  );
}

export default function Dashboard() {
  const [progress, setProgress] = useState([]);
  const [summary, setSummary] = useState(null);
  const [goals, setGoals] = useState([]);
  const [motivation, setMotivation] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [progressRes, summaryRes, goalsRes] = await Promise.all([
        api.getProgress(),
        api.getWeeklySummary(),
        api.getGoals(),
      ]);
      setProgress(progressRes.data || []);
      setSummary(summaryRes.data || null);
      setGoals(goalsRes.data || []);
      setMotivation(getMotivationalMessage(summaryRes.data?.all_time_sessions || 0));
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const totalSessions = summary?.all_time_sessions || 0;
  const weeklyHours = summary?.total_hours || 0;
  const weeklySessions = summary?.total_sessions || 0;
  const earnedBadges = getEarnedBadges(totalSessions);
  const nextBadge = getNextBadge(totalSessions);

  const chartData = progress.map((p) => ({
    subject: p.subject,
    Target: p.target_hours,
    Actual: p.actual_hours,
  }));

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
      <PageHeader title="Dashboard" subtitle={motivation} />

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={HiOutlineClock} label="Weekly Hours" value={`${weeklyHours}h`} color="#6366f1" index={0} />
        <StatCard icon={HiOutlineLightningBolt} label="Weekly Sessions" value={weeklySessions} color="#8b5cf6" index={1} />
        <StatCard icon={HiOutlineFlag} label="Active Goals" value={goals.length} color="#f59e0b" index={2} />
        <StatCard icon={HiOutlineTrendingUp} label="Total Sessions" value={totalSessions} color="#10b981" index={3} />
      </div>

      {/* Charts + Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Progress Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card lg:col-span-2"
        >
          <h3 className="text-base font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            📊 Goal vs Actual Progress
          </h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData} barGap={8}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="subject" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '12px',
                    boxShadow: 'var(--shadow-md)',
                    color: 'var(--text-primary)',
                  }}
                />
                <Legend />
                <Bar dataKey="Target" fill="#6366f1" radius={[6, 6, 0, 0]} animationDuration={800} />
                <Bar dataKey="Actual" fill="#10b981" radius={[6, 6, 0, 0]} animationDuration={800} animationBegin={200} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-sm" style={{ color: 'var(--text-muted)' }}>
              Add goals and log sessions to see your progress chart ✨
            </div>
          )}
        </motion.div>

        {/* Badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card"
        >
          <h3 className="text-base font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            🏆 Achievements
          </h3>
          <div className="space-y-3">
            {earnedBadges.length > 0 ? (
              earnedBadges.map((badge, i) => (
                <motion.div
                  key={badge.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  whileHover={{ scale: 1.03, x: 4 }}
                  className="flex items-center gap-3 p-3 rounded-xl"
                  style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)' }}
                >
                  <span className="text-2xl">{badge.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate" style={{ color: badge.color }}>
                      {badge.name}
                    </p>
                    <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                      {badge.description}
                    </p>
                  </div>
                </motion.div>
              ))
            ) : (
              <p className="text-sm text-center py-4" style={{ color: 'var(--text-muted)' }}>
                Log your first session to earn badges! 🎯
              </p>
            )}

            {nextBadge && (
              <div
                className="mt-4 p-3 rounded-xl border-dashed border-2"
                style={{ borderColor: 'var(--border-color)' }}
              >
                <p className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                  Next: {nextBadge.icon} {nextBadge.name}
                </p>
                <div className="mt-2 h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-tertiary)' }}>
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: nextBadge.color }}
                    initial={{ width: 0 }}
                    animate={{
                      width: `${Math.min(100, (totalSessions / nextBadge.requirement) * 100)}%`,
                    }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                  />
                </div>
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                  {totalSessions}/{nextBadge.requirement} sessions
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Weekly Breakdown */}
      {summary && Object.keys(summary.subject_breakdown || {}).length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card mt-6"
        >
          <h3 className="text-base font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            📅 This Week's Breakdown
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.entries(summary.subject_breakdown).map(([subject, data], i) => (
              <motion.div
                key={subject}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 + i * 0.05 }}
                className="p-4 rounded-xl accent-border"
                style={{ background: 'var(--bg-tertiary)' }}
              >
                <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                  {subject}
                </p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                  {data.hours}h · {data.sessions} session{data.sessions !== 1 ? 's' : ''}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
