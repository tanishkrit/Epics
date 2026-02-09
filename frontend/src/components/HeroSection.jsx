import React, { useState, useEffect, useRef, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Loader2 } from 'lucide-react';
import AuthContext from '../context/AuthContext';
import { analyzeComplaint } from '../services/api';

const PLACEHOLDER_EXAMPLES = [
  "The water cooler on the 2nd floor is leaking...",
  "WiFi in Room 304 has been down since morning...",
  "The bathroom light in Block A keeps flickering...",
  "AC in the common room isn't cooling properly...",
  "There's a broken window latch in Room 112...",
];

const TypingPlaceholder = ({ visible }) => {
  const [text, setText] = useState('');
  const [exampleIndex, setExampleIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (!visible) return;           // pause animation when user is typing
    const current = PLACEHOLDER_EXAMPLES[exampleIndex];

    if (!isDeleting && charIndex < current.length) {
      timeoutRef.current = setTimeout(() => {
        setText(current.slice(0, charIndex + 1));
        setCharIndex((c) => c + 1);
      }, 45 + Math.random() * 30);
    } else if (!isDeleting && charIndex === current.length) {
      timeoutRef.current = setTimeout(() => setIsDeleting(true), 2000);
    } else if (isDeleting && charIndex > 0) {
      timeoutRef.current = setTimeout(() => {
        setText(current.slice(0, charIndex - 1));
        setCharIndex((c) => c - 1);
      }, 25);
    } else if (isDeleting && charIndex === 0) {
      setIsDeleting(false);
      setExampleIndex((i) => (i + 1) % PLACEHOLDER_EXAMPLES.length);
    }

    return () => clearTimeout(timeoutRef.current);
  }, [charIndex, isDeleting, exampleIndex, visible]);

  if (!visible) return null;

  return (
    <span className="text-slate-500 pointer-events-none absolute inset-0 px-5 py-4 text-base leading-relaxed">
      {text}
      <span className="inline-block w-0.5 h-5 bg-indigo-500 ml-0.5 align-middle animate-[pulse_1s_steps(1)_infinite]" />
    </span>
  );
};

const HeroSection = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    // If not logged in, redirect to login with preloaded text
    if (!user) {
      navigate('/login', { state: { pendingComplaint: complaint } });
      return;
    }

    if (!complaint.trim()) return;
    setError('');
    setLoading(true);

    try {
      const res = await analyzeComplaint(complaint);
      // Navigate to student dashboard with the analyzed data
      navigate('/student-dashboard', {
        state: { analyzed: res.data, rawText: complaint },
      });
    } catch (err) {
      setError('Could not reach the server. Please login and try from your dashboard.');
      setLoading(false);
    }
  };

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900" />
      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />
      {/* Radial glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[700px] bg-indigo-500/20 rounded-full blur-[120px]" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center pt-24 pb-20">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-400/20 mb-8"
        >
          <Sparkles size={16} className="text-indigo-400" />
          <span className="text-sm font-medium text-indigo-300">
            Powered by AI & NLP
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight"
        >
          Report Hostel Issues{' '}
          <br className="hidden sm:block" />
          with the{' '}
          <span className="bg-gradient-to-r from-indigo-400 to-teal-400 bg-clip-text text-transparent">
            Power of AI
          </span>
          .
        </motion.h1>

        {/* Sub-text */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed"
        >
          No complex forms. Just describe your issue, and our NLP engine handles
          the rest — auto-categorising, prioritising, and routing your complaint.
        </motion.p>

        {/* ── Functional Chat Input ── */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35 }}
          className="mt-10 max-w-2xl mx-auto"
        >
          <form
            onSubmit={handleSubmit}
            className="relative rounded-2xl bg-white/[0.07] backdrop-blur-xl border border-white/10 p-2 shadow-2xl shadow-indigo-500/10"
          >
            {/* Input area */}
            <div className="relative rounded-xl bg-white/[0.05] min-h-[60px]">
              <TypingPlaceholder visible={complaint.length === 0 && !loading} />
              <textarea
                value={complaint}
                onChange={(e) => setComplaint(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
                rows={2}
                disabled={loading}
                className="relative z-10 w-full bg-transparent text-white text-base leading-relaxed px-5 py-4 resize-none focus:outline-none placeholder-transparent disabled:opacity-50"
              />
            </div>

            {/* Error message */}
            {error && (
              <p className="text-red-400 text-xs mt-2 px-2">{error}</p>
            )}

            {/* Bottom bar */}
            <div className="flex items-center justify-between mt-2 px-2">
              <div className="flex gap-2">
                {['Plumbing', 'Electrical', 'WiFi'].map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-indigo-500/15 text-indigo-300 border border-indigo-500/20"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <button
                type="submit"
                disabled={loading || !complaint.trim()}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-all shadow-lg hover:shadow-indigo-500/25 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Analysing…
                  </>
                ) : (
                  <>
                    Try it Now
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>

        {/* Dashboard CTA - Show if logged in */}
        {user && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            onClick={() => navigate('/student-dashboard')}
            className="mt-6 px-6 py-3 rounded-xl bg-teal-500/20 border border-teal-500/30 text-teal-300 text-sm font-semibold hover:bg-teal-500/30 transition-all cursor-pointer"
          >
            Go to Your Dashboard
            <ArrowRight size={16} className="inline ml-2" />
          </motion.button>
        )}

        {/* Secondary CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.55 }}
          className="mt-8 flex flex-wrap justify-center gap-6 text-sm text-slate-400"
        >
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400" />
            Auto-categorised
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-400" />
            Real-time updates
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-purple-400" />
            Anonymous reporting
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
