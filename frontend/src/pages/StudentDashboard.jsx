import React, { useState, useEffect, useContext, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Plus,
  X,
  Zap,
  Droplets,
  Wifi,
  ShieldCheck,
  Trash2,
  Clock,
  AlertCircle,
  CheckCircle2,
  Loader2,
  MessageSquare,
  ChevronRight,
  Sparkles,
  BarChart3,
  Ticket,
  ArrowLeft,
  Bug,
  Lightbulb,
  Wind,
  Wrench,
} from 'lucide-react';
import api from '../services/api';
import { analyzeComplaint, submitComplaint } from '../services/api';
import AuthContext from '../context/AuthContext';

/* ─── helpers ──────────────────────────────────────────────── */
const timeAgo = (date) => {
  const now = new Date();
  const d = new Date(date);
  const diffMs = now - d;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
};

const CATEGORY_ICONS = {
  Electrical: Zap,
  Plumbing: Droplets,
  Internet: Wifi,
  Cleanliness: Wind,
  Furniture: Wrench,
  Security: ShieldCheck,
  Other: Bug,
};

const CATEGORY_COLORS = {
  Electrical: 'text-yellow-400 bg-yellow-400/10',
  Plumbing: 'text-blue-400 bg-blue-400/10',
  Internet: 'text-cyan-400 bg-cyan-400/10',
  Cleanliness: 'text-emerald-400 bg-emerald-400/10',
  Furniture: 'text-orange-400 bg-orange-400/10',
  Security: 'text-red-400 bg-red-400/10',
  Other: 'text-slate-400 bg-slate-400/10',
};

