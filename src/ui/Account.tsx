import { useEffect, useState } from 'react'
import { LovableMark } from '@lovable.dev/cloud-auth-js/react'
import { lovable } from '../integrations/lovable'
import { supabase } from '../integrations/supabase/client'
import { useGame, say, set } from '../net/session'
import { Button } from './Button'
export function Account() {
  const userId = useGame((s) => s.userId)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState('')
  const [avatarPath, setAvatarPath] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [muted, setMuted] = useState(false)
  const [legacy, setLegacy] = useState<unknown>(null)
  const recovery = new URLSearchParams(location.hash.slice(1)).get('type') === 'recovery' || location.pathname === '/reset-password'
  useEffect(() => {
    if (!userId) return
    void supabase.from('legacy_farm_backups').select('snapshot').eq('user_id', userId).maybeSingle().then(({ data }) => { if (data) setLegacy(data.snapshot) })
    void supabase.from('profiles').select('display_name,avatar_url,preferences').eq('id', userId).maybeSingle().then(async ({ data }) => {
      if (!data) return
      setName(data.display_name)
      setAvatarPath(data.avatar_url)
      const prefs = data.preferences as { mute?: boolean }
      setMuted(!!prefs.mute)
      set({ mute: !!prefs.mute })
      if (data.avatar_url.startsWith(userId + '/')) {
        const { data: image } = await supabase.storage.from('player-avatars').createSignedUrl(data.avatar_url, 3600)
        setAvatar(image?.signedUrl ?? '')
      } else if (data.avatar_url.startsWith('https://')) setAvatar(data.avatar_url)
    })
  }, [userId])
  const signIn = async (signup: boolean) => {
    setBusy(true); setNotice('')
    const { error, data } = signup ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: location.origin } }) : await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) setNotice(error.message)
    else if (!data.session) setNotice('Confira seu e-mail para confirmar a conta.')
    else setNotice('Conta conectada.')
  }
  const social = async (provider: 'google' | 'lovable') => {
    setBusy(true)
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: location.origin })
    if (result.error) setNotice('Não foi possível entrar. Tente novamente.')
    setBusy(false)
  }
  if (recovery) return <form onSubmit={async (e) => { e.preventDefault(); const { error } = await supabase.auth.updateUser({ password }); setNotice(error ? error.message : 'Senha atualizada.'); if (!error) { history.replaceState(null, '', '/'); set({ panel: null }) } }}><label>Nova senha<input required type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" /></label><Button type="submit" className="action">Salvar senha</Button><p role="status">{notice}</p></form>
  if (userId) return <>
    <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); const { error } = await supabase.from('profiles').upsert({ id: userId, display_name: name, avatar_url: avatarPath, preferences: { mute: muted } }); setBusy(false); set({ mute: muted }); setNotice(error ? 'Não foi possível salvar o perfil.' : 'Perfil salvo.') }}>
      <div className="profile-photo">{avatar && <img src={avatar} alt="Sua foto" />}<label>Foto<input type="file" accept="image/png,image/jpeg,image/webp" onChange={async (e) => {
        const file = e.target.files?.[0]; if (!file) return
        if (file.size > 2 * 1024 * 1024) { setNotice('Escolha uma foto de até 2 MB.'); return }
        setBusy(true)
        const path = `${userId}/avatar-${Date.now()}`
        const { error } = await supabase.storage.from('player-avatars').upload(path, file)
        if (error) { setBusy(false); setNotice('Não foi possível enviar a foto.'); return }
        const result = await supabase.from('profiles').upsert({ id: userId, display_name: name, avatar_url: path, preferences: { mute: muted } })
        if (!result.error) { setAvatarPath(path); const { data } = await supabase.storage.from('player-avatars').createSignedUrl(path, 3600); setAvatar(data?.signedUrl ?? '') }
        setBusy(false); setNotice(result.error ? 'Não foi possível salvar a foto no perfil.' : 'Foto salva.')
      }} /></label></div>
      <label>Nome<input maxLength={80} value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label className="preference-check"><input type="checkbox" checked={muted} onChange={(e) => setMuted(e.target.checked)} />Silenciar sons</label>
      <Button type="submit" className="action" disabled={busy}>Salvar perfil</Button>
    </form>
    <small>Progresso salvo na sua conta</small>
    {legacy !== null && <>
      <small>A fazenda anterior está preservada em uma cópia separada. Seu estoque antigo ainda não foi incorporado à fazenda protegida.</small>
      <Button className="row" onClick={() => {
        const url = URL.createObjectURL(new Blob([JSON.stringify(legacy)], { type: 'application/json' }))
        const link = document.createElement('a'); link.href = url; link.download = 'minha-fazenda-anterior.json'; link.click(); URL.revokeObjectURL(url)
      }}>Baixar cópia da fazenda anterior</Button>
    </>}
    <Button className="row" onClick={async () => { await supabase.auth.signOut(); say('Conta desconectada') }}>Sair da conta</Button>
    <p role="status">{notice}</p>
  </>
  return <form onSubmit={(e) => { e.preventDefault(); void signIn(false) }}>
    <label>E-mail<input type="email" required value={email} autoComplete="email" onChange={(e) => setEmail(e.target.value)} /></label>
    <label>Senha<input type="password" required minLength={8} value={password} autoComplete="current-password" onChange={(e) => setPassword(e.target.value)} /></label>
    <Button type="submit" className="action" disabled={busy}>Entrar</Button>
    <Button className="row" disabled={busy} onClick={() => void signIn(true)}>Criar conta</Button>
    <Button className="row" disabled={busy || !email} onClick={async () => { const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: location.origin + '/reset-password' }); setNotice(error ? error.message : 'Confira seu e-mail para redefinir a senha.') }}>Esqueci minha senha</Button>
    <Button className="auth-provider google-provider" disabled={busy} onClick={() => void social('google')}><svg aria-hidden="true" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>Continuar com Google</Button>
    <Button className="auth-provider" disabled={busy} onClick={() => void social('lovable')}><LovableMark />Continuar com Lovable</Button>
    <p role="status">{notice}</p>
  </form>
}