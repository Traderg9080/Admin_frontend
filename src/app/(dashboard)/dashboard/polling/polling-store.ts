export type PollOption = { id: string; label: string; image?: string };
export type PollCustomField = { id: string; label: string; type: 'TEXT' | 'EMAIL' | 'NUMBER'; required: boolean; enabled: boolean };
export type PollVoter = {
  id: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  plan: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  joinedAt: string;
  lastActiveAt: string;
  credits: number;
  aiRequests: number;
};
export type PollVote = {
  id: string;
  user: PollVoter;
  optionIds: string[];
  submittedAt: string;
  customAnswers?: Record<string, string>;
  comment?: string;
};
export type PollRecord = {
  id: string;
  title: string;
  question: string;
  description: string;
  category: string;
  status: 'ACTIVE' | 'DRAFT' | 'CLOSED';
  responseType: 'SINGLE' | 'MULTIPLE';
  options: PollOption[];
  votes: PollVote[];
  coverImage?: string;
  backgroundImage?: string;
  startsAt: string;
  endsAt: string;
  createdAt: string;
  settings: {
    showResults: boolean;
    allowComments: boolean;
    allowCustomAnswer: boolean;
    requireLogin: boolean;
    anonymousVoting: boolean;
  };
  customFields: PollCustomField[];
};

const STORAGE_KEY = 'twai-admin-polling-v1';
const now = '2026-11-05T10:00:00.000Z';
const voter = (id: string, name: string, email: string, plan: string, phone: string, country: string, credits: number): PollVoter => ({
  id, name, email, plan, phone, country, credits, aiRequests: credits * 3,
  status: 'ACTIVE', joinedAt: '2026-07-12T09:30:00.000Z', lastActiveAt: '2026-11-05T09:42:00.000Z',
});

