import { ImagePlus, LoaderCircle, Trash2, X } from 'lucide-react'
import { type FormEvent, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from '../../components/Avatar'
import { useT } from '../../i18n'
import { useAuthStore } from '../../store/useAuthStore'
import { createPost, deletePost, type PostView } from './api'

export function PostComposer({ onPosted }: { onPosted: () => void }) {
  const { t } = useT()
  const user = useAuthStore((s) => s.user)
  const profile = useAuthStore((s) => s.profile)
  const [body, setBody] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  function pick(f?: File) {
    if (!f) return
    if (f.size > 5 * 1024 * 1024) return setError(t('community.imageTooBig'))
    setError('')
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  function clearImage() {
    if (preview) URL.revokeObjectURL(preview)
    setFile(null)
    setPreview(null)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!user || !body.trim()) return
    setBusy(true)
    setError('')
    try {
      await createPost(user.id, body.trim(), file ?? undefined)
      setBody('')
      clearImage()
      onPosted()
    } catch (err) {
      setError(t('account.errors.generic', { msg: (err as Error).message }))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="card mb-6 space-y-3 p-4">
      <div className="flex gap-3">
        <Avatar url={profile?.avatar_url} name={profile?.nickname} size={40} />
        <textarea
          className="input min-h-20 flex-1 resize-none"
          maxLength={500}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={t('community.postPlaceholder')}
          aria-label={t('community.newPost')}
        />
      </div>
      {preview && (
        <div className="relative ml-[52px] inline-block">
          <img src={preview} alt="" className="max-h-56 rounded-xl object-cover" />
          <button type="button" onClick={clearImage} className="absolute top-2 right-2 rounded-full bg-black/60 p-1 text-white" aria-label={t('community.removeImage')}>
            <X size={14} />
          </button>
        </div>
      )}
      {error && <p className="ml-[52px] text-sm text-red-500">{error}</p>}
      <div className="ml-[52px] flex items-center justify-between">
        <button type="button" className="btn-ghost px-2" onClick={() => fileRef.current?.click()}>
          <ImagePlus size={16} /> {t('community.addImage')}
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
        <button className="btn-primary" disabled={busy || !body.trim()}>
          {busy && <LoaderCircle size={16} className="animate-spin" />} {busy ? t('community.publishing') : t('community.publish')}
        </button>
      </div>
    </form>
  )
}

export function PostCard({ post, onDeleted }: { post: PostView; onDeleted?: () => void }) {
  const { t, locale } = useT()
  const myId = useAuthStore((s) => s.user?.id)
  const date = new Date(post.created_at).toLocaleString(locale, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })

  return (
    <article className="card overflow-hidden">
      <div className="flex items-center gap-3 p-4 pb-2">
        <Link to={`/comunidad/${post.user_id}`} className="flex min-w-0 flex-1 items-center gap-3">
          <Avatar url={post.author.avatar_url} name={post.author.nickname} size={38} />
          <div className="min-w-0">
            <p className="truncate font-semibold">@{post.author.nickname}</p>
            <p className="text-xs text-zinc-500">{date}</p>
          </div>
        </Link>
        {post.user_id === myId && (
          <button
            className="btn-danger p-1.5"
            title={t('common.delete')}
            onClick={async () => {
              if (!confirm(t('community.confirmDeletePost'))) return
              await deletePost(post)
              onDeleted?.()
            }}
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>
      <p className="px-4 pb-3 whitespace-pre-wrap">{post.body}</p>
      {post.image_url && <img src={post.image_url} alt="" className="max-h-[480px] w-full bg-zinc-100 object-contain dark:bg-zinc-950" loading="lazy" />}
    </article>
  )
}
