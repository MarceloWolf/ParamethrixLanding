"use client";

import React, { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, CheckCircle2, AlertTriangle, Phone, Mail, User } from 'lucide-react';

interface CountryCode {
  code: string;
  flag: string;
  name: string;
  mask: string;
  length: number;
}

export default function ContactForm() {
  const t = useTranslations('Contact');

  const countries: CountryCode[] = [
    { code: '+34', flag: '🇪🇸', name: 'España', mask: '999 999 999', length: 9 },
    { code: '+44', flag: '🇬🇧', name: 'Reino Unido', mask: '9999 999999', length: 10 },
    { code: '+33', flag: '🇫🇷', name: 'Francia', mask: '9 99 99 99 99', length: 9 },
    { code: '+351', flag: '🇵🇹', name: 'Portugal', mask: '999 999 999', length: 9 },
    { code: '+55', flag: '🇧🇷', name: 'Brasil', mask: '99 99999 9999', length: 11 },
    { code: '+54', flag: '🇦🇷', name: 'Argentina', mask: '9 99 9999 9999', length: 11 },
    { code: '+1', flag: '🇺🇸', name: 'Estados Unidos', mask: '999 999 9999', length: 10 }
  ];

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneCountry, setPhoneCountry] = useState(countries[0]);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [message, setMessage] = useState('');

  // Validation States
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState('');

  // Character Counter
  const messageLimit = 2000;
  const charsRemaining = messageLimit - message.length;

  // Mask Phone Input Typing
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const originalSelectionStart = input.selectionStart || 0;
    const valueBefore = input.value;

    // Only allow digits
    const digits = valueBefore.replace(/\D/g, '');
    
    // Limit to country code length
    const limitedDigits = digits.slice(0, phoneCountry.length);
    
    // Format according to mask (simple replacement)
    let formatted = '';
    let digitIdx = 0;
    
    for (let i = 0; i < phoneCountry.mask.length && digitIdx < limitedDigits.length; i++) {
      if (phoneCountry.mask[i] === '9') {
        formatted += limitedDigits[digitIdx++];
      } else {
        formatted += phoneCountry.mask[i];
      }
    }
    
    setPhoneNumber(formatted);

    // Calculate selection start position to prevent cursor jumping
    let digitsBeforeCursor = 0;
    for (let i = 0; i < originalSelectionStart; i++) {
      if (/\d/.test(valueBefore[i])) {
        digitsBeforeCursor++;
      }
    }

    let newSelectionStart = 0;
    let formattedDigitsCount = 0;
    for (let i = 0; i < formatted.length; i++) {
      if (formattedDigitsCount < digitsBeforeCursor) {
        newSelectionStart = i + 1;
        if (/\d/.test(formatted[i])) {
          formattedDigitsCount++;
        }
      } else {
        break;
      }
    }

    // Restore cursor position in the next tick
    requestAnimationFrame(() => {
      input.setSelectionRange(newSelectionStart, newSelectionStart);
    });
  };

  // Reset phone when changing country
  useEffect(() => {
    setPhoneNumber('');
  }, [phoneCountry]);

  const validateForm = (): boolean => {
    const tempErrors: Record<string, string> = {};
    
    // Name validation
    const nameRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑçÇüÜïÏàÀèÈùÙâÂêÊîÎôÔûÛëËÿŸãÃõÕ\s\-\']+$/;
    if (!firstName.trim()) {
      tempErrors.firstName = t('errors.required');
    } else if (firstName.length < 2 || firstName.length > 50 || !nameRegex.test(firstName)) {
      tempErrors.firstName = t('errors.nameFormat');
    }

    // Last name validation
    if (!lastName.trim()) {
      tempErrors.lastName = t('errors.required');
    } else if (lastName.length < 2 || lastName.length > 50 || !nameRegex.test(lastName)) {
      tempErrors.lastName = t('errors.nameFormat');
    }

    // Email validation (strict xxx@ccc.com)
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!email.trim()) {
      tempErrors.email = t('errors.required');
    } else if (email.length > 100 || !emailRegex.test(email)) {
      tempErrors.email = t('errors.emailFormat');
    }

    // Phone validation
    const digitsOnly = phoneNumber.replace(/\D/g, '');
    if (!phoneNumber.trim()) {
      tempErrors.phoneNumber = t('errors.required');
    } else if (digitsOnly.length !== phoneCountry.length) {
      tempErrors.phoneNumber = t('errors.phoneFormat');
    }

    // Message validation
    if (message.length > messageLimit) {
      tempErrors.message = t('errors.messageLimit');
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    setSuccess(false);

    if (!validateForm()) return;

    setLoading(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phoneCountryCode: phoneCountry.code,
          phoneNumber: phoneNumber.replace(/\D/g, ''),
          message
        })
      });

      if (res.ok) {
        setSuccess(true);
        // Clear fields
        setFirstName('');
        setLastName('');
        setEmail('');
        setPhoneNumber('');
        setMessage('');
      } else {
        const errData = await res.json();
        setServerError(errData.error || 'Ocurrió un error al enviar el formulario.');
      }
    } catch (err) {
      setServerError('No se pudo conectar con el servidor. Por favor, inténtelo de nuevo más tarde.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-24 bg-gray-50/30 dark:bg-gray-950/30 relative overflow-hidden">
      {/* Blueprint grid lines on background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:30px_30px] opacity-[0.05] pointer-events-none" />

      <div className="mx-auto max-w-4xl px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center mb-16">
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl dark:text-white font-sans">
            {t('title')}
          </h2>
          <p className="mt-4 text-base text-gray-600 dark:text-gray-400">
            {t('subtitle')}
          </p>
        </div>

        {/* Contact Form Card */}
        <div className="rounded-3xl border border-gray-200/60 dark:border-gray-800/60 bg-white/70 dark:bg-gray-950/70 backdrop-blur-md p-8 md:p-12 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Row 1: Nombre & Apellido */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-blue-500" />
                  {t('firstName')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className={`w-full rounded-xl border px-4 py-3 text-sm bg-white dark:bg-gray-900 text-gray-950 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                    errors.firstName ? 'border-red-500 dark:border-red-600' : 'border-gray-200 dark:border-gray-800'
                  }`}
                  placeholder={t('placeholderFirstName')}
                />
                {errors.firstName && <span className="text-xs text-red-500">{errors.firstName}</span>}
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-blue-500" />
                  {t('lastName')} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className={`w-full rounded-xl border px-4 py-3 text-sm bg-white dark:bg-gray-900 text-gray-950 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                    errors.lastName ? 'border-red-500 dark:border-red-600' : 'border-gray-200 dark:border-gray-800'
                  }`}
                  placeholder={t('placeholderLastName')}
                />
                {errors.lastName && <span className="text-xs text-red-500">{errors.lastName}</span>}
              </div>
            </div>

            {/* Row 2: Correo Electrónico */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-blue-500" />
                {t('email')} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full rounded-xl border px-4 py-3 text-sm bg-white dark:bg-gray-900 text-gray-950 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                  errors.email ? 'border-red-500 dark:border-red-600' : 'border-gray-200 dark:border-gray-800'
                }`}
                placeholder={t('placeholderEmail')}
              />
              {errors.email && <span className="text-xs text-red-500">{errors.email}</span>}
            </div>

            {/* Row 3: Teléfono Internacional */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-blue-500" />
                {t('phone')} <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2">
                {/* Country selector */}
                <select
                  value={phoneCountry.code}
                  onChange={(e) => {
                    const selected = countries.find(c => c.code === e.target.value);
                    if (selected) setPhoneCountry(selected);
                  }}
                  className="w-24 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-3 text-sm font-semibold text-gray-700 dark:text-gray-200 outline-none"
                >
                  {countries.map(c => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.code}
                    </option>
                  ))}
                </select>

                {/* Masked input */}
                <input
                  type="text"
                  value={phoneNumber}
                  onChange={handlePhoneChange}
                  className={`w-full flex-1 rounded-xl border px-4 py-3 text-sm bg-white dark:bg-gray-900 text-gray-950 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                    errors.phoneNumber ? 'border-red-500 dark:border-red-600' : 'border-gray-200 dark:border-gray-800'
                  }`}
                  placeholder={phoneCountry.mask.replace(/9/g, '_')}
                />
              </div>
              {errors.phoneNumber && <span className="text-xs text-red-500">{errors.phoneNumber}</span>}
            </div>

            {/* Row 4: Mensaje */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  {t('message')}
                </label>
                <span className={`text-[10px] font-bold ${charsRemaining < 0 ? 'text-red-500' : 'text-gray-400'}`}>
                  {t('charsRemaining', { count: Math.max(0, charsRemaining) })}
                </span>
              </div>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value.slice(0, messageLimit))}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-800 px-4 py-3 text-sm bg-white dark:bg-gray-900 text-gray-950 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-y min-h-[140px]"
                placeholder={t('placeholderMessage')}
              />
              {errors.message && <span className="text-xs text-red-500">{errors.message}</span>}
            </div>

            {/* Success and Server error banners */}
            <AnimatePresence>
              {success && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/50 p-4 text-emerald-800 dark:text-emerald-300 text-sm"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>{t('success')}</span>
                </motion.div>
              )}

              {serverError && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-2 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/50 p-4 text-red-800 dark:text-red-300 text-sm"
                >
                  <AlertTriangle className="w-5 h-5 shrink-0" />
                  <span>{serverError}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-blue-600 text-white font-bold text-sm shadow-lg shadow-blue-500/20 hover:bg-blue-700 disabled:opacity-50 active:scale-[0.99] transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t('submitting')}</span>
                </>
              ) : (
                <span>{t('submit')}</span>
              )}
            </button>

          </form>
        </div>
      </div>
    </section>
  );
}
