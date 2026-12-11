import { Camera, CircleUserRound, Cloud, CloudOff, GitBranch, LoaderCircle, LogOut, Mail, RefreshCw, Trash2 } from 'lucide-react'
import { type FormEvent, useRef, useState } from 'react'
import { Avatar } from '../../components/Avatar'
import { PageHeader } from '../../components/ui'
import { useT } from '../../i18n'
import { cloudEnabled, uploadImage } from '../../lib/supabase'
import { useAuthStore } from '../../store/useAuthStore'

const NICK_RE = /^[A-Za-z0-9_.]{3,20}$/

function errorText(t: (k: string, v?: Record<string, string | number>) => string, err: unknown): string {
  const msg = (err as { message?: string; code?: string })?.message ?? String(err)
  const code = (err as { code?: string })?.code ?? ''
  if (/invalid login credentials/i.test(msg) || code === 'invalid_credentials') return t('account.errors.invalidCredentials')
  if (/already/i.test(msg) || code === 'user_already_exists') return t('account.errors.userExists')
  if (/weak|password should/i.test(msg) || code === 'weak_password') return t('account.errors.weakPassword')
  return t('account.errors.generic', { msg })
}

function LoginCard() {
  const { t } = useT()
  const { signInWithProvider, signInWithEmail, signUpWithEmail } = useAuthStore()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (mode === 'signin') await signInWithEmail(email.trim(), password)
      else await signUpWithEmail(email.trim(), password)
    } catch (err) {
      setError(errorText(t, err))
    } finally {
      setBusy(false)
    }
  }

  async function provider(p: 'google' | 'github') {
    setError('')
    try {
      await signInWithProvider(p)
    } catch (err) {
      setError(errorText(t, err))
    }
  }

  return (
    <section className="card mx-auto max-w-md space-y-4 p-6">
      <button className="btn w-full border border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800" onClick={() => provider('google')}>
        <CircleUserRound size={18} className="text-sky-500" /> {t('account.continueGoogle')}
      </button>
      <button className="btn w-full bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200" onClick={() => provider('github')}>
        <GitBranch size={18} /> {t('account.continueGithub')}
      </button>

      <div className="flex items-center gap-3 text-xs text-zinc-500">
        <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" /> {t('account.or')} <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
      </div>

      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="label" htmlFor="a-email">{t('account.email')}</label>
          <input id="a-email" className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="a-pass">{t('account.password')}</label>
          <input
            id="a-pass"
            className="input"
            type="password"
            minLength={8}
            required
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {mode === 'signup' && <p className="mt-1 text-xs text-zinc-500">{t('account.passwordHint')}</p>}
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? <LoaderCircle size={16} className="animate-spin" /> : <Mail size={16} />}
          {mode === 'signin' ? t('account.signIn') : t('account.signUp')}
        </button>
      </form>
      <button className="w-full text-center text-sm text-emerald-600 hover:underline dark:text-emerald-400" onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}>
        {mode === 'signin' ? t('account.noAccount') : t('account.haveAccount')}
      </button>
      <p className="text-center text-xs text-zinc-500">{t('account.localNote')}</p>
      <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
        {t('account.privacyNote')}{' '}
        <a className="underline hover:text-zinc-900 dark:hover:text-white" href="../privacidad/" target="_blank" rel="noreferrer">
          {t('account.privacyLink')}
        </a>
      </p>
    </section>
  )
}

