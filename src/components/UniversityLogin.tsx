import { FormEvent, useState } from 'react';
import { Globe, MailCheck, Moon, ShieldCheck, Snowflake, Sun } from 'lucide-react';
import { UNIVERSITY_BRANDING } from '../config/branding';
import { Dictionary, Lang, ThemeMode } from '../i18n/dictionary';

export interface AuthUser {
  id: string;
  email: string;
  phone?: string;
  displayName?: string;
  preferredLang?: Lang;
  preferredTheme?: ThemeMode;
}

interface UniversityLoginProps {
  dict: Dictionary;
  lang: Lang;
  theme: ThemeMode;
  onToggleLang: () => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onAuthenticated: (user: AuthUser) => void;
}

export function UniversityLogin({
  dict,
  lang,
  theme,
  onToggleLang,
  onChangeTheme,
  onAuthenticated,
}: UniversityLoginProps) {
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRequestOtp = async (e?: FormEvent) => {
    e?.preventDefault();
    setError(null);
    const trimmedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid academic email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        credentials: 'include',
        body: JSON.stringify({ email: trimmedEmail, phone: phone.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || `Failed to send verification code (${res.status})`);
      }
      setStep('otp');
      setOtpCode('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmedEmail = email.trim().toLowerCase();
    const cleanedOtp = otpCode.trim();
    if (!/^\d{6}$/.test(cleanedOtp)) {
      setError('Please enter the 6-digit verification code.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        credentials: 'include',
        body: JSON.stringify({ email: trimmedEmail, code: cleanedOtp }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok || !data.user) {
        throw new Error(data.error || `Verification failed (${res.status})`);
      }
      onAuthenticated(data.user as AuthUser);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      dir={dict.dir}
      className="min-h-screen w-full flex flex-col justify-between p-4 sm:p-6 lg:p-10"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
    >
      {/* Top Bar */}
      <header className="w-full max-w-4xl mx-auto flex items-center justify-between gap-4">
        <div className="min-w-0">
          <span className="font-display font-bold text-lg tracking-tight block">
            {UNIVERSITY_BRANDING.appName}
          </span>
          <span className="text-xs block truncate" style={{ color: 'var(--text-muted)' }}>
            {lang === 'fa' ? UNIVERSITY_BRANDING.departmentFa : UNIVERSITY_BRANDING.departmentEn}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div
            className="flex items-center p-1 rounded-xl border"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <button
              type="button"
              onClick={() => onChangeTheme('light')}
              aria-label={dict.themes.light}
              className="p-1.5 rounded-lg"
              style={{
                backgroundColor: theme === 'light' ? 'var(--accent-soft)' : 'transparent',
                color: theme === 'light' ? 'var(--accent)' : 'var(--text-muted)',
              }}
            >
              <Sun className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeTheme('dark')}
              aria-label={dict.themes.dark}
              className="p-1.5 rounded-lg"
              style={{
                backgroundColor: theme === 'dark' ? 'var(--accent-soft)' : 'transparent',
                color: theme === 'dark' ? 'var(--accent)' : 'var(--text-muted)',
              }}
            >
              <Moon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeTheme('christmas')}
              aria-label={dict.themes.christmas}
              className="p-1.5 rounded-lg"
              style={{
                backgroundColor: theme === 'christmas' ? 'var(--accent-soft)' : 'transparent',
                color: theme === 'christmas' ? 'var(--accent)' : 'var(--text-muted)',
              }}
            >
              <Snowflake className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{dict.common.langToggle}</span>
          </button>
        </div>
      </header>

      {/* Main Auth Card */}
      <main className="w-full max-w-md mx-auto my-8">
        <div
          className="p-6 sm:p-8 rounded-3xl border shadow-xl space-y-6"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="space-y-2">
            <p className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
              {lang === 'fa' ? UNIVERSITY_BRANDING.universityFa : UNIVERSITY_BRANDING.universityEn}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight">
              {step === 'email' ? dict.login.heading : dict.login.otpStepTitle}
            </h1>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {step === 'email'
                ? dict.login.subheading
                : `${dict.login.otpStepHint} ${email}`}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/35 text-red-500 text-xs leading-relaxed"
            >
              {error}
            </div>
          )}

          {step === 'email' ? (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-medium mb-1.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {dict.login.emailLabel}
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={dict.login.emailPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="login-phone"
                  className="block text-xs font-medium mb-1.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {dict.login.phoneLabel}
                </label>
                <input
                  id="login-phone"
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={dict.login.phonePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl text-sm font-medium transition-opacity disabled:opacity-60"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
              >
                {loading ? dict.login.sendingOtp : dict.login.sendOtp}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label
                  htmlFor="login-otp"
                  className="block text-xs font-medium mb-1.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {dict.login.otpCodeLabel}
                </label>
                <input
                  id="login-otp"
                  type="text"
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  required
                  dir="ltr"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  className="w-full px-4 py-3 rounded-xl border text-center font-mono text-xl tracking-[0.4em] focus:outline-none focus:ring-2"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={loading || otpCode.length !== 6}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium transition-opacity disabled:opacity-60"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
              >
                <MailCheck className="w-4 h-4" />
                <span>{loading ? dict.login.verifying : dict.login.verifyButton}</span>
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep('email');
                    setError(null);
                  }}
                  className="hover:underline"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {dict.login.changeEmail}
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void handleRequestOtp()}
                  className="hover:underline disabled:opacity-50"
                  style={{ color: 'var(--accent)' }}
                >
                  {dict.login.resendOtp}
                </button>
              </div>
            </form>
          )}

          <div
            className="flex items-center gap-2 pt-3 border-t text-[11px]"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
          >
            <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
            <span>{dict.login.privacyTag}</span>
          </div>
        </div>
      </main>

      <footer className="w-full max-w-4xl mx-auto text-center text-xs" style={{ color: 'var(--text-muted)' }}>
        {UNIVERSITY_BRANDING.departmentCode} · v{UNIVERSITY_BRANDING.version}
      </footer>
    </div>
  );
}
