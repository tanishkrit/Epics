import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, Eye, EyeOff, Loader2, Chrome } from 'lucide-react';
import { registerStudent } from '../services/api';
import AuthContext from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';

const HOSTEL_OPTIONS = [
  'Block A', 'Block B', 'Block C', 'Block D',
  'Block E', 'Block F',
];

const RegisterStudent = () => {
  const navigate = useNavigate();
  const { googleSignIn, loginUser } = useContext(AuthContext);
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleData, setGoogleData] = useState(null);
  const [googleExtra, setGoogleExtra] = useState({ hostel: '', roomNo: '' });

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    hostel: '',
    roomNo: '',
  });

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await registerStudent({
        username: form.username,
        password: form.password,
        profile: {
          reg_number: form.username,
          college_email: form.email,
          block_no: form.hostel,
          room_no: form.roomNo,
          mobile: '',
        },
      });
      navigate('/login');
    } catch (err) {
      const data = err.response?.data;
      setError(data ? (typeof data === 'string' ? data : JSON.stringify(data)) : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    setError('');
    const result = await googleSignIn();
    if (result?.success) {
      setGoogleData(result.user);
    } else {
      setError(result?.message || 'Google sign-in failed.');
    }
    setGoogleLoading(false);
  };

  const handleGoogleComplete = async (e) => {
    e.preventDefault();
    if (!googleData?.email) return;

    const username = googleData.email.split('@')[0];
    const password = googleData.uid;

    try {
      await registerStudent({
        username,
        password,
        profile: {
          reg_number: username,
          college_email: googleData.email,
          block_no: googleExtra.hostel,
          room_no: googleExtra.roomNo,
          mobile: '',
        },
      });
    } catch {
      // If already exists, continue to login below.
    }

    const loginResult = await loginUser(username, password);
    if (loginResult?.success) {
      navigate('/student-dashboard');
    } else {
      setError(loginResult?.message || 'Unable to login after Google sign-in.');
    }
  };

  const inputCls =
    'w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition';

  return (
    <AuthLayout variant="register-student">
      {/* Mobile logo */}
      <div className="lg:hidden flex items-center gap-2 mb-6">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-teal-600 to-emerald-500 flex items-center justify-center">
          <span className="text-white font-extrabold text-sm">H</span>
        </div>
        <span className="text-xl font-extrabold text-white tracking-tight">
          Hostel<span className="text-teal-400">CMS</span>
        </span>
      </div>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
        Create student account
      </h1>
      <p className="mt-2 text-slate-400 text-sm">
        Already registered?{' '}
        <Link to="/login" className="text-teal-400 hover:text-teal-300 font-medium">
          Sign in
        </Link>
      </p>

      {error && !googleData && (
        <div className="mt-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      {!googleData ? (
        <>
          <div className="mt-6">
            <button
              type="button"
              onClick={handleGoogle}
              disabled={googleLoading}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white text-slate-900 font-semibold hover:bg-slate-100 transition disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {googleLoading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Chrome size={18} />
              )}
              Continue with Google
            </button>
          </div>

          <div className="my-6 flex items-center gap-4 text-slate-600 text-xs">
            <span className="flex-1 h-px bg-slate-800" />
            OR
            <span className="flex-1 h-px bg-slate-800" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
        {/* Full Name / Username */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Full Name</label>
          <input type="text" value={form.username} onChange={set('username')} placeholder="John Doe" required className={inputCls} />
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
          <input type="email" value={form.email} onChange={set('email')} placeholder="john@college.edu" required className={inputCls} />
        </div>

        {/* Password row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                value={form.password}
                onChange={set('password')}
                placeholder="••••••••"
                required
                className={`${inputCls} pr-10`}
              />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Confirm Password</label>
            <input type="password" value={form.confirmPassword} onChange={set('confirmPassword')} placeholder="••••••••" required className={inputCls} />
          </div>
        </div>

        {/* Hostel + Room */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Hostel Name</label>
            <select value={form.hostel} onChange={set('hostel')} required className={`${inputCls} appearance-none`}>
              <option value="" disabled>Select hostel…</option>
              {HOSTEL_OPTIONS.map((h) => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Room Number</label>
            <input type="text" value={form.roomNo} onChange={set('roomNo')} placeholder="e.g. A-204" required className={inputCls} />
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-teal-600 text-white font-semibold hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 focus:ring-offset-slate-950 transition disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : <UserPlus size={18} />}
          {loading ? 'Creating account…' : 'Create Account'}
        </button>
          </form>
        </>
      ) : (
        <form onSubmit={handleGoogleComplete} className="mt-6 space-y-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <p className="text-sm text-slate-300">
              Finish signup for <span className="font-semibold text-white">Student</span>
            </p>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Hostel Name"
                value={googleExtra.hostel}
                onChange={(e) => setGoogleExtra({ ...googleExtra, hostel: e.target.value })}
                required
                className="px-4 py-3 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500"
              />
              <input
                type="text"
                placeholder="Room Number"
                value={googleExtra.roomNo}
                onChange={(e) => setGoogleExtra({ ...googleExtra, roomNo: e.target.value })}
                required
                className="px-4 py-3 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-500"
              />
            </div>
            {error && (
              <div className="mt-4 px-3 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                {error}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full px-4 py-3 rounded-xl bg-teal-600 text-white font-semibold hover:bg-teal-700 transition"
          >
            Continue
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-xs text-slate-500">
        Are you hostel staff?{' '}
        <Link to="/register/authority" className="text-teal-400 hover:text-teal-300">
          Register as Authority
        </Link>
      </p>
    </AuthLayout>
  );
};

export default RegisterStudent;
