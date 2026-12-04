import React from 'react';
import { motion } from 'framer-motion';
import { LayoutGrid, GraduationCap, BookOpenCheck, SlidersHorizontal, Sparkles, Check } from 'lucide-react';

const STEPS = [
  { id: 1, label: 'Menu Media', icon: LayoutGrid },
  { id: 2, label: 'Jenjang', icon: GraduationCap },
  { id: 3, label: 'Materi', icon: BookOpenCheck },
  { id: 4, label: 'Pengaturan', icon: SlidersHorizontal },
  { id: 5, label: 'Hasil & AI', icon: Sparkles },
];

export default function StepProgress({ currentStep, maxVisitedStep = 1, onSelectStep }) {
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-2xl p-2 sm:p-2.5 shadow-soft">
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
        {STEPS.map((step) => {
          const Icon = step.icon;
          const isActive = step.id === currentStep;
          const isCompleted = step.id < currentStep;
          const isClickable = step.id <= Math.max(currentStep, maxVisitedStep);

          return (
            <button
              key={step.id}
              type="button"
              disabled={!isClickable}
              onClick={() => isClickable && onSelectStep?.(step.id)}
              className={`relative group flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 sm:gap-2.5 rounded-xl px-2 py-2 sm:px-3 sm:py-2.5 text-left transition-all ${
                isActive
                  ? 'text-white shadow-sm'
                  : isCompleted
                  ? 'bg-[#EFF6FF]/80 hover:bg-[#EFF6FF] text-[#1E3A8A] border border-[#BFDBFE]'
                  : isClickable
                  ? 'bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#1E293B] border border-[#E2E8F0]'
                  : 'bg-[#F8FAFC]/60 text-[#94A3B8] border border-transparent cursor-not-allowed opacity-70'
              }`}
            >
              {isActive ? (
                <motion.span
                  layoutId="wizard-active-step-bg"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-[#2563EB] shadow-glow"
                />
              ) : null}

              <span
                className={`relative z-10 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 transition-colors ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : isCompleted
                    ? 'bg-[#0284C7] text-white'
                    : 'bg-white border border-[#CBD5E1] text-[#475569]'
                }`}
              >
                {isCompleted ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
              </span>

              <div className="relative z-10 min-w-0 text-center sm:text-left">
                <div
                  className={`text-[10px] font-bold uppercase tracking-wider leading-none ${
                    isActive ? 'text-white/80' : 'text-[#64748B]'
                  } hidden sm:block`}
                >
                  Langkah {step.id}
                </div>
                <div className="text-[11px] sm:text-xs font-extrabold truncate leading-tight sm:mt-0.5">
                  {step.label}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
