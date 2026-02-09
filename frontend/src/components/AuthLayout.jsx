import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, MessageSquareText, Zap } from 'lucide-react';

/**
 * Shared split-screen layout for all auth pages (Login, Register, etc.).
 *
 * Props:
 *  - children : the form content (right side)
 *  - variant  : "login" | "register-student" | "register-authority"
 */

const panels = {
  login: {
    gradient: 'from-indigo-600 via-indigo-700 to-purple-800',
    heading: 'Welcome back to',
    highlight: 'HostelCMS',
    sub: 'Login to track complaints, get live updates, and stay connected with your hostel.',
    icon: MessageSquareText,
    testimonial: {
      quote: '"HostelCMS resolved my plumbing issue in under 2 hours. The AI categorisation was spot-on!"',
      author: 'Ananya S., Block A Resident',
    },
  },
  'register-student': {
    gradient: 'from-teal-600 via-teal-700 to-emerald-800',
    heading: 'Join your hostel on',
    highlight: 'HostelCMS',
    sub: 'Sign up as a student to report issues in seconds using plain English.',
    icon: Zap,
    testimonial: {
      quote: '"Registration took 30 seconds and I filed my first complaint right away. So easy!"',
      author: 'Rohan M., Block C Resident',
    },
  },
  'register-authority': {
    gradient: 'from-slate-700 via-slate-800 to-slate-900',
    heading: 'Manage your block on',
    highlight: 'HostelCMS',
    sub: 'Register as hostel authority to receive, prioritise, and resolve complaints efficiently.',
    icon: Shield,
    testimonial: {
      quote: '"The dashboard gives me instant visibility into every open issue across my block."',
      author: 'Dr. Kapoor, Block B Warden',
    },
  },
};

const AuthLayout = ({ children, variant = 'login' }) => {
  const panel = panels[variant] || panels.login;
  const Icon = panel.icon;

  return (
    <div className="min-h-screen flex bg-slate-950">
      {/* ── Left decorative panel (hidden on mobile) ── */}
      <div
        className={`hidden lg:flex lg:w-1/2 relative bg-gradient-to-br ${panel.gradient} flex-col justify-between p-12 overflow-hidden`}
      >
        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.15) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        {/* Glow */}
        <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-white/10 rounded-full blur-[120px]" />

        {/* Top – Logo */}
        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center backdrop-blur">
              <span className="text-white font-extrabold text-sm">H</span>
            </div>
            <span className="text-xl font-extrabold text-white tracking-tight">
              Hostel<span className="text-white/70">CMS</span>
            </span>
          </Link>
        </div>

        {/* Centre – Heading area */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 space-y-6"
        >
          <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center">
            <Icon size={32} className="text-white" />
          </div>
          <h2 className="text-4xl font-extrabold text-white leading-tight">
            {panel.heading}
            <br />
            <span className="text-white/90">{panel.highlight}.</span>
          </h2>
          <p className="text-white/60 text-lg max-w-md leading-relaxed">
            {panel.sub}
          </p>
        </motion.div>

        {/* Bottom – Testimonial */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="relative z-10 bg-white/10 backdrop-blur rounded-2xl p-6 border border-white/10"
        >
          <p className="text-white/80 text-sm italic leading-relaxed">
            {panel.testimonial.quote}
          </p>
          <p className="mt-3 text-white/50 text-xs font-medium">
            — {panel.testimonial.author}
          </p>
        </motion.div>
      </div>

      {/* ── Right side – form area ── */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-8 py-12 lg:py-0">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
};

export default AuthLayout;
