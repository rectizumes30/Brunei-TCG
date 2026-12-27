'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { BRUNEI_BANKS } from '@/data/footballData';

export default function LoginPage() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [whatsapp, setWhatsapp] = useState('673');
  const [bank, setBank] = useState<string>(BRUNEI_BANKS[0]);
  const [rememberMe, setRememberMe] = useState(true);
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const savedEmail = localStorage.getItem('brunei_tcg_saved_email');
    if (savedEmail) {
      setEmail(savedEmail);
    }
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isSignUp) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (signUpError) throw signUpError;

        if (data.user) {
          const { error: profileError } = await supabase.from('profiles').insert({
            id: data.user.id,
            username: username.trim(),
            whatsapp_number: whatsapp.replace(/\D/g, ''),
            preferred_bank: bank,
          });
          if (profileError) throw profileError;
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
      }

      if (rememberMe) {
        localStorage.setItem('brunei_tcg_saved_email', email.trim());
      } else {
        localStorage.removeItem('brunei_tcg_saved_email');
      }

      router.push('/');
      router.refresh();
    } catch (err: any) {
      setError(err?.message || JSON.stringify(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <Link href="/" className="text-sm text-emerald-400 hover:underline">
          ← Back to Marketplace
        </Link>

        <h1 className="text-2xl font-bold mt-2">
          {isSignUp ? 'Create Seller Account' : 'Seller Login'}
        </h1>
        <p className="text-zinc-400 text-sm mt-1">
          {isSignUp
            ? 'Join Brunei Football TCG to list your cards.'
            : 'Sign in to manage your football card listings.'}
        </p>

        {error && (
          <div className="mt-4 p-3 bg-red-500/10 border border-red-500/40 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleAuth} autoComplete="on" className="mt-6 space-y-4">
          {isSignUp && (
            <>
              <div>
                <span className="block text-sm text-zinc-300 mb-1">Shop / Collector Name *</span>
                <input
                  type="text"
                  name="username"
                  autoComplete="username"
                  required
                  placeholder="e.g. Pepemon Cards BN"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <span className="block text-sm text-zinc-300 mb-1">Brunei WhatsApp Number *</span>
                <input
                  type="tel"
                  name="tel"
                  autoComplete="tel"
                  required
                  placeholder="6738123456"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
                />
              </div>

              <div>
                <span className="block text-sm text-zinc-300 mb-1">Accepted Payment Methods *</span>
                <select
                  value={bank}
                  onChange={(e) => setBank(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
                >
                  {BRUNEI_BANKS.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div>
            <span className="block text-sm text-zinc-300 mb-1">Email Address *</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <span className="block text-sm text-zinc-300 mb-1">Password *</span>
            <input
              type="password"
              name="password"
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              required
              minLength={6}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded accent-emerald-500"
            />
            Remember my login on this device
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold py-2.5 rounded-lg transition disabled:opacity-50"
          >
            {loading ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-zinc-400">
          {isSignUp ? 'Already have a seller account?' : "Don't have a seller account?"}{' '}
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
            }}
            className="text-emerald-400 font-medium hover:underline"
          >
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </button>
        </p>
      </div>
    </div>
  );
}