export const demoPolls: PollRecord[] = [
  {
    id: 'poll-demo-001', title: 'Which trading market do you use most?', question: 'Which market do you trade most often?',
    description: 'Help us prioritize market data, tools, and educational resources.', category: 'Product feedback',
    status: 'ACTIVE', responseType: 'SINGLE',
    options: [
      { id: 'opt-forex', label: 'Forex' }, { id: 'opt-crypto', label: 'Cryptocurrency' },
      { id: 'opt-stocks', label: 'Stocks' }, { id: 'opt-indices', label: 'Indices / Commodities' },
    ],
    votes: [
      { id: 'vote-001', user: voter('usr-1024', 'Aarav Shah', 'aarav.shah@example.com', 'Trader Pro', '+91 98765 12034', 'India', 840), optionIds: ['opt-forex'], submittedAt: '2026-11-05T08:14:00.000Z', comment: 'Mostly EUR/USD and GBP/USD.' },
      { id: 'vote-002', user: voter('usr-1025', 'Maya Patel', 'maya.patel@example.com', 'Elite', '+91 98765 12035', 'India', 1250), optionIds: ['opt-crypto'], submittedAt: '2026-11-05T08:45:00.000Z' },
      { id: 'vote-003', user: voter('usr-1026', 'Daniel Kim', 'daniel.kim@example.com', 'Starter', '+1 415 555 0102', 'United States', 210), optionIds: ['opt-forex'], submittedAt: '2026-11-04T16:20:00.000Z' },
      { id: 'vote-004', user: voter('usr-1027', 'Sara Khan', 'sara.khan@example.com', 'Trader Pro', '+91 98765 12036', 'India', 980), optionIds: ['opt-stocks'], submittedAt: '2026-11-04T15:05:00.000Z', comment: 'I focus on Indian equities.' },
      { id: 'vote-005', user: voter('usr-1028', 'Noah Wilson', 'noah.wilson@example.com', 'Ultimate', '+44 7700 900123', 'United Kingdom', 2200), optionIds: ['opt-forex'], submittedAt: '2026-11-03T12:10:00.000Z' },
      { id: 'vote-006', user: voter('usr-1029', 'Isha Mehta', 'isha.mehta@example.com', 'Starter', '+91 98765 12037', 'India', 320), optionIds: ['opt-indices'], submittedAt: '2026-11-02T11:25:00.000Z' },
    ],
    startsAt: '2026-11-01T00:00:00.000Z', endsAt: '2026-11-15T23:59:00.000Z', createdAt: '2026-10-30T10:00:00.000Z',
    settings: { showResults: true, allowComments: true, allowCustomAnswer: false, requireLogin: true, anonymousVoting: false }, customFields: [],
  },
  {
    id: 'poll-demo-002', title: 'What should we build next?', question: 'Which feature would help your trading workflow the most?',
    description: 'Choose all features you would use. This is a multiple-selection poll.', category: 'Feature roadmap',
    status: 'ACTIVE', responseType: 'MULTIPLE',
    options: [
      { id: 'opt-ai-journal', label: 'AI Trading Journal' }, { id: 'opt-backtest', label: 'Strategy Backtesting' },
      { id: 'opt-alerts', label: 'Smart Price Alerts' }, { id: 'opt-copilot', label: 'Personal Trading Copilot' },
    ],
    votes: [
      { id: 'vote-101', user: voter('usr-2011', 'Riya Desai', 'riya.desai@example.com', 'Elite', '+91 98765 22031', 'India', 1400), optionIds: ['opt-ai-journal', 'opt-backtest'], submittedAt: '2026-11-04T14:00:00.000Z' },
      { id: 'vote-102', user: voter('usr-2012', 'Arjun Verma', 'arjun.verma@example.com', 'Trader Pro', '+91 98765 22032', 'India', 770), optionIds: ['opt-alerts'], submittedAt: '2026-11-04T10:20:00.000Z' },
      { id: 'vote-103', user: voter('usr-2013', 'Olivia Brown', 'olivia.brown@example.com', 'Ultimate', '+1 415 555 0133', 'United States', 2300), optionIds: ['opt-copilot', 'opt-alerts'], submittedAt: '2026-11-03T18:10:00.000Z' },
    ],
    startsAt: '2026-11-02T00:00:00.000Z', endsAt: '2026-11-20T23:59:00.000Z', createdAt: '2026-11-01T09:00:00.000Z',
    settings: { showResults: true, allowComments: false, allowCustomAnswer: true, requireLogin: true, anonymousVoting: false }, customFields: [],
  },
  {
    id: 'poll-demo-003', title: 'Preferred learning format', question: 'How do you prefer learning trading concepts?',
    description: 'This poll is closed. Review the submitted answers and voter profiles.', category: 'Community',
    status: 'CLOSED', responseType: 'SINGLE',
    options: [
      { id: 'opt-video', label: 'Short video lessons' }, { id: 'opt-articles', label: 'Written guides' },
      { id: 'opt-live', label: 'Live workshops' },
    ],
    votes: [
      { id: 'vote-201', user: voter('usr-3011', 'Kabir Joshi', 'kabir.joshi@example.com', 'Starter', '+91 98765 33041', 'India', 290), optionIds: ['opt-video'], submittedAt: '2026-10-28T12:00:00.000Z' },
      { id: 'vote-202', user: voter('usr-3012', 'Ava Martin', 'ava.martin@example.com', 'Elite', '+1 415 555 0177', 'United States', 1180), optionIds: ['opt-articles'], submittedAt: '2026-10-27T09:30:00.000Z' },
    ],
    startsAt: '2026-10-01T00:00:00.000Z', endsAt: '2026-10-31T23:59:00.000Z', createdAt: '2026-09-28T12:00:00.000Z',
    settings: { showResults: true, allowComments: true, allowCustomAnswer: false, requireLogin: false, anonymousVoting: false }, customFields: [],
  },
];

export function loadPolls(): PollRecord[] {
  if (typeof window === 'undefined') return demoPolls;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return demoPolls;
    const parsed = JSON.parse(raw) as PollRecord[];
    return Array.isArray(parsed) ? parsed : demoPolls;
  } catch {
    return demoPolls;
  }
}

export function savePolls(polls: PollRecord[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(polls));
  } catch {
    throw new Error('Browser storage is full. Use smaller poll images and try again.');
  }
}

export function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function formatPollDate(value: string) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }).format(date);
}
