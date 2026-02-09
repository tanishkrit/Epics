import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, Eye, EyeOff, Loader2, Chrome } from 'lucide-react';
import AuthContext from '../context/AuthContext';
import AuthLayout from '../components/AuthLayout';
import { registerStudent, registerAuthority } from '../services/api';

const Login = () => {
  const { loginUser } = useContext(AuthContext);
  const { googleSignIn } = useContext(AuthContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await loginUser(form.username, form.password);

    if (result?.success) {
      const user = result.user;
      if (user?.is_authority) navigate('/authority-dashboard');
      else navigate('/student-dashboard');
    } else {
      setError(result?.message || 'Invalid credentials. Please try again.');
    }
    setLoading(false);
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    setError('');
    const result = await googleSignIn();
    if (result?.success) {
      const email = result.user?.email;
      const uid = result.user?.uid;
      if (!email || !uid) {
        setError('Google sign-in succeeded but missing account data.');
        setGoogleLoading(false);
        return;
      }

      const username = email.split('@')[0];
      const password = uid;
      const loginResult = await loginUser(username, password);
      if (loginResult?.success) {
        const role = loginResult.user?.is_authority ? 'authority' : 'student';
        navigate(role === 'authority' ? '/authority-dashboard' : '/student-dashboard');
      } else {
        setError('No active account found. Please register first.');
      }
    } else {
      setError(result?.message || 'Google sign-in failed.');
    }
    setGoogleLoading(false);
  };

  return (
    <AuthLayout variant="login">
      {/* Mobile logo */}
      <div className="lg:hidden flex items-center gap-2 mb-8">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-600 to-indigo-500 flex items-center justify-center">
          <span className="text-white font-extrabold text-sm">H</span>
        </div>
        <span className="text-xl font-extrabold text-white tracking-tight">
          Hostel<span className="text-indigo-400">CMS</span>
        </span>
      </div>

      <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
        Sign in to your account
      </h1>
      <p className="mt-2 text-slate-400 text-sm">
        Don't have an account?{' '}
        <Link to="/register/student" className="text-indigo-400 hover:text-indigo-300 font-medium">
          Register here
        </Link>
      </p>

      {error && (
        <div className="mt-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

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

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Username */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Username
          </label>
          <input
            type="text"
            value={form.username}
            onChange={set('username')}
            placeholder="e.g. john_doe or REG-2024-001"
            required
            className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
          />
        </div>

        {/* Password */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Password
          </label>
          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'}
              value={form.password}
              onChange={set('password')}
              placeholder="••••••••"
              required
              className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPw(!showPw)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
            >
              {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-950 transition disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          {loading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <LogIn size={18} />
          )}
          {loading ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      {/* Bottom link */}
      <p className="mt-8 text-center text-xs text-slate-500">
        Are you hostel staff?{' '}
        <Link to="/register/authority" className="text-indigo-400 hover:text-indigo-300">
          Register as Authority
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