const STATUS_CONFIG = {
  PENDING: { label: 'Open', color: 'bg-red-500/15 text-red-400 border-red-500/30', dot: 'bg-red-400' },
  IN_ACTION: { label: 'In Progress', color: 'bg-amber-500/15 text-amber-400 border-amber-500/30', dot: 'bg-amber-400' },
  RESOLVED: { label: 'Resolved', color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', dot: 'bg-emerald-400' },
};

const PRIORITY_BADGES = {
  LOW: 'text-slate-400',
  MEDIUM: 'text-blue-400',
  HIGH: 'text-orange-400',
  CRITICAL: 'text-red-400',
};

/* ─── Mock data ────────────────────────────────────────────── */
const MOCK_TICKETS = [
  {
    id: 'mock-1',
    title: 'Ceiling fan not working in Room 214',
    description: 'The ceiling fan in my room stopped working two days ago. It makes a buzzing noise but the blades don\'t spin.',
    category: 'Electrical',
    priority: 'HIGH',
    status: 'IN_ACTION',
    is_verified: false,
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    thread: [
      { role: 'student', text: 'The ceiling fan in my room stopped working two days ago. It makes a buzzing noise but the blades don\'t spin.', time: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
      { role: 'system', text: 'Complaint categorised as Electrical with HIGH priority. Routed to maintenance team.', time: new Date(Date.now() - 2 * 60 * 60 * 1000 + 5000).toISOString() },
      { role: 'authority', text: 'Electrician has been assigned. Expected visit: today evening.', time: new Date(Date.now() - 45 * 60 * 1000).toISOString() },
    ],
  },
  {
    id: 'mock-2',
    title: 'Water leaking from bathroom pipe',
    description: 'There is a steady leak from the pipe under the bathroom sink. The floor stays wet and it\'s getting worse.',
    category: 'Plumbing',
    priority: 'CRITICAL',
    status: 'PENDING',
    is_verified: false,
    created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    thread: [
      { role: 'student', text: 'There is a steady leak from the pipe under the bathroom sink. The floor stays wet and it\'s getting worse.', time: new Date(Date.now() - 30 * 60 * 1000).toISOString() },
      { role: 'system', text: 'Complaint categorised as Plumbing with CRITICAL priority. Escalated for immediate attention.', time: new Date(Date.now() - 30 * 60 * 1000 + 3000).toISOString() },
    ],
  },
  {
    id: 'mock-3',
    title: 'WiFi connectivity issues in Block C',
    description: 'WiFi has been extremely slow in Block C for the past week. Can\'t attend online lectures.',
    category: 'Internet',
    priority: 'MEDIUM',
    status: 'RESOLVED',
    is_verified: false,
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    thread: [
      { role: 'student', text: 'WiFi has been extremely slow in Block C for the past week. Can\'t attend online lectures.', time: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
      { role: 'system', text: 'Complaint categorised as Internet with MEDIUM priority. Assigned to IT department.', time: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 4000).toISOString() },
      { role: 'authority', text: 'Router firmware updated and bandwidth allocation increased for Block C.', time: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString() },
    ],
  },
  {
    id: 'mock-4',
    title: 'Common room AC not cooling',
    description: 'The air conditioner in the Block A common room is blowing warm air. Temperature is unbearable.',
    category: 'Electrical',
    priority: 'MEDIUM',
    status: 'PENDING',
    is_verified: false,
    created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    thread: [
      { role: 'student', text: 'The air conditioner in the Block A common room is blowing warm air. Temperature is unbearable.', time: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString() },
      { role: 'system', text: 'Complaint categorised as Electrical with MEDIUM priority. Routed to maintenance.', time: new Date(Date.now() - 5 * 60 * 60 * 1000 + 4000).toISOString() },
    ],
  },
];

/* ─── Stat Card ────────────────────────────────────────────── */
const StatCard = ({ icon: Icon, label, value, accent }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
    className={`flex items-center gap-2 sm:gap-4 rounded-xl sm:rounded-2xl bg-white/[0.04] border border-white/[0.06] px-2.5 sm:px-5 py-3 sm:py-4 backdrop-blur-sm`}
  >
    <div className={`p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl shrink-0 ${accent}`}>
      <Icon size={18} className="sm:w-5 sm:h-5" />
    </div>
    <div className="min-w-0">
      <p className="text-lg sm:text-2xl font-bold text-white tabular-nums">{value}</p>
      <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5 whitespace-nowrap">{label}</p>
    </div>
  </motion.div>
);

/* ─── Ticket Card ──────────────────────────────────────────── */
const TicketCard = ({ ticket, onClick }) => {
  const status = STATUS_CONFIG[ticket.status] || STATUS_CONFIG.PENDING;
  const CatIcon = CATEGORY_ICONS[ticket.category] || Bug;
  const catColor = CATEGORY_COLORS[ticket.category] || CATEGORY_COLORS.Other;

  return (
    <motion.button
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.05)' }}
      onClick={onClick}
      className="w-full text-left rounded-xl sm:rounded-2xl bg-white/[0.025] border border-white/[0.06] p-3.5 sm:p-5 transition-colors group cursor-pointer"
    >
      <div className="flex items-start gap-3 sm:gap-4">
        {/* Category icon */}
        <div className={`p-2 sm:p-2.5 rounded-lg sm:rounded-xl shrink-0 ${catColor}`}>
          <CatIcon size={16} className="sm:w-[18px] sm:h-[18px]" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start sm:items-center gap-2 sm:gap-3 mb-1 flex-wrap">
            <h3 className="text-xs sm:text-sm font-semibold text-white truncate flex-1">{ticket.title}</h3>
            <span className={`inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-medium px-2 sm:px-2.5 py-0.5 rounded-full border ${status.color} shrink-0`}>
              <span className={`w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full ${status.dot}`} />
              <span className="hidden sm:inline">{status.label}</span>
            </span>
          </div>
          <p className="text-[11px] sm:text-xs text-slate-400 line-clamp-1">{ticket.description}</p>
          <div className="flex items-center gap-2 sm:gap-3 mt-2 flex-wrap">
            <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-500">
              <Clock size={12} /> {timeAgo(ticket.created_at)}
            </span>
            <span className={`text-[10px] sm:text-[11px] font-medium ${PRIORITY_BADGES[ticket.priority] || 'text-slate-400'}`}>
              {ticket.priority}
            </span>
            {ticket.thread && (
              <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-500">
                <MessageSquare size={12} /> {ticket.thread.length}
              </span>
            )}
          </div>
        </div>

        {/* Arrow */}
        <ChevronRight size={16} className="text-slate-600 group-hover:text-slate-400 transition-colors mt-1 shrink-0 hidden sm:block" />
      </div>
    </motion.button>
  );
};

/* ─── Ticket Detail (Chat Thread) ──────────────────────────── */
const TicketDetail = ({ ticket, onBack, onVerify, onDelete }) => {
  const status = STATUS_CONFIG[ticket.status] || STATUS_CONFIG.PENDING;
  const CatIcon = CATEGORY_ICONS[ticket.category] || Bug;
  const catColor = CATEGORY_COLORS[ticket.category] || CATEGORY_COLORS.Other;
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [ticket]);

  const roleMeta = {
    student: { label: 'You', bg: 'bg-indigo-500/10 border-indigo-500/20', text: 'text-indigo-300' },
    system: { label: 'AI System', bg: 'bg-slate-500/10 border-slate-500/20', text: 'text-slate-400' },
    authority: { label: 'Authority', bg: 'bg-teal-500/10 border-teal-500/20', text: 'text-teal-300' },
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      className="flex flex-col h-full"
    >
      {/* Header */}
      <div className="flex items-center gap-4 pb-5 border-b border-white/[0.06]">
        <button
          onClick={onBack}
          className="p-2 rounded-xl hover:bg-white/[0.06] transition-colors text-slate-400 hover:text-white cursor-pointer"
        >
          <ArrowLeft size={18} />
        </button>
        <div className={`p-2 rounded-xl shrink-0 ${catColor}`}>
          <CatIcon size={16} />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-base font-semibold text-white truncate">{ticket.title}</h2>
          <div className="flex items-center gap-3 mt-1">
            <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${status.color}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
              {status.label}
            </span>
            <span className={`text-[11px] font-medium ${PRIORITY_BADGES[ticket.priority]}`}>{ticket.priority} priority</span>
            <span className="text-[11px] text-slate-500">{ticket.category}</span>
          </div>
        </div>
      </div>

      {/* Thread */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto py-5 space-y-4 scrollbar-thin scrollbar-thumb-slate-700">
        {(ticket.thread || []).map((msg, i) => {
          const meta = roleMeta[msg.role] || roleMeta.system;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`rounded-2xl border p-4 ${meta.bg}`}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <span className={`text-xs font-semibold ${meta.text}`}>{meta.label}</span>
                <span className="text-[10px] text-slate-500">{timeAgo(msg.time)}</span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{msg.text}</p>
            </motion.div>
          );
        })}
      </div>

      {/* Actions */}
      <div className="pt-4 border-t border-white/[0.06] flex items-center gap-3">
        {ticket.status === 'RESOLVED' && !ticket.is_verified && (
          <button
            onClick={() => onVerify(ticket.id)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 text-sm font-medium hover:bg-emerald-500/25 transition-colors border border-emerald-500/20 cursor-pointer"
          >
            <ShieldCheck size={16} /> Verify & Close
          </button>
        )}
        {ticket.is_verified && (
          <button
            onClick={() => onDelete(ticket.id)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/15 text-red-400 text-sm font-medium hover:bg-red-500/25 transition-colors border border-red-500/20 cursor-pointer"
          >
            <Trash2 size={16} /> Delete
          </button>
        )}
      </div>
    </motion.div>
  );
};

/* ─── New Complaint Modal ──────────────────────────────────── */
const NewComplaintModal = ({ open, onClose, onSubmit, initialText }) => {
  const [text, setText] = useState(initialText || '');
  const [step, setStep] = useState('input'); // input | analyzing | preview
  const [analyzed, setAnalyzed] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (open && textareaRef.current) {
      setTimeout(() => textareaRef.current?.focus(), 200);
    }
    if (open && initialText) setText(initialText);
  }, [open, initialText]);

  const handleAnalyze = async () => {
    if (!text.trim()) return;
    setStep('analyzing');
    setError('');
    try {
      const res = await analyzeComplaint(text);
      setAnalyzed(res.data);
      setStep('preview');
    } catch {
      setError('Analysis failed. Please try again.');
      setStep('input');
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await onSubmit({
        title: analyzed?.title || text.slice(0, 80),
        description: text,
        category: analyzed?.category || 'Other',
        priority: analyzed?.priority || 'LOW',
      });
      // reset
      setText('');
      setStep('input');
      setAnalyzed(null);
      onClose();
    } catch {
      setError('Failed to submit complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setText('');
    setStep('input');
    setAnalyzed(null);
    setError('');
    onClose();
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleClose} />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-lg rounded-3xl bg-slate-900 border border-white/[0.08] shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-indigo-400" />
              <h3 className="text-sm font-semibold text-white">New Complaint</h3>
            </div>
            <button
              onClick={handleClose}
              className="p-1.5 rounded-lg hover:bg-white/[0.06] text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          {/* Body */}
          <div className="p-6">
            {step === 'input' && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-white/[0.04] border border-white/[0.06] overflow-hidden">
                  <textarea
                    ref={textareaRef}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleAnalyze();
                      }
                    }}
                    rows={4}
                    placeholder="Describe your issue naturally... e.g. 'The bathroom tap is dripping non-stop'"
                    className="w-full bg-transparent text-white text-sm leading-relaxed px-4 py-3 resize-none focus:outline-none placeholder:text-slate-500"
                  />
                </div>
                {error && <p className="text-red-400 text-xs">{error}</p>}
                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    {['Plumbing', 'Electrical', 'WiFi'].map((tag) => (
                      <button
                        key={tag}
                        onClick={() => setText((t) => t + (t ? ' ' : '') + tag.toLowerCase() + ' issue: ')}
                        className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 hover:bg-indigo-500/20 transition-colors cursor-pointer"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={handleAnalyze}
                    disabled={!text.trim()}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Send size={14} /> Analyze
                  </button>
                </div>
              </div>
            )}

            {step === 'analyzing' && (
              <div className="flex flex-col items-center justify-center py-12 gap-4">
                <div className="relative">
                  <Loader2 size={32} className="text-indigo-400 animate-spin" />
                  <Sparkles size={14} className="text-indigo-300 absolute -top-1 -right-1 animate-pulse" />
                </div>
                <div className="text-center">
                  <p className="text-sm text-white font-medium">Analyzing your complaint...</p>
                  <p className="text-xs text-slate-400 mt-1">Our AI is categorising and prioritising</p>
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                      className="w-1.5 h-1.5 rounded-full bg-indigo-400"
                    />
                  ))}
                </div>
              </div>
            )}

            {step === 'preview' && analyzed && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-white/[0.04] border border-white/[0.06] p-4 space-y-3">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle2 size={16} className="text-emerald-400" />
                    <span className="text-xs font-medium text-emerald-400">AI Analysis Complete</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Title</p>
                      <p className="text-sm text-white font-medium">{analyzed.title || text.slice(0, 60)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Category</p>
                      <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full ${CATEGORY_COLORS[analyzed.category] || CATEGORY_COLORS.Other}`}>
                        {analyzed.category || 'Other'}
                      </span>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Priority</p>
                      <span className={`text-xs font-semibold ${PRIORITY_BADGES[analyzed.priority] || 'text-slate-400'}`}>
                        {analyzed.priority || 'LOW'}
                      </span>
                    </div>
                  </div>
                </div>
                {error && <p className="text-red-400 text-xs">{error}</p>}
                <div className="flex items-center gap-3 justify-end">
                  <button
                    onClick={() => { setStep('input'); setAnalyzed(null); }}
                    className="px-4 py-2.5 rounded-xl text-sm text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                    Submit Ticket
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

/* ═══════════════════════════════════════════════════════════════
   MAIN DASHBOARD
   ═══════════════════════════════════════════════════════════════ */
const StudentDashboard = () => {
  const { user, firebaseUser } = useContext(AuthContext);
  const location = useLocation();

  // Tickets state — seed with mock data
  const [tickets, setTickets] = useState(MOCK_TICKETS);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [handoffText, setHandoffText] = useState('');
  const [filter, setFilter] = useState('ALL');

  // ── Smart handoff from landing page ──
  useEffect(() => {
    const state = location.state;
    if (state?.rawText) {
      setHandoffText(state.rawText);
      setModalOpen(true);
      // clear state so refresh doesn't re-trigger
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  // ── Fetch real complaints and merge with mock ──
  useEffect(() => {
    const fetchReal = async () => {
      try {
        const res = await api.get('complaints/');
        const real = (res.data || []).map((c) => ({
          ...c,
          thread: [
            { role: 'student', text: c.description, time: c.created_at },
            { role: 'system', text: `Categorised as ${c.category || 'General'} · ${c.priority || 'LOW'} priority.`, time: c.created_at },
          ],
        }));
        setTickets([...real, ...MOCK_TICKETS]);
      } catch {
        // keep mock data if backend is down
      }
    };
    fetchReal();
  }, []);

  // ── Username display ──
  const displayName =
    user?.username ||
    firebaseUser?.displayName ||
    firebaseUser?.email?.split('@')[0] ||
    'Student';

  // ── Stats ──
  const stats = {
    total: tickets.length,
    open: tickets.filter((t) => t.status === 'PENDING').length,
    inProgress: tickets.filter((t) => t.status === 'IN_ACTION').length,
    resolved: tickets.filter((t) => t.status === 'RESOLVED').length,
  };

  // ── Filter ──
  const filtered =
    filter === 'ALL'
      ? tickets
      : tickets.filter((t) => t.status === filter);

  // ── Handlers ──
  const handleNewComplaint = async (data) => {
    try {
      const res = await submitComplaint(data);
      const newTicket = {
        ...res.data,
        thread: [
          { role: 'student', text: data.description, time: new Date().toISOString() },
          { role: 'system', text: `Categorised as ${data.category} · ${data.priority} priority.`, time: new Date().toISOString() },
        ],
      };
      setTickets((prev) => [newTicket, ...prev]);
    } catch {
      // Add locally if backend fails
      const local = {
        id: `local-${Date.now()}`,
        ...data,
        status: 'PENDING',
        is_verified: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        thread: [
          { role: 'student', text: data.description, time: new Date().toISOString() },
          { role: 'system', text: `Categorised as ${data.category} · ${data.priority} priority.`, time: new Date().toISOString() },
        ],
      };
      setTickets((prev) => [local, ...prev]);
    }
  };

  const handleVerify = async (id) => {
    try {
      await api.post(`complaints/${id}/verify/`);
    } catch { /* ok for mock */ }
    setTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, is_verified: true, status: 'RESOLVED' } : t))
    );
    setSelectedTicket((t) => t && t.id === id ? { ...t, is_verified: true } : t);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this ticket permanently?')) return;
    try {
      await api.delete(`complaints/${id}/`);
    } catch { /* ok for mock */ }
    setTickets((prev) => prev.filter((t) => t.id !== id));
    setSelectedTicket(null);
  };

  const FILTERS = [
    { key: 'ALL', label: 'All Tickets' },
    { key: 'PENDING', label: 'Open' },
    { key: 'IN_ACTION', label: 'In Progress' },
    { key: 'RESOLVED', label: 'Resolved' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 pt-20">
      {/* ── Top Bar ──────────────────────────────────────── */}
      <div className="border-b border-white/[0.06] bg-white/[0.02] backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
          {/* Header Row */}
          <div className="flex items-start sm:items-center justify-between gap-4 mb-6">
            {/* Welcome Section */}
            <div className="flex-1 min-w-0">
              <motion.h1
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="text-lg sm:text-2xl lg:text-3xl font-bold text-white truncate sm:truncate"
              >
                Welcome back, <span className="bg-gradient-to-r from-indigo-400 to-teal-400 bg-clip-text text-transparent block sm:inline">
                  {displayName}
                </span>
              </motion.h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1.5">Your complaint command center</p>
            </div>

            {/* New Complaint CTA */}
            <motion.button
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { setHandoffText(''); setModalOpen(true); }}
              className="flex items-center gap-1.5 px-3 sm:px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs sm:text-sm font-semibold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20 cursor-pointer shrink-0"
            >
              <Plus size={16} /> <span className="hidden sm:inline">New Complaint</span>
            </motion.button>
          </div>

          {/* Stats Grid */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3"
          >
            <StatCard icon={Ticket} label="Total" value={stats.total} accent="bg-indigo-500/10 text-indigo-400" />
            <StatCard icon={AlertCircle} label="Open" value={stats.open} accent="bg-red-500/10 text-red-400" />
            <StatCard icon={Loader2} label="In Progress" value={stats.inProgress} accent="bg-amber-500/10 text-amber-400" />
            <StatCard icon={CheckCircle2} label="Resolved" value={stats.resolved} accent="bg-emerald-500/10 text-emerald-400" />
          </motion.div>
        </div>
      </div>

      {/* ── Main Content ─────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-6">
          {/* ── Ticket List ── */}
          <div className={`${selectedTicket ? 'lg:col-span-2' : 'lg:col-span-5'}`}>
            {/* Filter bar */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex items-center gap-2 mb-4 sm:mb-5 overflow-x-auto pb-2 scrollbar-hide"
            >
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={`px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    filter === f.key
                      ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.06] border border-transparent'
                  }`}
                >
                  {f.label}
                  {f.key !== 'ALL' && (
                    <span className="ml-1.5 text-[10px] opacity-60">
                      {f.key === 'PENDING' ? stats.open : f.key === 'IN_ACTION' ? stats.inProgress : stats.resolved}
                    </span>
                  )}
                </button>
              ))}
            </motion.div>

            {/* Cards */}
            <div className={`space-y-3 sm:space-y-4 ${selectedTicket ? '' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 space-y-0'}`}>
              <AnimatePresence mode="popLayout">
                {filtered.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="col-span-full flex flex-col items-center justify-center py-12 sm:py-16 text-slate-500"
                  >
                    <Ticket size={40} className="mb-3 opacity-30" />
                    <p className="text-sm">No tickets found</p>
                  </motion.div>
                ) : (
                  filtered.map((t) => (
                    <TicketCard
                      key={t.id}
                      ticket={t}
                      onClick={() => setSelectedTicket(t)}
                    />
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* ── Ticket Detail Panel ── */}
          <AnimatePresence mode="wait">
            {selectedTicket && (
              <motion.div
                key={selectedTicket.id}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 40 }}
                className="lg:col-span-3 rounded-2xl sm:rounded-3xl bg-white/[0.025] border border-white/[0.06] p-4 sm:p-6 backdrop-blur-sm h-[calc(100vh-20rem)] sm:h-[calc(100vh-24rem)] overflow-y-auto"
              >
                <TicketDetail
                  ticket={selectedTicket}
                  onBack={() => setSelectedTicket(null)}
                  onVerify={handleVerify}
                  onDelete={handleDelete}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── New Complaint Modal ── */}
      <NewComplaintModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleNewComplaint}
        initialText={handoffText}
      />
    </div>
  );
};

export default StudentDashboard;
