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
    <div className="bg-white border border-[#EAE0D5] rounded-2xl p-2 sm:p-2.5 shadow-soft">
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
                  ? 'bg-[#FBECE2]/80 hover:bg-[#FBECE2] text-[#783611] border border-[#F0D3BF]'
                  : isClickable
                  ? 'bg-[#FAF6F0] hover:bg-[#F4ECE1] text-[#35302D] border border-[#EAE0D5]'
                  : 'bg-[#FAF6F0]/60 text-[#A59A8F] border border-transparent cursor-not-allowed opacity-70'
              }`}
            >
              {isActive ? (
                <motion.span
                  layoutId="wizard-active-step-bg"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-[#D96B27] shadow-glow"
                />
              ) : null}

              <span
                className={`relative z-10 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 transition-colors ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : isCompleted
                    ? 'bg-[#4B8C84] text-white'
                    : 'bg-white border border-[#E5D7C6] text-[#6C6259]'
                }`}
              >
                {isCompleted ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
              </span>

              <div className="relative z-10 min-w-0 text-center sm:text-left">
                <div
                  className={`text-[10px] font-bold uppercase tracking-wider leading-none ${
                    isActive ? 'text-white/80' : 'text-[#857A70]'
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
