"use client";

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { KeyRound, Loader2, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function ChangePassword() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  const isFirstTime = searchParams.get('first') === 'true';
  const isExpired = searchParams.get('expired') === 'true';

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/admin/login');
    }
  }, [status, router]);

  const validatePasswordStrength = (pwd: string): boolean => {
    // 8-12 characters, upper, lower, digit, special character
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[#$@!%*?&])[A-Za-z\d#$@!%*?&]{8,12}$/;
    return passwordRegex.test(pwd);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('Por favor complete todos los campos.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('La nueva contraseña y su confirmación no coinciden.');
      return;
    }

    if (!validatePasswordStrength(newPassword)) {
      setError('La contraseña debe tener entre 8 y 12 caracteres, e incluir al menos una letra mayúscula, una letra minúscula, un número y un carácter especial (ej. #, $, @, !, %).');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      if (res.ok) {
        setSuccess(true);
        // Update NextAuth local session token
        await update({
          mustChangePassword: false,
          passwordChangedAt: new Date().toISOString()
        });
        
        setTimeout(() => {
          router.push('/admin');
        }, 1500);
      } else {
        const data = await res.json();
        setError(data.error || 'Ocurrió un error al intentar cambiar la contraseña.');
        setLoading(false);
      }
    } catch (err) {
      setError('No se pudo conectar con el servidor.');
      setLoading(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950 px-6 py-12 relative overflow-hidden">
      {/* Blueprint grid lines on background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:40px_40px] opacity-[0.03] pointer-events-none" />

      <div className="w-full max-w-md space-y-8 z-10">
        <div className="flex flex-col items-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-900 shadow-lg mb-4">
            <KeyRound className="h-7 w-7 text-white" />
          </div>
          <h2 className="text-center text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white font-sans">
            {isFirstTime ? 'Primer Ingreso' : isExpired ? 'Contraseña Expirada' : 'Cambiar Contraseña'}
          </h2>
          <p className="mt-2 text-center text-xs text-red-600 dark:text-red-400 font-bold max-w-sm">
            {isFirstTime 
              ? 'Por razones de seguridad de Paramethrix, debe actualizar la contraseña temporal para ingresar.' 
              : isExpired 
                ? 'Su contraseña ha superado el límite de validez de 365 días. Por favor configure una nueva.' 
                : 'Actualice sus credenciales administrativas.'}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200/60 dark:border-gray-800/60 bg-white dark:bg-gray-900 p-8 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Current Password */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Contraseña Actual
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-800 px-4 py-3 text-sm bg-white dark:bg-gray-950 text-gray-950 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                placeholder="Ingrese contraseña actual"
              />
            </div>

            {/* New Password */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Nueva Contraseña
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-800 px-4 py-3 text-sm bg-white dark:bg-gray-950 text-gray-950 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                placeholder="Ingrese nueva contraseña"
              />
            </div>

            {/* Confirm New Password */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Confirmar Nueva Contraseña
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-800 px-4 py-3 text-sm bg-white dark:bg-gray-950 text-gray-950 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                placeholder="Confirme nueva contraseña"
              />
            </div>

            {/* Error and Success banners */}
            {error && (
              <div className="flex items-center gap-2 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/50 p-4 text-red-800 dark:text-red-300 text-sm">
                <ShieldAlert className="w-5 h-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/50 p-4 text-emerald-800 dark:text-emerald-300 text-sm">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>Contraseña actualizada correctamente. Redirigiendo...</span>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || success}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-blue-600 text-white font-bold text-sm shadow-md hover:bg-blue-700 disabled:opacity-50 active:scale-[0.99] transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Actualizando...</span>
                </>
              ) : (
                <span>Actualizar Contraseña</span>
              )}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}
