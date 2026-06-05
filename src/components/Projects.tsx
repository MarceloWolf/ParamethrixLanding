"use client";

import React, { useState, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Laptop, Smartphone, Cpu } from 'lucide-react';

export default function Projects() {
  const t = useTranslations('Projects');
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const [scrollActive, setScrollActive] = useState(false);

  const projectsList = [
    {
      id: 1,
      title: "FinTech Core ERP",
      category: "ERP & Finance",
      icon: Cpu,
      desc: "Sistema centralizado de conciliación bancaria y facturación electrónica capaz de procesar millones de transacciones diarias con latencia ultra-baja.",
      tech: ["Next.js", "Go", "PostgreSQL", "Kafka"]
    },
    {
      id: 2,
      title: "MedLink SaaS",
      category: "SaaS Platform",
      icon: Laptop,
      desc: "Plataforma multinacional de telemedicina con videollamadas integradas, agendas dinámicas y expediente clínico electrónico cifrado de extremo a extremo.",
      tech: ["React", "NestJS", "WebRTC", "MongoDB"]
    },
    {
      id: 3,
      title: "LogiFleet App",
      category: "Mobile App",
      icon: Smartphone,
      desc: "Aplicación móvil corporativa para la optimización de rutas logísticas y seguimiento de flotas en tiempo real, operando de manera offline en zonas rurales.",
      tech: ["React Native", "Node.js", "Redis", "Google Maps API"]
    },
    {
      id: 4,
      title: "EduAdapt System",
      category: "SaaS / EdTech",
      icon: Cpu,
      desc: "Algoritmo de aprendizaje adaptativo a medida que personaliza rutas educativas en función del rendimiento y velocidad de absorción del estudiante.",
      tech: ["Python", "FastAPI", "TensorFlow", "PostgreSQL"]
    }
  ];

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const offset = direction === 'left' ? -350 : 350;
      scrollRef.current.scrollTo({
        left: scrollLeft + offset,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section id="projects" className="py-24 overflow-hidden bg-white dark:bg-gray-950">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        
        {/* Header with control arrows */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-16 gap-6">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl dark:text-white font-sans">
              {t('title')}
            </h2>
            <p className="mt-4 text-base text-gray-600 dark:text-gray-400">
              {t('subtitle')}
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => handleScroll('left')}
              className="flex h-12 w-12 items-center justify-center rounded-xl border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors shadow-sm"
              aria-label="Anterior"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => handleScroll('right')}
              className="flex h-12 w-12 items-center justify-center rounded-xl border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors shadow-sm"
              aria-label="Siguiente"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Carousel Container */}
        <div 
          ref={scrollRef}
          className="flex gap-6 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-6"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {projectsList.map((project) => {
            const Icon = project.icon;
            return (
              <motion.div
                key={project.id}
                className="w-[300px] sm:w-[380px] shrink-0 snap-start rounded-2xl border border-gray-200/50 dark:border-gray-800/50 bg-white/50 dark:bg-gray-950/50 backdrop-blur-sm p-6 flex flex-col justify-between hover:border-blue-500/20 dark:hover:border-blue-400/20 hover:shadow-lg transition-all duration-300"
              >
                <div>
                  {/* Visual preview placeholder with technical grids */}
                  <div className="relative h-44 w-full rounded-xl bg-gradient-to-br from-gray-50 to-gray-100/50 dark:from-gray-900 dark:to-gray-900/50 border border-gray-200/40 dark:border-gray-800/40 overflow-hidden flex items-center justify-center mb-6">
                    {/* Architectural grids */}
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:20px_20px] opacity-10 pointer-events-none" />
                    
                    <Icon className="w-12 h-12 text-blue-500/60 dark:text-blue-400/60 drop-shadow-md" />
                  </div>

                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">
                    {project.category}
                  </span>
                  <h3 className="mt-2 text-xl font-bold text-gray-900 dark:text-white font-sans">
                    {project.title}
                  </h3>
                  <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed min-h-[80px]">
                    {project.desc}
                  </p>
                </div>

                <div className="mt-6 border-t border-gray-100 dark:border-gray-900 pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {project.tech.map((t) => (
                      <span
                        key={t}
                        className="rounded-md bg-gray-50 dark:bg-gray-900 px-2 py-0.5 text-xs font-medium text-gray-600 dark:text-gray-400 border border-gray-200/40 dark:border-gray-800/40"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
