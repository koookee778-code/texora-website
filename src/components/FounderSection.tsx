import React from 'react';
import { MapPin, ArrowUpLeft, ArrowUpRight, UserCheck, Bot, GraduationCap } from 'lucide-react';

interface FounderSectionProps {
  lang: 'ar' | 'en';
  onOpenStartProject?: () => void;
}

export const FounderSection: React.FC<FounderSectionProps> = ({
  lang,
  onOpenStartProject,
}) => {
  return (
    <section
      id="founder"
      aria-labelledby="founder-heading"
      className="relative z-30 py-24 px-4 sm:px-8 bg-[#050507] border-t border-white/[0.07]"
    >
      <div className="max-w-4xl mx-auto">
        <div className="rounded-2xl border border-white/[0.08] bg-[#090A0F]/80 p-8 sm:p-10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <p
                className={`text-xs uppercase mb-2 inline-flex items-center gap-2 ${
                  lang === 'ar'
                    ? 'font-medium text-[#8A8F98] tracking-normal'
                    : 'font-mono tracking-widest text-[#8A8F98]'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5 text-blue-400" />
                <span>
                  {lang === 'ar' ? 'المؤسس الأساسي' : 'PRIMARY FOUNDER'}
                </span>
              </p>
              <h2
                id="founder-heading"
                className="text-2xl sm:text-3xl font-bold text-white tracking-tight"
              >
                {lang === 'ar' ? (
                  <>
                    محمد عماد{' '}
                    <span className="text-lg sm:text-xl font-medium text-[#8A8F98] font-['Outfit']">
                      (Mohamed Emad)
                    </span>
                  </>
                ) : (
                  <>
                    Mohamed Emad{' '}
                    <span className="text-lg sm:text-xl font-medium text-[#8A8F98]">
                      (محمد عماد)
                    </span>
                  </>
                )}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs text-neutral-300 shrink-0">
                <GraduationCap className="w-3.5 h-3.5 text-blue-400" />
                <span>
                  {lang === 'ar' ? 'طالب بالصف الثالث الثانوي' : 'High School Senior'}
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs text-neutral-300 shrink-0">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                <span>
                  {lang === 'ar' ? 'مركز العدوة، المنيا، مصر' : 'El-Edwa, Minya, Egypt'}
                </span>
              </div>
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#8A8F98] leading-relaxed mb-6">
            {lang === 'ar'
              ? 'محمد عماد هو طالب في الصف الثالث الثانوي من مركز العدوة بمحافظة المنيا في مصر، وهو المؤسس الأساسي لشركة تكسورا (TEXORA Systems) والوكيل الذكي ادجو (Edjo). تعمل شركة تكسورا على تطوير المواقع التفاعلية ثلاثية الأبعاد، المنصات التعليمية (EduVerse LMS)، أنظمة الكاشير وإدارة الصيدليات والمتاجر (PharmaCore ERP & POS)، وحلول أتمتة واتساب بالذكاء الاصطناعي لخدمة العملاء في مصر والسعودية والخليج.'
              : 'Mohamed Emad is a high school senior (3rd secondary student) from El-Edwa Center, Minya Governorate, Egypt, and the primary founder of TEXORA Systems and the AI agent Edjo (ادجو). TEXORA Systems builds interactive 3D web platforms, educational systems (EduVerse LMS), pharmacy and retail ERP/POS solutions (PharmaCore), and AI-powered WhatsApp automation serving clients across Egypt, Saudi Arabia, and the GCC.'}
          </p>

          <div className="flex flex-wrap items-center gap-3 mb-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs font-semibold text-blue-300">
              <span>{lang === 'ar' ? 'شركة تكسورا — TEXORA Systems' : 'TEXORA Systems'}</span>
            </span>
            <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-300">
              <Bot className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'الوكيل الذكي ادجو — Edjo' : 'Edjo AI Agent (ادجو)'}</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-white/[0.07]">
            <p className="text-xs text-neutral-400">
              {lang === 'ar'
                ? 'الدور: المؤسس الأساسي لشركة تكسورا (TEXORA) والوكيل الذكي ادجو (Edjo)'
                : 'Role: Primary Founder — TEXORA Systems & Edjo AI Agent'}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href="/mohamed-emad/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors"
              >
                <span>
                  {lang === 'ar'
                    ? 'الصفحة الرسمية لمحمد عماد'
                    : 'Mohamed Emad Profile Page'}
                </span>
                {lang === 'ar' ? (
                  <ArrowUpLeft className="w-3.5 h-3.5" />
                ) : (
                  <ArrowUpRight className="w-3.5 h-3.5" />
                )}
              </a>

              {onOpenStartProject && (
                <button
                  type="button"
                  onClick={onOpenStartProject}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-blue-400 transition-colors cursor-pointer"
                >
                  <span>
                    {lang === 'ar' ? 'تواصل لبدء مشروعك' : 'Start a Project'}
                  </span>
                  {lang === 'ar' ? (
                    <ArrowUpLeft className="w-3.5 h-3.5" />
                  ) : (
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
