export const BADGES = [
  {
    id: 'first-step',
    name: 'First Step',
    description: 'Logged your first study session',
    icon: '🎯',
    requirement: 1,
    color: '#10b981',
  },
  {
    id: 'consistency-pro',
    name: 'Consistency Pro',
    description: '3 study sessions completed',
    icon: '🔥',
    requirement: 3,
    color: '#f59e0b',
  },
  {
    id: 'focus-master',
    name: 'Focus Master',
    description: '5+ study sessions completed',
    icon: '🏆',
    requirement: 5,
    color: '#8b5cf6',
  },
  {
    id: 'study-warrior',
    name: 'Study Warrior',
    description: '10+ study sessions completed',
    icon: '⚔️',
    requirement: 10,
    color: '#ef4444',
  },
  {
    id: 'legend',
    name: 'Legend',
    description: '20+ study sessions completed',
    icon: '👑',
    requirement: 20,
    color: '#eab308',
  },
];

export function getEarnedBadges(totalSessions) {
  return BADGES.filter((b) => totalSessions >= b.requirement);
}

export function getNextBadge(totalSessions) {
  return BADGES.find((b) => totalSessions < b.requirement) || null;
}

const MOTIVATIONAL_MESSAGES = [
  { text: "You're on fire 🔥", minSessions: 3 },
  { text: "Keep pushing 💪", minSessions: 1 },
  { text: "Discipline beats motivation ⚡", minSessions: 0 },
  { text: "Every session counts 📚", minSessions: 0 },
  { text: "Small steps, big results 🚀", minSessions: 0 },
  { text: "Stay focused, stay sharp 🎯", minSessions: 2 },
  { text: "Champion mindset activated 🏆", minSessions: 5 },
  { text: "Consistency is your superpower ✨", minSessions: 4 },
  { text: "The grind never stops 💎", minSessions: 0 },
  { text: "Success is built session by session 🧱", minSessions: 0 },
];

export function getMotivationalMessage(totalSessions = 0) {
  const eligible = MOTIVATIONAL_MESSAGES.filter(
    (m) => totalSessions >= m.minSessions
  );
  return eligible[Math.floor(Math.random() * eligible.length)]?.text || "Let's get started! 🌟";
}
