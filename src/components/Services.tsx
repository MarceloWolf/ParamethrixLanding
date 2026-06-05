"use client";

import React from 'react';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Layers, Database, Smartphone, Code } from 'lucide-react';

export default function Services() {
  const t = useTranslations('Services');

  const cardList = [
    {
      key: 'erp',
      title: t('erp.title'),
      desc: t('erp.desc'),
      icon: Database,
      colorClass: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 border-blue-100 dark:border-blue-900/40'
    },
    {
      key: 'saas',
      title: t('saas.title'),
      desc: t('saas.desc'),
      icon: Layers,
      colorClass: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-100 dark:border-indigo-900/40'
    },
    {
      key: 'mobile',
      title: t('mobile.title'),
      desc: t('mobile.desc'),
      icon: Smartphone,
      colorClass: 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40 border-sky-100 dark:border-sky-900/40'
    },
    {
      key: 'custom',
      title: t('custom.title'),
      desc: t('custom.desc'),
      icon: Code,
      colorClass: 'text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/40 border-violet-100 dark:border-violet-900/40'
    }
  ];

  return (
    <section id="services" className="py-24 bg-gray-50/50 dark:bg-gray-900/20 border-y border-gray-100 dark:border-gray-900">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center mb-20">
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl dark:text-white font-sans">
            {t('title')}
          </h2>
          <p className="mt-4 text-base text-gray-600 dark:text-gray-400">
            {t('subtitle')}
          </p>
        </div>

        {/* Services Grid */}
        <div className="mx-auto grid max-w-none grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {cardList.map((service, idx) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={service.key}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                whileHover={{ y: -6, scale: 1.02 }}
                className="relative flex flex-col justify-between rounded-2xl border border-gray-200/60 dark:border-gray-800/60 bg-white dark:bg-gray-950 p-8 shadow-sm hover:shadow-xl hover:border-blue-500/40 dark:hover:border-blue-400/40 transition-all duration-300"
              >
                <div>
                  {/* Icon Box */}
                  <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl border ${service.colorClass} mb-6`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  
                  {/* Title */}
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white font-sans">
                    {service.title}
                  </h3>
                  
                  {/* Description */}
                  <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                    {service.desc}
                  </p>
                </div>

                {/* Bottom link simulation */}
                <div className="mt-8 flex items-center text-xs font-bold text-blue-600 dark:text-blue-400">
                  <span>Saber más</span>
                  <span className="ml-1 select-none transition-transform group-hover:translate-x-1">→</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
