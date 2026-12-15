import React, { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { currentUser, demos, home, signIn } from '../session'
import Navbar from '../Temp/Navbar'

export function Protected({ children, admin = false }) {
  const user = currentUser()
  const { pathname } = useLocation()
  if (!user) return <Navigate replace to="/login" state={{ from: pathname }} />
  if (admin && !user.admin) return <Navigate replace to="/dashboard" />
  return children
}

export default function RegisterationPage() {
  const { pathname, state } = useLocation()
  const register = pathname !== '/login'
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const user = currentUser()
  if (user) return <Navigate replace to={home(user)} />

  async function submit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setBusy(true)
    try {
      const ok = await signIn(data.get('email').trim().toLowerCase(), data.get('password'), register)
      if (ok) {
        navigate(state?.from === '/donations' ? '/donations' : home(currentUser()), { replace: true })
        return
      }
      setError(register ? 'البريد مسجل بالفعل.' : 'البريد أو كلمة المرور غير صحيحة.')
    } catch {
      setError('تعذّر الدخول. تأكد من استخدام اتصال آمن والسماح بالتخزين المحلي.')
    }
    setBusy(false)
  }

  return <div className="awn-food">
    <Navbar />
    <main lang="ar" dir="rtl">
      <form onSubmit={submit}>
        <h1>{register ? 'إنشاء حساب متبرع' : 'تسجيل الدخول'}</h1>
        <p>نسخة تجريبية على هذا المتصفح فقط. استخدم بيانات وهمية وكلمة مرور تجريبية.</p>
        <label>البريد الإلكتروني<input dir="ltr" type="email" name="email" required autoComplete="username" /></label>
        <label>كلمة المرور<input dir="ltr" name="password" type="password" required minLength={8}
          autoComplete={register ? 'new-password' : 'current-password'} placeholder="8 characters minimum" /></label>
        {error && <p role="alert">{error}</p>}
        <button disabled={busy}>{register ? 'إنشاء الحساب' : 'دخول'}</button>
        <Link className="mx-3" to={register ? '/login' : '/register'} state={state}>
          {register ? 'تسجيل الدخول' : 'إنشاء حساب'}
        </Link>
        {!register && <details className="mt-4">
          <summary>حسابات تجريبية</summary>
          <p>كلمة المرور لجميع الحسابات <bdi>AwnDemo1</bdi></p>
          <p>متبرع أول <bdi>{demos[0]}</bdi></p>
          <p>متبرع ثانٍ <bdi>{demos[1]}</bdi></p>
          <p>مسؤول <bdi>{demos[2]}</bdi></p>
        </details>}
      </form>
    </main>
  </div>
}