function ProfileCard() {
  const { t } = useT()
  const { user, profile, fullName, updateProfile } = useAuthStore()
  const [form, setForm] = useState({ fullName, nickname: profile?.nickname ?? '', bio: profile?.bio ?? '' })
  const [avatar, setAvatar] = useState(profile?.avatar_url ?? null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  async function onAvatar(file?: File) {
    if (!file || !user) return
    if (file.size > 5 * 1024 * 1024) return setMessage({ ok: false, text: t('community.imageTooBig') })
    setBusy(true)
    try {
      const url = await uploadImage(user.id, file, 'avatar', 512)
      await updateProfile({ avatar_url: url })
      setAvatar(url)
    } catch (err) {
      setMessage({ ok: false, text: errorText(t, err) })
    } finally {
      setBusy(false)
    }
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    const nickname = form.nickname.trim()
    if (!NICK_RE.test(nickname)) return setMessage({ ok: false, text: t('account.nicknameInvalid') })
    setBusy(true)
    setMessage(null)
    try {
      await updateProfile({ nickname, bio: form.bio.trim() || null }, form.fullName.trim())
      setMessage({ ok: true, text: t('account.profileSaved') })
    } catch (err) {
      const code = (err as { code?: string }).code
      setMessage({ ok: false, text: code === '23505' ? t('account.nicknameTaken') : code === '23514' ? t('account.nicknameInvalid') : errorText(t, err) })
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card p-5">
      <h2 className="mb-1 font-semibold">{t('account.profile')}</h2>
      <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">{t('account.profileHint')}</p>
      {!profile?.nickname && (
        <p className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-700 dark:text-amber-300">{t('account.completeFirst')}</p>
      )}
      <form onSubmit={save} className="grid gap-4">
        <div className="flex items-center gap-4">
          <Avatar url={avatar} name={form.nickname || user?.email} size={72} />
          <button type="button" className="btn-ghost border border-zinc-300 dark:border-zinc-700" onClick={() => fileRef.current?.click()} disabled={busy}>
            <Camera size={16} /> {t('account.changeAvatar')}
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onAvatar(e.target.files?.[0])} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="p-name">{t('account.fullName')}</label>
            <input id="p-name" className="input" maxLength={80} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="p-nick">{t('account.nickname')}</label>
            <input id="p-nick" className="input" maxLength={20} value={form.nickname} onChange={(e) => setForm({ ...form, nickname: e.target.value.replace(/\s/g, '') })} />
            <p className="mt-1 text-xs text-zinc-500">{t('account.nicknameHint')}</p>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="p-bio">{t('account.bio')}</label>
          <input id="p-bio" className="input" maxLength={160} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder={t('account.bioPlaceholder')} />
        </div>
        {message && <p className={`text-sm ${message.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>{message.text}</p>}
        <div>
          <button className="btn-primary" disabled={busy}>{busy && <LoaderCircle size={16} className="animate-spin" />} {t('account.saveProfile')}</button>
        </div>
      </form>
    </section>
  )
}

function PrivacyCard() {
  const { t } = useT()
  const { profile, updateProfile } = useAuthStore()
  if (!profile) return null
  const toggles = [
    { key: 'share_wishes', label: t('account.shareWishes') },
    { key: 'share_owned', label: t('account.shareOwned') },
    { key: 'share_goals', label: t('account.shareGoals') },
    { key: 'share_savings', label: t('account.shareSavings') },
  ] as const

  return (
    <section className="card p-5">
      <h2 className="mb-1 font-semibold">{t('account.privacy')}</h2>
      <p className="mb-4 text-sm text-zinc-500 dark:text-zinc-400">{t('account.privacyHint')}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {toggles.map(({ key, label }) => (
          <label key={key} className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-200 px-3 py-2.5 text-sm dark:border-zinc-800">
            {label}
            <input type="checkbox" className="h-4 w-4 accent-emerald-500" checked={profile[key]} onChange={(e) => updateProfile({ [key]: e.target.checked })} />
          </label>
        ))}
      </div>
    </section>
  )
}

function DeleteAccountCard() {
  const { t } = useT()
  const { profile, deleteAccount } = useAuthStore()
  const [open, setOpen] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  // se confirma escribiendo el apodo (o ELIMINAR si aún no tiene)
  const expected = profile?.nickname ?? t('account.delete.word')

  async function run(e: FormEvent) {
    e.preventDefault()
    if (confirmText.trim().toLowerCase() !== expected.toLowerCase()) return
    setBusy(true)
    setError('')
    try {
      await deleteAccount()
      window.location.hash = '#/'
    } catch (err) {
      setError(errorText(t, err))
      setBusy(false)
    }
  }

  return (
    <section className="card border-red-200 p-5 dark:border-red-900/60">
      <h2 className="font-semibold text-red-600 dark:text-red-400">{t('account.delete.title')}</h2>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{t('account.delete.text')}</p>
      {!open ? (
        <button className="btn-danger mt-4" onClick={() => setOpen(true)}>
          <Trash2 size={16} /> {t('account.delete.button')}
        </button>
      ) : (
        <form onSubmit={run} className="mt-4 grid gap-3">
          <label className="label" htmlFor="del-confirm">
            {t('account.delete.confirm', { word: expected })}
          </label>
          <input id="del-confirm" className="input" autoFocus autoComplete="off" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex gap-2">
            <button type="submit" className="btn-danger" disabled={busy || confirmText.trim().toLowerCase() !== expected.toLowerCase()}>
              {busy ? <LoaderCircle className="animate-spin" size={16} /> : <Trash2 size={16} />} {t('account.delete.final')}
            </button>
            <button type="button" className="btn-ghost" onClick={() => setOpen(false)} disabled={busy}>
              {t('common.cancel')}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}

export function SyncBadge() {
  const { t } = useT()
  const status = useAuthStore((s) => s.syncStatus)
  if (status === 'idle') return null
  const Icon = status === 'saving' ? RefreshCw : status === 'synced' ? Cloud : CloudOff
  const color = status === 'synced' ? 'text-emerald-500' : status === 'saving' ? 'text-sky-500' : 'text-amber-500'
  const key = status === 'error' ? 'error' : status
  return (
    <span className={`inline-flex items-center gap-1 text-xs ${color}`}>
      <Icon size={12} className={status === 'saving' ? 'animate-spin' : ''} /> {t(`account.sync.${key}`)}
    </span>
  )
}

export function AccountPage() {
  const { t } = useT()
  const { ready, user, profile, signOut } = useAuthStore()

  return (
    <>
      <PageHeader title={t('account.title')} subtitle={t('account.subtitle')} />
      {!cloudEnabled ? (
        <p className="card p-5 text-sm text-zinc-500">{t('account.notConfigured')}</p>
      ) : !ready ? (
        <LoaderCircle className="mx-auto animate-spin text-zinc-400" />
      ) : !user ? (
        <LoginCard />
      ) : (
        <div className="grid gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-zinc-500 dark:text-zinc-400">
              {t('account.signedInAs', { email: user.email ?? user.user_metadata?.user_name ?? '' })} · <SyncBadge />
            </div>
            <button className="btn-ghost border border-zinc-300 dark:border-zinc-700" onClick={() => confirm(t('account.confirmSignOut')) && signOut()}>
              <LogOut size={16} /> {t('account.signOut')}
            </button>
          </div>
          <ProfileCard key={profile?.id ?? 'loading'} />
          <PrivacyCard />
          <DeleteAccountCard />
        </div>
      )}
    </>
  )
}
