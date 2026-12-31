import React, { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Code,
  Copy,
  Headphones,
  Loader2,
  MessageCircle,
  Phone,
  Rocket,
  ShieldCheck,
  Sparkles,
  User,
  Video,
  Zap,
} from 'lucide-react';
import { supabase } from '../supabase';

type JobRole = 'customer_service' | 'content_creator' | 'programmer';

const AGENT_WHATSAPP = '201153079541';
const AGENT_WHATSAPP_DISPLAY = '01153079541';

const JOB_OPTIONS: Array<{
  id: JobRole;
  icon: React.ReactNode;
  titleAr: string;
  titleEn: string;
  badgeAr: string;
  badgeEn: string;
  descAr: string;
  descEn: string;
  gradient: string;
  glow: string;
  borderActive: string;
  iconBg: string;
  accentText: string;
}> = [
  {
    id: 'customer_service',
    icon: <Headphones className="w-6 h-6" />,
    titleAr: 'خدمة عملاء',
    titleEn: 'Customer Service',
    badgeAr: 'تواصل ومتابعة',
    badgeEn: 'Client Care',
    descAr: 'الرد على عملاء واتساب ومنصات التواصل، متابعة الطلبات، ومساعدة العملاء خطوة بخطوة.',
    descEn: 'Replying to WhatsApp & social customers, following up orders, and helping clients step by step.',
    gradient: 'from-cyan-500/25 via-sky-500/15 to-blue-600/25',
    glow: 'shadow-[0_18px_50px_-10px_rgba(6,182,212,0.55)]',
    borderActive: 'border-cyan-400',
    iconBg: 'from-cyan-400 to-blue-500 text-slate-950',
    accentText: 'text-cyan-300',
  },
  {
    id: 'content_creator',
    icon: <Video className="w-6 h-6" />,
    titleAr: 'صانع محتوى',
    titleEn: 'Content Creator',
    badgeAr: 'عمولة 300–1000 ج.م',
    badgeEn: '300–1000 EGP/Deal',
    descAr: 'صناعة محتوى على فيسبوك وتيك توك وإنستجرام، مع كود خصم خاص وعمولات على كل مشروع يجيلك من خلاله.',
    descEn: 'Creating content on Facebook, TikTok & Instagram, with your own discount code and commission on every project you bring.',
    gradient: 'from-fuchsia-500/25 via-pink-500/15 to-amber-500/25',
    glow: 'shadow-[0_18px_50px_-10px_rgba(236,72,153,0.55)]',
    borderActive: 'border-pink-400',
    iconBg: 'from-fuchsia-500 via-pink-500 to-amber-400 text-white',
    accentText: 'text-pink-300',
  },
  {
    id: 'programmer',
    icon: <Code className="w-6 h-6" />,
    titleAr: 'مبرمج',
    titleEn: 'Programmer',
    badgeAr: 'تطوير وأتمتة',
    badgeEn: 'Dev & AI',
    descAr: 'تطوير مواقع وأنظمة متكاملة، ربط قواعد بيانات، أتمتة، ورفع على استضافة ودومين.',
    descEn: 'Building websites & full systems, database integration, automation, hosting & domains.',
    gradient: 'from-emerald-500/25 via-teal-500/15 to-lime-500/20',
    glow: 'shadow-[0_18px_50px_-10px_rgba(16,185,129,0.55)]',
    borderActive: 'border-emerald-400',
    iconBg: 'from-emerald-400 to-teal-400 text-slate-950',
    accentText: 'text-emerald-300',
  },
];

