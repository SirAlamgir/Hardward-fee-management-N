'use client';
import { useState } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { useQueryClient } from '@tanstack/react-query';
import { User, Lock, LogIn, Eye, EyeOff } from 'lucide-react';
import { api } from '@/lib/api';
import { Q } from '@/lib/queries';
import { Spinner } from '@/components/ui';

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const qc = useQueryClient();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(0);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api.post('/auth/login', { username, password });
      qc.clear();
      // Dashboard ka data abhi se mangwa lo
      qc.prefetchQuery(Q.dashboard());
      qc.prefetchQuery(Q.config());
      const next = params.get('next');
      router.replace(next && next.startsWith('/') && !next.startsWith('//') ? next : '/');
      router.refresh();
    } catch (err) {
      setError(err.message);
      setShake((n) => n + 1);
      setBusy(false);
    }
  };

  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-linear-to-br from-[#0f1d4d] via-navy to-blue-600 p-5" style={{ paddingTop: 'max(1.25rem, env(safe-area-inset-top))', paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}>
      <span className="pointer-events-none absolute -top-24 -right-20 size-80 animate-float rounded-full bg-white/10" />
      <span className="pointer-events-none absolute -bottom-24 -left-16 size-64 animate-float-slow rounded-full bg-cyan-400/20" />

      <motion.form
        key={shake}
        initial={shake ? { x: 0 } : { opacity: 0, y: 30, scale: 0.96 }}
        animate={shake ? { x: [0, -10, 10, -7, 7, -3, 0] } : { opacity: 1, y: 0, scale: 1 }}
        transition={shake ? { duration: 0.45 } : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-[400px] rounded-3xl bg-surface p-6 shadow-2xl md:p-8"
        onSubmit={submit}
      >
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.15 }}>
          <Image src="/logo.png" alt="The Harvard Academy" width={88} height={96} priority className="mx-auto mb-3 h-24 w-auto" />
        </motion.div>
        <h3 className="text-center text-xl font-bold text-head">The Harvard Academy</h3>
        <p className="mt-0.5 mb-5 text-center text-[13px] text-muted">Fee Manager &middot; Admin login</p>

        <AnimatePresence>
          {error && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
              <div className="alert alert-error" role="alert">{error}</div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mb-4">
          <label className="label" htmlFor="u">Username</label>
          <div className="relative">
            <User size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
            <input id="u" className="input pl-11" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" autoCorrect="off" required />
          </div>
        </div>
        <div className="mb-6">
          <label className="label" htmlFor="p">Password</label>
          <div className="relative">
            <Lock size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
            <input id="p" type={show ? 'text' : 'password'} className="input px-11" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
            <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute top-1/2 right-1.5 flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted active:scale-90">
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
        <motion.button whileTap={{ scale: 0.97 }} className="btn btn-primary h-12 w-full text-base" disabled={busy}>
          {busy ? <Spinner /> : <LogIn size={19} />} {busy ? 'Please wait...' : 'Login'}
        </motion.button>
      </motion.form>
    </div>
  );
}
