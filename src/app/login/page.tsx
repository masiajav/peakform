'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const supabase = createClient()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const urlError = params.get('error')
    if (urlError) setError(decodeURIComponent(urlError))
  }, [])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    const form = e.currentTarget as HTMLFormElement
    const formEmail = String(new FormData(form).get('email') || '').trim()

    if (!formEmail) {
      setError('Introduce tu email para recibir el enlace.')
      return
    }

    setEmail(formEmail)
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.signInWithOtp({
      email: formEmail,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (error) {
      setError(error.message)
    } else {
      setSent(true)
    }
    setLoading(false)
  }

  async function handleGitHub() {
    setError(null)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
    if (error) setError(error.message)
  }

  async function handleGoogle() {
    setError(null)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
    if (error) setError(error.message)
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
    }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        {/* Logo */}
        <div style={{ marginBottom: 40, textAlign: 'center' }}>
          <Link href="/" style={{ textDecoration: 'none' }} aria-label="Volver a la landing">
          <span style={{
            fontFamily: 'Bebas Neue, sans-serif',
            fontSize: 36,
            color: 'var(--accent)',
            letterSpacing: 3,
          }}>
            REPLAID LAB
          </span>
          </Link>
        </div>

        {sent ? (
          <div style={{
            background: 'var(--surface)',
            border: '1px solid rgba(0,214,127,0.22)',
            padding: '28px 24px',
          }}>
            <div style={{
              fontFamily: 'Bebas Neue, sans-serif',
              fontSize: 20,
              color: 'var(--green)',
              marginBottom: 12,
            }}>
              REVISA TU EMAIL
            </div>
            <p style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.6, margin: 0 }}>
              Te hemos enviado un enlace de acceso a <strong style={{ color: 'var(--text)' }}>{email}</strong>. Haz clic en él para entrar.
            </p>
            <button
              onClick={() => setSent(false)}
              style={{ marginTop: 16, background: 'none', border: 'none', color: 'var(--text3)', fontSize: 13, cursor: 'pointer', padding: 0 }}
            >
              ← Usar otro email
            </button>
          </div>
        ) : (
          <div style={{
            background: 'var(--surface)',
            border: '1px solid var(--border2)',
            padding: '32px 28px',
          }}>
            <h1 style={{
              fontFamily: 'Bebas Neue, sans-serif',
              fontSize: 24,
              color: 'var(--text)',
              margin: '0 0 6px',
              letterSpacing: 1,
            }}>
              ACCEDE A TU CUENTA
            </h1>
            <p style={{ color: 'var(--text2)', fontSize: 13, margin: '0 0 28px' }}>
              Te enviamos un enlace al email — sin contraseña.
            </p>

            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, color: 'var(--text2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Email
                </label>
                <input
                  name="email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="tu@email.com"
                  required
                  autoFocus
                />
              </div>

              {error && (
                <div style={{ color: 'var(--danger)', fontSize: 13, padding: '8px 12px', background: 'rgba(255,68,68,0.08)', border: '1px solid rgba(255,68,68,0.2)' }}>
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary btn-full"
                style={{ marginTop: 4 }}
              >
                {loading ? 'ENVIANDO...' : 'ENVIAR ENLACE →'}
              </button>
            </form>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '4px 0' }}>
              <div style={{ flex: 1, height: 1, background: 'var(--border2)' }} />
              <span style={{ fontSize: 12, color: 'var(--text3)' }}>O</span>
              <div style={{ flex: 1, height: 1, background: 'var(--border2)' }} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                type="button"
                onClick={handleGoogle}
                className="btn btn-secondary btn-full"
              >
                <svg width="16" height="16" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                CONTINUAR CON GOOGLE
              </button>

              <button
                type="button"
                onClick={handleGitHub}
                className="btn btn-secondary btn-full"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                </svg>
                CONTINUAR CON GITHUB
              </button>
            </div>

            <p style={{ marginTop: 20, fontSize: 12, color: 'var(--text3)', textAlign: 'center' }}>
              ¿Quieres ser experto?{' '}
              <a href="/apply" style={{ color: 'var(--accent)', textDecoration: 'none' }}>
                Solicita unirte
              </a>
            </p>
          </div>
        )}
        <nav aria-label="Información legal" style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 20, fontSize: 12 }}>
          <Link href="/privacy" style={{ color: 'var(--text2)' }}>Privacidad</Link>
          <Link href="/legal" style={{ color: 'var(--text2)' }}>Aviso legal</Link>
        </nav>
      </div>
    </div>
  )
}