function randomHexToken(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return 'tx_emp_live_' + Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function randomApplicationCode(): string {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return `EMP-${100000 + (buf[0] % 900000)}`;
}

function normalizeInternationalPhone(raw: string): string | null {
  const trimmed = String(raw || '').trim();
  const hasPlus = trimmed.startsWith('+');
  let d = trimmed.replace(/\D/g, '');
  if (!d) return null;

  // Egypt local format: starts directly with 01 (11 digits)
  if (/^01[0125]\d{8}$/.test(d)) return '20' + d.slice(1);
  // Also tolerate 0020 or +20/20 Egyptian numbers
  if (d.startsWith('0020')) d = '20' + d.slice(4);
  if (/^2001[0125]\d{8}$/.test(d)) return '20' + d.slice(3);
  if (/^201[0125]\d{8}$/.test(d)) return d;

  // International format: starts with 00 or + or country code (total 8 to 15 digits)
  if (d.startsWith('00')) d = d.slice(2);
  if ((hasPlus || trimmed.startsWith('00') || !d.startsWith('0')) && d.length >= 8 && d.length <= 15) {
    return d;
  }

  return null;
}

/**
 * Interactive 3D tilt card with mouse-tracking specular glow
 */
function TiltCard({
  children,
  className = '',
  glowColor = 'rgba(16,185,129,0.22)',
  maxTilt = 10,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
  maxTilt?: number;
  onClick?: () => void;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * maxTilt * 2,
      ry: (px - 0.5) * maxTilt * 2,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const reset = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  return (
    <div style={{ perspective: '1000px' }} className="w-full h-full">
      <div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={reset}
        onClick={onClick}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(${tilt.active ? 10 : 0}px)`,
          transformStyle: 'preserve-3d',
          transition: tilt.active ? 'transform 120ms ease-out' : 'transform 450ms cubic-bezier(0.22,1,0.36,1)',
        }}
        className={`relative overflow-hidden h-full ${className}`}
      >
        {/* Specular cursor spotlight */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, ${glowColor}, transparent 70%)`,
          }}
        />
        <div className="relative z-10 h-full" style={{ transform: 'translateZ(20px)' }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export function CareersPage({
  lang,
  onBackToHome,
}: {
  lang: 'ar' | 'en';
  onBackToHome: () => void;
}) {
  const ar = lang === 'ar';
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [job, setJob] = useState<JobRole | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [issued, setIssued] = useState<{ token: string; code: string } | null>(null);
  const [cursor, setCursor] = useState({ x: 50, y: 20 });

  const nameValid = useMemo(
    () => fullName.trim().replace(/\s+/g, ' ').split(' ').filter((p) => p.length >= 2).length >= 3,
    [fullName]
  );
  const phoneValid = useMemo(() => Boolean(normalizeInternationalPhone(phone)), [phone]);
  const jobValid = Boolean(job);
  const progressPct = (nameValid ? 34 : 0) + (phoneValid ? 33 : 0) + (jobValid ? 33 : 0);

  const selectedJobObj = useMemo(() => JOB_OPTIONS.find((j) => j.id === job) || null, [job]);

  const copyToken = async () => {
    if (!issued) return;
    try {
      await navigator.clipboard.writeText(issued.token);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const nameParts = fullName.trim().replace(/\s+/g, ' ').split(' ').filter((p) => p.length >= 2);
    if (nameParts.length < 3) {
      setError(
        ar
          ? 'من فضلك اكتب اسمك الثلاثي الحقيقي بالكامل (3 أسماء على الأقل).'
          : 'Please enter your full triple name (at least 3 parts).'
      );
      return;
    }
    const normalizedPhone = normalizeInternationalPhone(phone);
    if (!normalizedPhone) {
      setError(
        ar
          ? 'من فضلك اكتب رقم واتساب صحيح: مصر يبدأ بـ 01 (11 رقم)، وأي دولة تانية يبدأ برمز الدولة (مثال: 9665xxxxxxxx أو +9715xxxxxxxx).'
          : 'Please enter a valid WhatsApp number: Egypt starts with 01 (11 digits), other countries start with the country code (e.g. +9665xxxxxxxx).'
      );
      return;
    }
    if (!job) {
      setError(ar ? 'من فضلك اختر الوظيفة اللي حابب تقدم عليها.' : 'Please choose the job you are applying for.');
      return;
    }

    setSubmitting(true);
    try {
      const token = randomHexToken();
      const code = randomApplicationCode();
      const jobLabel = JOB_OPTIONS.find((j) => j.id === job);
      const row = {
        id: `app_${Date.now()}_${code}`,
        application_code: code,
        phone: normalizedPhone,
        token_used: token,
        status: 'registered',
        current_step: 'registered',
        full_name: nameParts.slice(0, 4).join(' '),
        top_specialty: jobLabel ? (ar ? jobLabel.titleAr : jobLabel.titleEn) : job,
        interview_answers: {
          job_role: job,
          job_label: jobLabel ? (ar ? jobLabel.titleAr : jobLabel.titleEn) : job,
          source: 'website',
          registered_at: new Date().toISOString(),
        },
      };
      const { error: insertError } = await supabase.from('employee_applications').insert(row).select().single();
      if (insertError) throw insertError;
      setIssued({ token, code });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      console.error('Careers registration failed:', err);
      setError(
        ar
          ? 'حصلت مشكلة أثناء التسجيل، حاول مرة تانية بعد ثواني.'
          : 'Something went wrong during registration, please try again in a few seconds.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handlePageMouse = (e: React.MouseEvent<HTMLDivElement>) => {
    const x = (e.clientX / window.innerWidth) * 100;
    const y = (e.clientY / window.innerHeight) * 100;
    setCursor({ x, y });
  };

  const floatingParticles = [
    { top: '12%', left: '8%', size: 'w-16 h-16', color: 'border-cyan-400/35 bg-cyan-400/10', dur: 7 },
    { top: '26%', right: '6%', size: 'w-20 h-20', color: 'border-pink-400/35 bg-pink-500/10', dur: 9 },
    { top: '62%', left: '5%', size: 'w-14 h-14', color: 'border-emerald-400/35 bg-emerald-400/10', dur: 8 },
    { top: '78%', right: '10%', size: 'w-12 h-12', color: 'border-amber-400/35 bg-amber-400/10', dur: 6.5 },
  ];

  return (
    <div
      onMouseMove={handlePageMouse}
      className="min-h-screen bg-[#05060b] text-white relative overflow-hidden"
      dir={ar ? 'rtl' : 'ltr'}
    >
      {/* Interactive colorful ambient mesh & cursor glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute w-[620px] h-[620px] rounded-full blur-[130px] opacity-25 transition-all duration-700"
          style={{
            left: `calc(${cursor.x}% - 310px)`,
            top: `calc(${cursor.y}% - 310px)`,
            background:
              selectedJobObj?.id === 'content_creator'
                ? 'radial-gradient(circle, #ec4899, #f59e0b, transparent 70%)'
                : selectedJobObj?.id === 'customer_service'
                ? 'radial-gradient(circle, #06b6d4, #3b82f6, transparent 70%)'
                : 'radial-gradient(circle, #10b981, #06b6d4, transparent 70%)',
          }}
        />
        <motion.div
          animate={{ x: [0, 35, 0], y: [0, -25, 0], scale: [1, 1.12, 1] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-32 -right-24 w-[440px] h-[440px] rounded-full bg-fuchsia-600/20 blur-[110px]"
        />
        <motion.div
          animate={{ x: [0, -30, 0], y: [0, 35, 0], scale: [1, 1.15, 1] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-1/3 -left-32 w-[460px] h-[460px] rounded-full bg-cyan-500/20 blur-[115px]"
        />
        <motion.div
          animate={{ x: [0, 25, 0], y: [0, -30, 0], scale: [1, 1.1, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -bottom-32 right-1/4 w-[420px] h-[420px] rounded-full bg-emerald-500/20 blur-[110px]"
        />

        {/* Subtle neon perspective grid */}
        <div
          className="absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
            backgroundSize: '46px 46px',
            maskImage: 'radial-gradient(ellipse 80% 70% at 50% 35%, black 35%, transparent 100%)',
          }}
        />

        {/* Floating 3D geometric cubes */}
        {floatingParticles.map((p, idx) => (
          <motion.div
            key={idx}
            animate={{
              y: [0, -22, 0],
              rotateX: [0, 360],
              rotateY: [0, 180, 360],
            }}
            transition={{ duration: p.dur, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              top: p.top,
              left: (p as any).left,
              right: (p as any).right,
              transformStyle: 'preserve-3d',
            }}
            className={`hidden md:block absolute ${p.size} ${p.color} border rounded-2xl backdrop-blur-md`}
          />
        ))}
      </div>

      {/* Header */}
      <header className="relative z-20 flex items-center justify-between px-5 sm:px-10 py-4 border-b border-white/[0.08] bg-[#05060b]/60 backdrop-blur-xl">
        <div className="flex items-center gap-2.5">
          <motion.div
            whileHover={{ rotate: 180, scale: 1.08 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16 }}
            className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 via-cyan-400 to-fuchsia-500 p-[1.5px]"
          >
            <div className="w-full h-full rounded-[10px] bg-[#05060b] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-emerald-300" />
            </div>
          </motion.div>
          <span className="text-lg font-['Outfit'] font-black tracking-tight bg-gradient-to-l from-white via-cyan-200 to-emerald-300 bg-clip-text text-transparent">
            TEXORA
          </span>
        </div>

        <motion.button
          whileHover={{ scale: 1.05, y: -1 }}
          whileTap={{ scale: 0.96 }}
          type="button"
          onClick={onBackToHome}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.14] rounded-xl px-3.5 py-2 transition-colors cursor-pointer backdrop-blur-md"
        >
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
          {ar ? 'العودة للرئيسية' : 'Back to home'}
        </motion.button>
      </header>

      <main className="relative z-10 max-w-4xl mx-auto px-5 sm:px-6 py-9 sm:py-12">
        <AnimatePresence mode="wait">
          {!issued ? (
            <motion.div
              key="form-view"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Hero */}
              <div className="text-center max-w-2xl mx-auto">
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-l from-emerald-500/20 via-cyan-500/20 to-fuchsia-500/20 border border-white/15 text-xs font-bold text-cyan-200 shadow-lg"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-300" />
                  <span>{ar ? 'التوظيف مفتوح الآن في تكسورا' : 'Now Hiring at TEXORA'}</span>
                </motion.div>

                <h1 className="mt-4 text-3xl sm:text-5xl font-black leading-tight tracking-tight">
                  <span className="bg-gradient-to-l from-emerald-300 via-cyan-200 to-fuchsia-300 bg-clip-text text-transparent">
                    {ar ? 'انضم لفريق TEXORA' : 'Join the TEXORA Team'}
                  </span>{' '}
                  <motion.span
                    animate={{ y: [0, -6, 0], rotate: [0, 8, -4, 0] }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                    className="inline-block"
                  >
                    🚀
                  </motion.span>
                </h1>

                <p className="mt-3 text-sm sm:text-base text-slate-300/90 leading-relaxed">
                  {ar
                    ? 'سجّل بياناتك واختار مجالك، وهتاخد توكن خاص فوراً. ابعته لوكيلنا على واتساب وتبدأ مقابلتك التفاعلية باسمك على طول.'
                    : 'Register your details, pick your role, and receive an instant private token to start your WhatsApp interview.'}
                </p>
              </div>

              {/* Interactive Live 3-Step Progress Bar */}
              <div className="mt-8 max-w-xl mx-auto">
                <div className="flex items-center justify-between text-[11px] font-bold mb-2">
                  <span className={`inline-flex items-center gap-1 ${nameValid ? 'text-emerald-300' : 'text-slate-400'}`}>
                    {nameValid ? <Check className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                    {ar ? 'الاسم الثلاثي' : 'Full Name'}
                  </span>
                  <span className={`inline-flex items-center gap-1 ${phoneValid ? 'text-cyan-300' : 'text-slate-400'}`}>
                    {phoneValid ? <Check className="w-3.5 h-3.5" /> : <Phone className="w-3.5 h-3.5" />}
                    {ar ? 'رقم الواتساب' : 'WhatsApp'}
                  </span>
                  <span className={`inline-flex items-center gap-1 ${jobValid ? 'text-pink-300' : 'text-slate-400'}`}>
                    {jobValid ? <Check className="w-3.5 h-3.5" /> : <Rocket className="w-3.5 h-3.5" />}
                    {ar ? 'الوظيفة' : 'Role'}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white/[0.08] overflow-hidden border border-white/10 p-[1px]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(progressPct, 6)}%` }}
                    transition={{ type: 'spring', stiffness: 180, damping: 22 }}
                    className="h-full rounded-full bg-gradient-to-l from-emerald-400 via-cyan-400 to-fuchsia-500 shadow-[0_0_20px_rgba(34,211,238,0.6)]"
                  />
                </div>
              </div>

              {/* 3D Interactive Form Container */}
              <form onSubmit={handleSubmit} className="mt-7 space-y-6">
                <TiltCard
                  maxTilt={3}
                  glowColor="rgba(56,189,248,0.16)"
                  className="rounded-3xl border border-white/[0.12] bg-white/[0.035] backdrop-blur-2xl p-5 sm:p-7 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.8)]"
                >
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="flex items-center justify-between text-xs font-bold text-slate-200 mb-2">
                        <span className="inline-flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-emerald-300" />
                          {ar ? 'الاسم الثلاثي' : 'Full triple name'}
                        </span>
                        {nameValid && <span className="text-[10px] text-emerald-300">✓ {ar ? 'ممتاز' : 'Ready'}</span>}
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={ar ? 'مثال: محمد أحمد محمود علي' : 'e.g. Mohamed Ahmed Mahmoud Ali'}
                        className={`w-full bg-[#090d16]/80 border rounded-2xl px-4 py-3.5 text-sm text-white placeholder:text-slate-500 outline-none transition-all duration-200 ${
                          nameValid
                            ? 'border-emerald-400/70 shadow-[0_0_20px_-5px_rgba(16,185,129,0.5)]'
                            : 'border-white/[0.12] focus:border-cyan-400 focus:shadow-[0_0_22px_-5px_rgba(34,211,238,0.55)]'
                        }`}
                        autoComplete="name"
                      />
                    </div>

                    <div>
                      <label className="flex items-center justify-between text-xs font-bold text-slate-200 mb-2">
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-cyan-300" />
                          {ar ? 'رقم الواتساب' : 'WhatsApp number'}
                        </span>
                        {phoneValid && <span className="text-[10px] text-cyan-300">✓ {ar ? 'صحيح' : 'Valid'}</span>}
                      </label>
                      <input
                        type="tel"
                        inputMode="tel"
                        dir="ltr"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={ar ? '01xxxxxxxxx أو +9665xxxxxxxx' : '01xxxxxxxxx or +9665xxxxxxxx'}
                        className={`w-full bg-[#090d16]/80 border rounded-2xl px-4 py-3.5 text-sm text-white placeholder:text-slate-500 outline-none transition-all duration-200 text-left font-mono ${
                          phoneValid
                            ? 'border-cyan-400/70 shadow-[0_0_20px_-5px_rgba(6,182,212,0.5)]'
                            : 'border-white/[0.12] focus:border-cyan-400 focus:shadow-[0_0_22px_-5px_rgba(34,211,238,0.55)]'
                        }`}
                        autoComplete="tel"
                      />
                      <p className="mt-1.5 text-[11px] text-slate-400">
                        {ar
                          ? 'مصر: ابدأ بـ 01 على طول • أي دولة تانية: ابدأ برمز الدولة (مثال: +966 أو +971).'
                          : 'Egypt: start directly with 01 • Other countries: start with country code (e.g. +966, +971).'}
                      </p>
                    </div>
                  </div>
                </TiltCard>

                {/* 3D Role Cards */}
                <div>
                  <span className="flex items-center gap-2 text-sm font-black text-white mb-3.5 px-1">
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    {ar ? 'اختار الوظيفة المناسبة ليك' : 'Choose your role'}
                  </span>
                  <div className="grid sm:grid-cols-3 gap-4">
                    {JOB_OPTIONS.map((opt, idx) => {
                      const selected = job === opt.id;
                      return (
                        <motion.div
                          key={opt.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.08 * idx, duration: 0.4 }}
                          whileTap={{ scale: 0.97 }}
                        >
                          <TiltCard
                            maxTilt={12}
                            glowColor={
                              opt.id === 'content_creator'
                                ? 'rgba(236,72,153,0.35)'
                                : opt.id === 'customer_service'
                                ? 'rgba(6,182,212,0.35)'
                                : 'rgba(16,185,129,0.35)'
                            }
                            onClick={() => setJob(opt.id)}
                            className={`cursor-pointer rounded-3xl border-2 p-5 transition-all duration-300 backdrop-blur-xl text-right ${
                              selected
                                ? `bg-gradient-to-br ${opt.gradient} ${opt.borderActive} ${opt.glow}`
                                : 'bg-white/[0.035] border-white/[0.1] hover:border-white/30 hover:bg-white/[0.06]'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <motion.span
                                animate={selected ? { rotate: [0, -8, 8, 0], scale: [1, 1.12, 1] } : {}}
                                transition={{ duration: 0.45 }}
                                className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${opt.iconBg} flex items-center justify-center shadow-lg`}
                              >
                                {opt.icon}
                              </motion.span>
                              <span
                                className={`text-[10px] font-black px-2.5 py-1 rounded-full border ${
                                  selected
                                    ? 'bg-white/15 border-white/30 text-white'
                                    : `bg-white/[0.04] border-white/10 ${opt.accentText}`
                                }`}
                              >
                                {ar ? opt.badgeAr : opt.badgeEn}
                              </span>
                            </div>

                            <span className="block mt-4 text-base font-black text-white">
                              {ar ? opt.titleAr : opt.titleEn}
                            </span>
                            <span className="block mt-1.5 text-xs leading-relaxed text-slate-300">
                              {ar ? opt.descAr : opt.descEn}
                            </span>

                            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-bold">
                              <span className={selected ? 'text-white' : 'text-slate-400'}>
                                {selected ? (ar ? 'تم الاختيار ✓' : 'Selected ✓') : ar ? 'اضغط للاختيار' : 'Click to select'}
                              </span>
                              <span
                                className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                                  selected
                                    ? 'bg-white text-slate-950 border-white'
                                    : 'border-white/25 text-transparent'
                                }`}
                              >
                                <Check className="w-3 h-3 stroke-[3]" />
                              </span>
                            </div>
                          </TiltCard>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="rounded-2xl border border-red-400/45 bg-red-500/15 px-4 py-3 text-xs font-semibold leading-relaxed text-red-200 backdrop-blur-md"
                  >
                    ⚠️ {error}
                  </motion.div>
                )}

                <motion.button
                  type="submit"
                  disabled={submitting}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full relative overflow-hidden inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-l from-emerald-400 via-cyan-400 to-fuchsia-500 px-6 py-4 text-sm sm:text-base font-black text-slate-950 disabled:opacity-60 transition-all cursor-pointer shadow-[0_14px_45px_-8px_rgba(34,211,238,0.65)]"
                >
                  {submitting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Rocket className="w-5 h-5" />
                  )}
                  <span>{ar ? 'تسجيل والحصول على التوكن فوراً' : 'Register & get my token now'}</span>
                </motion.button>

                <p className="text-center text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>
                    {ar ? 'بياناتك محفوظة بأمان والتوكن مخصص لمرة واحدة فقط' : 'Your data is secure and your token is single-use'}
                  </span>
                </p>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="success-view"
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              className="text-center max-w-2xl mx-auto"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1, rotate: [0, -10, 10, 0] }}
                transition={{ type: 'spring', stiffness: 240, damping: 14 }}
                className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-emerald-400 to-cyan-400 flex items-center justify-center shadow-[0_0_55px_rgba(16,185,129,0.65)]"
              >
                <CheckCircle2 className="w-11 h-11 text-slate-950" />
              </motion.div>

              <h1 className="mt-5 text-3xl sm:text-4xl font-black bg-gradient-to-l from-emerald-300 via-cyan-200 to-amber-200 bg-clip-text text-transparent">
                {ar ? 'تم تسجيلك بنجاح 🎉' : 'Registered successfully 🎉'}
              </h1>
              <p className="mt-2 text-sm text-slate-300">
                {ar
                  ? `رقم طلبك: ${issued.code} — احفظ التوكن ده كويس، لأنه صالح لمرة واحدة بس.`
                  : `Your application code: ${issued.code} — keep this token safe, it works only once.`}
              </p>

              {/* Holographic 3D Token Card */}
              <div className="mt-7">
                <TiltCard
                  maxTilt={8}
                  glowColor="rgba(52,211,153,0.4)"
                  className="rounded-3xl border-2 border-emerald-400/50 bg-gradient-to-br from-emerald-500/15 via-[#0b1220] to-cyan-500/15 p-5 shadow-[0_20px_60px_-15px_rgba(16,185,129,0.5)] text-left"
                >
                  <div dir="ltr" className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <code className="flex-1 break-all text-sm font-mono font-bold leading-relaxed text-emerald-200">
                      {issued.token}
                    </code>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.94 }}
                      type="button"
                      onClick={copyToken}
                      className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 px-4 py-2.5 text-xs font-black text-slate-950 transition-colors cursor-pointer"
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      {copied ? (ar ? 'تم النسخ!' : 'Copied!') : ar ? 'نسخ التوكن' : 'Copy Token'}
                    </motion.button>
                  </div>
                </TiltCard>
              </div>

              <ol className="mt-7 space-y-3 text-right text-sm leading-relaxed text-slate-200" dir={ar ? 'rtl' : 'ltr'}>
                {[
                  {
                    num: '1',
                    color: 'from-emerald-400 to-teal-400',
                    text: ar ? 'انسخ التوكن اللي فوق.' : 'Copy the token above.',
                  },
                  {
                    num: '2',
                    color: 'from-cyan-400 to-blue-500',
                    text: ar
                      ? `افتح واتساب وابعت التوكن لوحده (من غير أي كلام قبله أو بعده) لرقم الوكيل: ${AGENT_WHATSAPP_DISPLAY}`
                      : `Open WhatsApp and send the token alone to our agent number: ${AGENT_WHATSAPP_DISPLAY}`,
                  },
                  {
                    num: '3',
                    color: 'from-fuchsia-500 to-amber-400',
                    text: ar
                      ? 'البوت هيعرفك باسمك وهيبدأ معاك المقابلة على طول. بالتوفيق! 🚀'
                      : 'The bot will know you by name and start your interview right away. Good luck! 🚀',
                  },
                ].map((step) => (
                  <motion.li
                    key={step.num}
                    whileHover={{ x: ar ? -6 : 6, scale: 1.01 }}
                    className="rounded-2xl border border-white/[0.1] bg-white/[0.04] backdrop-blur-md px-4 py-3.5 flex items-center gap-3.5"
                  >
                    <span
                      className={`w-8 h-8 rounded-xl bg-gradient-to-br ${step.color} text-slate-950 font-black flex items-center justify-center shrink-0 shadow-lg`}
                    >
                      {step.num}
                    </span>
                    <span>{step.text}</span>
                  </motion.li>
                ))}
              </ol>

              <motion.a
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                href={`https://wa.me/${AGENT_WHATSAPP}?text=${encodeURIComponent(issued.token)}`}
                target="_blank"
                rel="noreferrer"
                className="mt-7 w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-[#25D366] to-emerald-400 px-6 py-4 text-sm sm:text-base font-black text-slate-950 shadow-[0_14px_45px_-8px_rgba(37,211,102,0.65)] transition cursor-pointer"
              >
                <MessageCircle className="w-5 h-5" />
                {ar ? 'فتح واتساب وإرسال التوكن دلوقتي' : 'Open WhatsApp & send the token now'}
              </motion.a>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
