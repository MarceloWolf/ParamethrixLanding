"use client";

import React, { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { ShieldAlert, Loader2, ArrowRight } from 'lucide-react';

export default function AdminLogin() {
  const router = useRouter();
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!username.trim() || !password.trim()) {
      setError('Por favor complete todos los campos.');
      return;
    }

    setLoading(true);
    try {
      const result = await signIn('credentials', {
        redirect: false,
        username,
        password
      });

      if (result?.error) {
        setError(result.error);
        setLoading(false);
      } else {
        // Fetch session details to check mustChangePassword and expiration
        const sessionRes = await fetch('/api/auth/session');
        const session = await sessionRes.json();
        
        if (session?.user) {
          const mustChange = session.user.mustChangePassword;
          const changedAt = session.user.passwordChangedAt;
          
          // Check 365 days expiration
          const lastChanged = new Date(changedAt);
          const now = new Date();
          const diffDays = Math.floor((now.getTime() - lastChanged.getTime()) / (1000 * 60 * 60 * 24));

          if (mustChange) {
            router.push('/admin/change-password?first=true');
          } else if (diffDays >= 365) {
            router.push('/admin/change-password?expired=true');
          } else {
            router.push('/admin');
          }
        } else {
          router.push('/admin');
        }
      }
    } catch (err) {
      setError('Error al conectar con el servidor de autenticación.');
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950 px-6 py-12 relative overflow-hidden">
      {/* Blueprint grid lines on background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:40px_40px] opacity-[0.03] pointer-events-none" />

      <div className="w-full max-w-md space-y-8 z-10">
        
        {/* Brand header */}
        <div className="flex flex-col items-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-900 shadow-lg mb-4">
            <svg viewBox="0 0 100 100" className="h-9 w-9 fill-white stroke-white stroke-[2]">
              <path d="M 30,20 L 30,80 M 30,20 L 55,20 C 68,20 68,44 55,44 L 30,44" />
              <path d="M 45,44 L 75,80 M 75,44 L 48,76" />
            </svg>
          </div>
          <h2 className="text-center text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white font-sans">
            Paramethrix Portal
          </h2>
          <p className="mt-2 text-center text-xs text-gray-500 dark:text-gray-400 uppercase tracking-widest font-bold">
            Acceso Administrativo
          </p>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl border border-gray-200/60 dark:border-gray-800/60 bg-white dark:bg-gray-900 p-8 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Username/Email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Usuario / Correo
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-800 px-4 py-3 text-sm bg-white dark:bg-gray-950 text-gray-950 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                placeholder="admin@paramethrix.com"
              />
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-800 px-4 py-3 text-sm bg-white dark:bg-gray-950 text-gray-950 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                placeholder="••••••••"
              />
            </div>

            {/* Error banner */}
            {error && (
              <div className="flex items-center gap-2 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/50 p-4 text-red-800 dark:text-red-300 text-sm">
                <ShieldAlert className="w-5 h-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-4.5 rounded-xl bg-blue-600 text-white font-bold text-sm shadow-md hover:bg-blue-700 disabled:opacity-50 active:scale-[0.99] transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Autenticando...</span>
                </>
              ) : (
                <>
                  <span>Iniciar Sesión</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
            
          </form>
        </div>
      </div>
    </div>
  );
}
