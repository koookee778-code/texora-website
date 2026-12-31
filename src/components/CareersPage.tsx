import React, { useState } from 'react';
import { ArrowLeft, Check, CheckCircle2, Code, Copy, Headphones, Loader2, MessageCircle, Video } from 'lucide-react';
import { supabase } from '../supabase';

type JobRole = 'customer_service' | 'content_creator' | 'programmer';

const AGENT_WHATSAPP = '201153079541';
const AGENT_WHATSAPP_DISPLAY = '01153079541';

const JOB_OPTIONS: Array<{
  id: JobRole;
  icon: React.ReactNode;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
}> = [
  {
    id: 'customer_service',
    icon: <Headphones className="w-6 h-6" />,
    titleAr: 'خدمة عملاء',
    titleEn: 'Customer Service',
    descAr: 'الرد على عملاء واتساب ومنصات التواصل، متابعة الطلبات، ومساعدة العملاء خطوة بخطوة.',
    descEn: 'Replying to WhatsApp & social customers, following up orders, and helping clients step by step.',
  },
  {
    id: 'content_creator',
    icon: <Video className="w-6 h-6" />,
    titleAr: 'صانع محتوى',
    titleEn: 'Content Creator',
    descAr: 'صناعة محتوى على فيسبوك وتيك توك وإنستجرام، مع كود خصم خاص وعمولات على كل مشروع يجيلك من خلاله.',
    descEn: 'Creating content on Facebook, TikTok & Instagram, with your own discount code and commission on every project you bring.',
  },
  {
    id: 'programmer',
    icon: <Code className="w-6 h-6" />,
    titleAr: 'مبرمج',
    titleEn: 'Programmer',
    descAr: 'تطوير مواقع وأنظمة متكاملة، ربط قواعد بيانات، أتمتة، ورفع على استضافة ودومين.',
    descEn: 'Building websites & full systems, database integration, automation, hosting & domains.',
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

function normalizeEgyptianPhone(raw: string): string | null {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.startsWith('0020')) d = d.slice(4);
  if (d.startsWith('20') && d.length === 12) d = d.slice(2);
  if (/^01[0125]\d{8}$/.test(d)) return '20' + d;
  return null;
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
      setError(ar ? 'من فضلك اكتب اسمك الثلاثي الحقيقي بالكامل (3 أسماء على الأقل).' : 'Please enter your full triple name (at least 3 parts).');
      return;
    }
    const normalizedPhone = normalizeEgyptianPhone(phone);
    if (!normalizedPhone) {
      setError(ar ? 'من فضلك اكتب رقم واتساب مصري صحيح (11 رقم يبدأ بـ01).' : 'Please enter a valid Egyptian WhatsApp number (11 digits starting with 01).');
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
      setError(ar ? 'حصلت مشكلة أثناء التسجيل، حاول مرة تانية بعد ثواني.' : 'Something went wrong during registration, please try again in a few seconds.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    'w-full bg-white/[0.04] border border-white/[0.1] rounded-xl px-4 py-3 text-sm text-white placeholder:text-neutral-500 outline-none focus:border-emerald-400/60 focus:bg-white/[0.06] transition-colors';

  return (
    <div className="min-h-screen bg-[#050507] text-white" dir={ar ? 'rtl' : 'ltr'}>
      <header className="flex items-center justify-between px-6 sm:px-10 py-4 border-b border-white/[0.07]">
        <span className="text-lg font-['Outfit'] font-black tracking-tight">TEXORA</span>
        <button
          type="button"
          onClick={onBackToHome}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-300 hover:text-white bg-white/[0.03] border border-white/[0.08] rounded-lg px-3 py-1.5 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
          {ar ? 'العودة للرئيسية' : 'Back to home'}
        </button>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10 sm:py-14">
        {!issued ? (
          <>
            <h1 className="text-3xl sm:text-4xl font-black leading-snug">
              {ar ? 'انضم لفريق TEXORA 🚀' : 'Join the TEXORA Team 🚀'}
            </h1>
            <p className="mt-3 text-sm text-neutral-400 leading-relaxed">
              {ar
                ? 'سجّل بياناتك واختار الوظيفة، وهنديلك توكن خاص. ابعت التوكن لرقم الوكيل على واتساب، وهيبدأ معاك البوت مقابلة قصيرة ويعرّفك باسمك على طول.'
                : 'Register your details and pick a job — we will give you a private token. Send it to our agent on WhatsApp and the bot will start your interview knowing your name right away.'}
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-7">
              <div>
                <label className="block text-xs font-bold text-neutral-300 mb-2">
                  {ar ? 'الاسم الثلاثي' : 'Full triple name'}
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={ar ? 'مثال: محمد أحمد محمود علي' : 'e.g. Mohamed Ahmed Mahmoud Ali'}
                  className={inputCls}
                  autoComplete="name"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-300 mb-2">
                  {ar ? 'رقم الواتساب' : 'WhatsApp number'}
                </label>
                <input
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01xxxxxxxxx"
                  className={inputCls + ' text-left'}
                  autoComplete="tel"
                />
                <p className="mt-1.5 text-[11px] text-neutral-500">
                  {ar ? 'نفس الرقم اللي هتبعت منه التوكن للبوت على واتساب.' : 'The same number you will send the token from on WhatsApp.'}
                </p>
              </div>

              <div>
                <span className="block text-xs font-bold text-neutral-300 mb-3">
                  {ar ? 'اختار الوظيفة' : 'Choose your job'}
                </span>
                <div className="grid sm:grid-cols-3 gap-3">
                  {JOB_OPTIONS.map((opt) => {
                    const selected = job === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setJob(opt.id)}
                        className={
                          'text-right rounded-2xl border p-4 transition-all cursor-pointer ' +
                          (selected
                            ? 'border-emerald-400/70 bg-emerald-400/[0.08] shadow-[0_0_0_1px_rgba(52,211,153,0.35)]'
                            : 'border-white/[0.09] bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.05]')
                        }
                      >
                        <span className={selected ? 'text-emerald-300' : 'text-neutral-300'}>{opt.icon}</span>
                        <span className="block mt-2.5 text-sm font-black">{ar ? opt.titleAr : opt.titleEn}</span>
                        <span className="block mt-1 text-[11px] leading-relaxed text-neutral-400">
                          {ar ? opt.descAr : opt.descEn}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-red-400/40 bg-red-400/10 px-4 py-3 text-xs leading-relaxed text-red-200">
                  ⚠️ {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3.5 text-sm font-black text-neutral-950 hover:bg-emerald-300 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {ar ? 'تسجيل والحصول على التوكن' : 'Register & get my token'}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center">
            <CheckCircle2 className="w-14 h-14 mx-auto text-emerald-400" />
            <h1 className="mt-4 text-2xl sm:text-3xl font-black">
              {ar ? 'تم تسجيلك بنجاح 🎉' : 'Registered successfully 🎉'}
            </h1>
            <p className="mt-2 text-sm text-neutral-400">
              {ar
                ? `رقم طلبك: ${issued.code} — احفظ التوكن ده كويس، لأنه صالح لمرة واحدة بس.`
                : `Your application code: ${issued.code} — keep this token safe, it works only once.`}
            </p>

            <div className="mt-7 rounded-2xl border border-white/[0.1] bg-white/[0.03] p-4 text-left" dir="ltr">
              <div className="flex items-center gap-2">
                <code className="flex-1 break-all text-[13px] leading-relaxed text-emerald-200">{issued.token}</code>
                <button
                  type="button"
                  onClick={copyToken}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-bold text-neutral-200 hover:bg-white/[0.09] transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                  {ar ? 'نسخ' : 'Copy'}
                </button>
              </div>
            </div>

            <ol className="mt-7 space-y-3 text-right text-sm leading-relaxed text-neutral-300" dir={ar ? 'rtl' : 'ltr'}>
              <li className="rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3">
                <strong className="text-white">1.</strong>{' '}
                {ar ? 'انسخ التوكن اللي فوق.' : 'Copy the token above.'}
              </li>
              <li className="rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3">
                <strong className="text-white">2.</strong>{' '}
                {ar
                  ? `افتح واتساب وابعت التوكن لوحده (من غير أي كلام قبله أو بعده) لرقم الوكيل: ${AGENT_WHATSAPP_DISPLAY}`
                  : `Open WhatsApp and send the token alone (nothing before or after it) to our agent number: ${AGENT_WHATSAPP_DISPLAY}`}
              </li>
              <li className="rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3">
                <strong className="text-white">3.</strong>{' '}
                {ar
                  ? 'البوت هيعرفك باسمك وهيبدأ معاك المقابلة على طول. بالتوفيق! 🚀'
                  : 'The bot will know you by name and start your interview right away. Good luck! 🚀'}
              </li>
            </ol>

            <a
              href={`https://wa.me/${AGENT_WHATSAPP}?text=${encodeURIComponent(issued.token)}`}
              target="_blank"
              rel="noreferrer"
              className="mt-7 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 text-sm font-black text-neutral-950 hover:brightness-110 transition cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              {ar ? 'فتح واتساب وإرسال التوكن دلوقتي' : 'Open WhatsApp & send the token now'}
            </a>
          </div>
        )}
      </main>
    </div>
  );
}
