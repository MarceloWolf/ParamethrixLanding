"use client";

import React from 'react';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Sparkles, Terminal } from 'lucide-react';

export default function Hero() {
  const t = useTranslations('Hero');

  // SVG Drawing Line Animation
  const iconVariants: any = {
    hidden: { opacity: 0, pathLength: 0 },
    visible: {
      opacity: 1,
      pathLength: 1,
      transition: {
        duration: 2.5,
        ease: "easeInOut"
      }
    }
  };

  const gridVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 0.15,
      transition: { duration: 1.5 }
    }
  };

  return (
    <section id="home" className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-gradient-to-b from-blue-50/30 via-white to-white dark:from-gray-950 dark:via-gray-950 dark:to-gray-950 py-20">
      
      {/* 1. Matrix/Grid Technical Background */}
      <motion.div 
        variants={gridVariants}
        initial="hidden"
        animate="visible"
        className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" 
      />

      <div className="mx-auto max-w-7xl px-6 lg:px-8 flex flex-col lg:flex-row items-center gap-12 lg:gap-20 z-10 w-full">
        {/* Left Column: Text & CTAs */}
        <div className="flex-1 text-center lg:text-left flex flex-col items-center lg:items-start">
          {/* Badge */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-100 dark:border-blue-900/50 mb-6"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Paramethrix Software Engine</span>
          </motion.div>

          {/* Heading */}
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-6xl dark:text-white font-sans max-w-2xl"
          >
            {t('title')}
          </motion.h1>

          {/* Subtitle */}
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-400 max-w-xl"
          >
            {t('subtitle')}
          </motion.p>

          {/* CTAs */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-10 flex flex-col sm:flex-row gap-4 items-center"
          >
            <a
              href="#contact"
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3.5 rounded-xl bg-blue-600 text-white font-bold text-sm shadow-lg shadow-blue-500/25 hover:bg-blue-700 hover:shadow-blue-500/35 active:scale-95 transition-all"
            >
              <span>{t('cta')}</span>
              <Sparkles className="w-4 h-4 fill-white" />
            </a>
            
            <a
              href="#services"
              className="inline-flex items-center justify-center w-full sm:w-auto px-6 py-3.5 rounded-xl border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 font-bold text-sm bg-transparent hover:bg-gray-50 dark:hover:bg-gray-900 active:scale-95 transition-all"
            >
              Nuestros Servicios
            </a>
          </motion.div>
        </div>

        {/* Right Column: Interactive Monogram SVG */}
        <div className="flex-1 flex justify-center items-center relative w-full max-w-[420px] lg:max-w-none">
          {/* Subtle glowing halo behind logo */}
          <div className="absolute w-72 h-72 rounded-full bg-blue-500/10 blur-3xl dark:bg-blue-400/5 animate-pulse pointer-events-none" />

          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            whileHover={{ scale: 1.03 }}
            className="relative w-full aspect-square max-w-[400px] border border-gray-200/50 dark:border-gray-800/40 rounded-3xl bg-white/40 dark:bg-gray-950/40 backdrop-blur-sm p-8 flex items-center justify-center shadow-2xl"
          >
            {/* Corner brackets simulating engineering blueprints */}
            <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-blue-500/30" />
            <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-blue-500/30" />
            <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-blue-500/30" />
            <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-blue-500/30" />

            {/* Monogram SVG drawing */}
            <svg 
              viewBox="0 0 100 100" 
              className="w-4/5 h-4/5 select-none drop-shadow-xl"
            >
              {/* Reference Grid lines */}
              <line x1="10" y1="50" x2="90" y2="50" className="stroke-gray-100 dark:stroke-gray-900 stroke-1" strokeDasharray="4 4" />
              <line x1="50" y1="10" x2="50" y2="90" className="stroke-gray-100 dark:stroke-gray-900 stroke-1" strokeDasharray="4 4" />

              {/* Monogram P-X Path drawing */}
              {/* Rho (P) Segment */}
              <motion.path 
                d="M 32,18 L 32,82"
                fill="none"
                stroke="url(#blueGradient)"
                strokeWidth="7"
                strokeLinecap="round"
                variants={iconVariants}
                initial="hidden"
                animate="visible"
              />
              <motion.path 
                d="M 32,18 L 58,18 C 72,18 72,42 58,42 L 32,42"
                fill="none"
                stroke="url(#blueGradient)"
                strokeWidth="7"
                strokeLinecap="round"
                variants={iconVariants}
                initial="hidden"
                animate="visible"
              />
              
              {/* Chi (X) Segment */}
              <motion.path 
                d="M 45,42 L 78,82"
                fill="none"
                stroke="url(#indigoGradient)"
                strokeWidth="7"
                strokeLinecap="round"
                variants={iconVariants}
                initial="hidden"
                animate="visible"
              />
              <motion.path 
                d="M 78,42 L 50,76"
                fill="none"
                stroke="url(#indigoGradient)"
                strokeWidth="7"
                strokeLinecap="round"
                variants={iconVariants}
                initial="hidden"
                animate="visible"
              />

              {/* Gradients definitions */}
              <defs>
                <linearGradient id="blueGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#1d4ed8" />
                </linearGradient>
                <linearGradient id="indigoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#4338ca" />
                </linearGradient>
              </defs>
            </svg>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
