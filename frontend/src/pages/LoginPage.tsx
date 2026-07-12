import React, { useState } from 'react';
import { BarChart3Icon, AlertCircleIcon, Loader2Icon } from 'lucide-react';
import { authService } from '../services/api';

interface LoginPageProps {
  onLoginSuccess: (user: any) => void;
}

export function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await authService.login(email, password);
      onLoginSuccess(data.user);
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.detail || 'Invalid email or password. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (demoEmail: string, demoPwd: string) => {
    setLoading(true);
    setError('');
    try {
      const data = await authService.login(demoEmail, demoPwd);
      onLoginSuccess(data.user);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || 'Quick login failed. Verify server status.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 px-4 py-12 sm:px-6 lg:px-8 font-sans">
      <div className="w-full max-w-md space-y-6 rounded-2xl bg-slate-800 p-8 shadow-2xl border border-slate-700/50">
        <div className="flex flex-col items-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-500/25">
            <BarChart3Icon className="h-6 w-6" strokeWidth={2.4} />
          </div>
          <h2 className="mt-4 text-center text-2xl font-bold tracking-tight text-white">
            TransitOps Portal
          </h2>
          <p className="mt-1.5 text-center text-xs text-slate-400">
            Sign in to manage your transport fleet operations
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-rose-500/10 border border-rose-500/25 p-4 text-sm text-rose-400">
            <AlertCircleIcon className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Quick Demo Login Grid */}
        <div className="space-y-2.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400 text-center">
            Quick Access Demo Accounts
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickLogin('admin@transitops.com', 'admin123')}
              className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-700/50 bg-slate-850/40 text-xs text-slate-200 transition hover:bg-slate-700/50 hover:border-slate-600 focus-visible:ring-2 focus-visible:ring-blue-500 outline-none disabled:opacity-50 text-center"
            >
              <span className="font-semibold text-blue-400">Administrator</span>
              <span className="text-[9px] text-slate-500 mt-0.5">Full access</span>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickLogin('manager@transitops.com', 'manager123')}
              className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-700/50 bg-slate-850/40 text-xs text-slate-200 transition hover:bg-slate-700/50 hover:border-slate-600 focus-visible:ring-2 focus-visible:ring-blue-500 outline-none disabled:opacity-50 text-center"
            >
              <span className="font-semibold text-blue-400">Fleet Manager</span>
              <span className="text-[9px] text-slate-500 mt-0.5">Assets & Trips</span>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickLogin('safety@transitops.com', 'safety123')}
              className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-700/50 bg-slate-850/40 text-xs text-slate-200 transition hover:bg-slate-700/50 hover:border-slate-600 focus-visible:ring-2 focus-visible:ring-blue-500 outline-none disabled:opacity-50 text-center"
            >
              <span className="font-semibold text-blue-400">Safety Officer</span>
              <span className="text-[9px] text-slate-500 mt-0.5">Compliance</span>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickLogin('finance@transitops.com', 'finance123')}
              className="flex flex-col items-center justify-center p-3 rounded-xl border border-slate-700/50 bg-slate-850/40 text-xs text-slate-200 transition hover:bg-slate-700/50 hover:border-slate-600 focus-visible:ring-2 focus-visible:ring-blue-500 outline-none disabled:opacity-50 text-center"
            >
              <span className="font-semibold text-blue-400">Financial Analyst</span>
              <span className="text-[9px] text-slate-500 mt-0.5">Fuel & Expenses</span>
            </button>
          </div>
        </div>

        <div className="relative flex py-1 items-center">
          <div className="flex-grow border-t border-slate-700/40"></div>
          <span className="flex-shrink mx-3 text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Or Sign In Manually</span>
          <div className="flex-grow border-t border-slate-700/40"></div>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-3.5">
            <div>
              <label htmlFor="email-address" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Email Address
              </label>
              <input
                id="email-address"
                name="email"
                type="email"
                required
                disabled={loading}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="relative block w-full rounded-xl border border-slate-750 bg-slate-900 px-4 py-2.5 text-white placeholder-slate-600 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm"
                placeholder="email@transitops.com"
              />
            </div>
            <div>
              <label htmlFor="password" className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                disabled={loading}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="relative block w-full rounded-xl border border-slate-750 bg-slate-900 px-4 py-2.5 text-white placeholder-slate-600 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 text-sm"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="group relative flex w-full justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 transition disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2Icon className="h-4 w-4 animate-spin text-white" />
                Signing in...
              </span>
            ) : (
              'Sign In'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
