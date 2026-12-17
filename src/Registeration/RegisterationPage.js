import React, { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { currentUser, home, signIn, strong } from '../session'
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
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const user = currentUser()
  if (user) return <Navigate replace to={home(user)} />

  function validate(field) {
    if (field.name === 'email') {
      if (!field.value.trim()) return 'أدخل بريدك الإلكتروني.'
      if (field.validity.typeMismatch) return 'أدخل بريدًا إلكترونيًا صحيحًا مثل name@example.com.'
    }
    if (field.name === 'password') {
      if (!field.value) return 'أدخل كلمة المرور.'
      if (register && !strong(field.value)) return 'استخدم 8 أحرف على الأقل تشمل حرفًا إنجليزيًا كبيرًا وآخر صغيرًا ورمزًا خاصًا مثل ! أو @.'
    }
    return ''
  }

  function updateField(event) {
    const field = event.target
    setError('')
    if (errors[field.name]) setErrors({ ...errors, [field.name]: validate(field) })
  }

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const email = form.elements.email
    const password = form.elements.password
    const messages = { email: validate(email), password: validate(password) }
    setError('')
    setErrors(messages)
    if (messages.email || messages.password) {
      const first = messages.email ? email : password
      first.focus()
      return
    }
    const data = new FormData(form)
    setBusy(true)
    try {
      const ok = await signIn(data.get('email').trim().toLowerCase(), data.get('password'), register)
      if (ok === 'confirm') {
        setBusy(false)
        return setError('تحقق من بريدك الإلكتروني لتأكيد الحساب ثم سجّل الدخول.')
      }
      if (ok) {
        navigate(state?.from === '/donations' ? '/donations' : home(currentUser()), { replace: true })
        return
      }
      setError(register ? 'البريد مسجل بالفعل.' : 'البريد أو كلمة المرور غير صحيحة.')
    } catch {
      setError('تعذّر الدخول. تحقق من بياناتك والاتصال وتأكيد بريدك الإلكتروني.')
    }
    setBusy(false)
  }

  return <div className="awn-food">
    <Navbar />
    <main lang="ar" dir="rtl">
      <form noValidate onChange={updateField} onSubmit={submit}>
        <h1>{register ? 'إنشاء حساب متبرع' : 'تسجيل الدخول'}</h1>
        <label htmlFor="email">البريد الإلكتروني</label>
        <input id="email" dir="ltr" type="email" name="email" required autoComplete="username"
          aria-invalid={!!errors.email} aria-describedby="email-error" />
        <div id="email-error" className="field-error" aria-live="polite">{errors.email}</div>
        <label htmlFor="password">كلمة المرور</label>
        {register && <small>8 أحرف على الأقل مع حرف كبير وحرف صغير ورمز خاص مثل ! أو @</small>}
        <input id="password" dir="ltr" name="password" type="password" required minLength={8}
          autoComplete={register ? 'new-password' : 'current-password'}
          aria-invalid={!!errors.password} aria-describedby="password-error" />
        <div id="password-error" className="field-error" aria-live="polite">{errors.password}</div>
        {error && <p role="alert">{error}</p>}
        <button disabled={busy}>{register ? 'إنشاء الحساب' : 'دخول'}</button>
        <Link className="mx-3" to={register ? '/login' : '/register'} state={state}>
          {register ? 'تسجيل الدخول' : 'إنشاء حساب'}
        </Link>
      </form>
    </main>
  </div>
}
