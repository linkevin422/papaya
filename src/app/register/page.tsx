'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  CircleDollarSign,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { useLanguage } from '@/context/LanguageProvider'

const MIN_LEN = 3
const MAX_LEN = 20
const HANDLE_REGEX = /^[a-z0-9_-]+$/
const BANNED: string[] = ['admin', 'root', 'support', 'moderator', 'hitler', 'nazi', 'kkk', 'isis', 'nigger']

export default function RegisterPage() {
  const router = useRouter()
  const { t } = useLanguage()

  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [handle, setHandle] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [masterCurrency, setMasterCurrency] = useState('TWD')
  const [agreed, setAgreed] = useState(false)

  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [emailSent, setEmailSent] = useState(false)

  type HandleStatus = 'idle' | 'checking' | 'available' | 'taken'
  const [handleStatus, setHandleStatus] = useState<HandleStatus>('idle')

  const lastRequested = useRef<string>('')
  const lastValidated = useRef<string>('')

  const handleError: string | null = (() => {
    if (!handle) return null
    if (handle.length < MIN_LEN) return t('handle_too_short')
    if (handle.length > MAX_LEN) return t('handle_too_long')
    if (!HANDLE_REGEX.test(handle)) return t('handle_invalid')
    if (BANNED.includes(handle)) return t('handle_banned')
    return null
  })()

  useEffect(() => {
    if (!handle || handleError) {
      setHandleStatus('idle')
      return
    }
    if (lastValidated.current === handle && (handleStatus === 'available' || handleStatus === 'taken')) return

    setHandleStatus('checking')
    const current = handle
    lastRequested.current = current

    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/check-handle?handle=' + current)
        const { taken } = await res.json()
        if (lastRequested.current !== current) return
        setHandleStatus(taken ? 'taken' : 'available')
        lastValidated.current = current
      } catch (err) {
        console.error(err)
        setHandleStatus('idle')
      }
    }, 450)

    return () => clearTimeout(timer)
  }, [handle, handleError, handleStatus, t])

  const passwordsMatch = confirmPassword === '' || password === confirmPassword

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!passwordsMatch) return setError(t('passwords_do_not_match'))
    if (handleError) return setError(handleError)
    if (handleStatus !== 'available') return setError(t('handle_not_available'))
    if (!agreed) return setError(t('must_agree_terms') || 'Please agree to the Terms and Privacy Policy.')

    setLoading(true)
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name, handle, master_currency: masterCurrency }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to register')

      setEmailSent(true)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (emailSent) {
    const emailDomain = email.split('@')[1] || 'gmail.com'
    return (
      <main className="min-h-[calc(100dvh-4.5rem)] overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.12),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(56,189,248,0.12),transparent_26%),linear-gradient(180deg,rgba(255,255,255,0.03),transparent_35%)]">
        <div className="mx-auto flex min-h-[calc(100dvh-4.5rem)] w-full max-w-3xl items-center justify-center px-4 py-8 md:px-6">
          <div className="w-full rounded-[2rem] border border-white/10 bg-zinc-950/85 p-8 text-center shadow-[0_30px_80px_rgba(0,0,0,0.32)] backdrop-blur-xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-300">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-3xl font-semibold tracking-tight text-white">
              {t('email_sent') || 'Email sent!'}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-white/52">
              {t('check_your_inbox') || 'Check your inbox to confirm your email.'}
            </p>
            <a
              href={`https://${emailDomain}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-neutral-200"
            >
              {t('go_to_email') || `Go to ${emailDomain}`}
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </main>
    )
  }

  const isSubmitDisabled =
    loading ||
    !!handleError ||
    handleStatus !== 'available' ||
    !passwordsMatch ||
    !email ||
    !name ||
    !handle ||
    !password ||
    !confirmPassword ||
    !agreed

  return (
    <main className="min-h-[calc(100dvh-4.5rem)] overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.12),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(56,189,248,0.12),transparent_26%),linear-gradient(180deg,rgba(255,255,255,0.03),transparent_35%)]">
      <div className="mx-auto grid min-h-[calc(100dvh-4.5rem)] w-full max-w-7xl items-center gap-8 px-4 py-8 md:px-6 lg:grid-cols-[minmax(0,1fr)_500px] lg:py-12">
        <section className="hidden lg:block">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-white/55">
              <Sparkles className="h-3.5 w-3.5" />
              {t('auth_register_badge')}
            </div>
            <h1 className="mt-5 text-5xl font-semibold tracking-tight text-white">
              {t('auth_register_title')}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/58">
              {t('auth_register_copy')}
            </p>

            <div className="mt-8 grid gap-4">
              <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-5">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-emerald-300" />
                  <h2 className="text-xl font-semibold text-white">
                    {t('auth_register_feature_1_title')}
                  </h2>
                </div>
                <p className="mt-2 text-sm leading-6 text-white/48">
                  {t('auth_register_feature_1_copy')}
                </p>
              </div>
              <div className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-5">
                <div className="flex items-center gap-3">
                  <CircleDollarSign className="h-5 w-5 text-amber-300" />
                  <h2 className="text-xl font-semibold text-white">
                    {t('auth_register_feature_2_title')}
                  </h2>
                </div>
                <p className="mt-2 text-sm leading-6 text-white/48">
                  {t('auth_register_feature_2_copy')}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] border border-white/10 bg-zinc-950/85 p-6 shadow-[0_30px_80px_rgba(0,0,0,0.32)] backdrop-blur-xl md:p-8">
          <div className="mb-8">
            <p className="text-[11px] uppercase tracking-[0.28em] text-white/35">
              {t('signup')}
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
              {t('auth_register_form_title')}
            </h1>
            <p className="mt-2 text-sm leading-6 text-white/48">
              {t('auth_register_form_copy')}
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm text-white/68">{t('email')}</label>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 transition focus-within:border-white/20">
                <Mail className="h-4 w-4 text-white/35" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  suppressHydrationWarning
                  required
                  className="w-full bg-transparent text-white outline-none placeholder:text-white/25"
                />
              </div>
            </div>

            <div>
              <label htmlFor="name" className="mb-2 block text-sm text-white/68">{t('name') || 'Name'}</label>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 transition focus-within:border-white/20">
                <UserRound className="h-4 w-4 text-white/35" />
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  suppressHydrationWarning
                  required
                  className="w-full bg-transparent text-white outline-none placeholder:text-white/25"
                />
              </div>
            </div>

            <div>
              <label htmlFor="handle" className="mb-2 block text-sm text-white/68">{t('handle')}</label>
              <div
                className={`flex items-center gap-3 rounded-2xl border px-4 py-3 transition focus-within:border-white/20 ${
                  handleError
                    ? 'border-red-500/40 bg-red-500/[0.03]'
                    : handleStatus === 'taken'
                    ? 'border-red-500/40 bg-red-500/[0.03]'
                    : handleStatus === 'available'
                    ? 'border-emerald-500/35 bg-emerald-500/[0.03]'
                    : 'border-white/10 bg-white/[0.03]'
                }`}
              >
                <BadgeCheck className="h-4 w-4 text-white/35" />
                <input
                  id="handle"
                  type="text"
                  value={handle}
                  onChange={(e) => {
                    const v = e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '')
                    setHandle(v)
                  }}
                  suppressHydrationWarning
                  className="w-full bg-transparent text-white outline-none placeholder:text-white/25"
                  required
                />
              </div>
              <div className="mt-2 min-h-5 text-sm">
                {handleError && <p className="text-red-400">{handleError}</p>}
                {!handleError && handleStatus === 'checking' && <p className="text-white/45">{t('checking_handle')}</p>}
                {!handleError && handleStatus === 'available' && <p className="text-emerald-400">{t('handle_available')}</p>}
                {!handleError && handleStatus === 'taken' && <p className="text-red-400">{t('handle_taken')}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="master_currency" className="mb-2 block text-sm text-white/68">{t('master_currency') || 'Preferred Currency'}</label>
              <select
                id="master_currency"
                value={masterCurrency}
                onChange={(e) => setMasterCurrency(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-white outline-none transition focus:border-white/20"
                required
              >
                <option value="TWD">TWD (New Taiwan Dollar)</option>
                <option value="USD">USD (US Dollar)</option>
                <option value="EUR">EUR (Euro)</option>
                <option value="JPY">JPY (Japanese Yen)</option>
                <option value="CAD">CAD (Canadian Dollar)</option>
                <option value="GBP">GBP (British Pound)</option>
              </select>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="password" className="mb-2 block text-sm text-white/68">{t('password')}</label>
                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 transition focus-within:border-white/20">
                  <Lock className="h-4 w-4 text-white/35" />
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    suppressHydrationWarning
                    required
                    className="w-full bg-transparent text-white outline-none placeholder:text-white/25"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="confirm_password" className="mb-2 block text-sm text-white/68">{t('confirm_password')}</label>
                <div
                  className={`flex items-center gap-3 rounded-2xl border px-4 py-3 transition focus-within:border-white/20 ${
                    confirmPassword && !passwordsMatch
                      ? 'border-red-500/40 bg-red-500/[0.03]'
                      : 'border-white/10 bg-white/[0.03]'
                  }`}
                >
                  <Lock className="h-4 w-4 text-white/35" />
                  <input
                    id="confirm_password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    suppressHydrationWarning
                    required
                    className="w-full bg-transparent text-white outline-none placeholder:text-white/25"
                  />
                </div>
              </div>
            </div>

            {!passwordsMatch && <p className="text-sm text-red-400">{t('passwords_do_not_match')}</p>}

            <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-4">
              <label className="flex items-start gap-3">
                <input type="checkbox" className="mt-1 h-4 w-4 accent-white" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} required />
                <span className="text-sm leading-6 text-white/58">
                  {t('agree_prefix') || 'I have read and agree to the'}{' '}
                  <Link href="/legal/terms" className="text-white underline transition hover:text-sky-300" target="_blank" rel="noopener noreferrer">{t('terms_of_service') || 'Terms of Service'}</Link>{' '}
                  {t('and') || 'and'}{' '}
                  <Link href="/legal/privacy" className="text-white underline transition hover:text-sky-300" target="_blank" rel="noopener noreferrer">{t('privacy_policy') || 'Privacy Policy'}</Link>.
                </span>
              </label>
            </div>

            {error && (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitDisabled}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{loading ? `${t('signup')}…` : t('signup')}</span>
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.03] px-4 py-4 text-sm text-white/55">
            {t('auth_register_have_account')}{' '}
            <button
              type="button"
              onClick={() => router.push('/login')}
              className="font-medium text-white transition hover:text-sky-300"
            >
              {t('login')}
            </button>
          </div>
        </section>
      </div>
    </main>
  )
}
