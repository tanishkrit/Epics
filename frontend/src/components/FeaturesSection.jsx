import React from 'react';
import { motion } from 'framer-motion';
import { Brain, Radio, ShieldCheck } from 'lucide-react';

const features = [
  {
    icon: Brain,
    title: 'AI Auto-Tagging',
    description:
      'We automatically detect the category — Plumbing, Electrical, WiFi — so you never have to fill out a single dropdown.',
    gradient: 'from-indigo-500 to-blue-500',
    bg: 'bg-indigo-50',
    iconColor: 'text-indigo-600',
  },
  {
    icon: Radio,
    title: 'Real-Time Tracking',
    description:
      "Live status updates from 'Received' to 'In Progress' to 'Resolved'. You'll always know exactly where your complaint stands.",
    gradient: 'from-teal-500 to-emerald-500',
    bg: 'bg-teal-50',
    iconColor: 'text-teal-600',
  },
  {
    icon: ShieldCheck,
    title: 'Privacy First',
    description:
      'Submit complaints anonymously when needed. Your identity is protected, and your voice is still heard.',
    gradient: 'from-purple-500 to-pink-500',
    bg: 'bg-purple-50',
    iconColor: 'text-purple-600',
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.15, ease: 'easeOut' },
  }),
};

const FeaturesSection = () => {
  return (
    <section
      id="features"
      className="relative py-24 sm:py-32 bg-gradient-to-b from-slate-50 to-white"
    >
      {/* Section header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.5 }}
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold tracking-wide uppercase mb-4">
            Features
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Everything you need,{' '}
            <span className="text-indigo-600">nothing you don't</span>
          </h2>
          <p className="mt-4 text-lg text-slate-500 max-w-2xl mx-auto">
            A streamlined complaint workflow designed around how students
            actually report issues — naturally, quickly, and without friction.
          </p>
        </motion.div>

        {/* Cards grid */}
        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-50px' }}
                variants={cardVariants}
                className="group relative rounded-2xl bg-white border border-slate-200 p-8 text-left shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300"
              >
                {/* Gradient top bar */}
                <div
                  className={`absolute inset-x-0 top-0 h-1 rounded-t-2xl bg-gradient-to-r ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                />

                {/* Icon */}
                <div
                  className={`w-12 h-12 rounded-xl ${feature.bg} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}
                >
                  <Icon size={24} className={feature.iconColor} />
                </div>

                {/* Content */}
                <h3 className="text-lg font-bold text-slate-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-slate-500 leading-relaxed text-sm">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
