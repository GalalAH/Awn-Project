import { currentUser, home } from '../session'
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Navbar from '../Temp/Navbar'
import './donations.css'

const key = 'awn.food.v1'
const labels = { all: 'الكل', pending: 'بانتظار الاستلام', pickedup: 'تم الاستلام' }

function readDonations() {
  try {
    const list = JSON.parse(localStorage.getItem(key) ?? '[]')
    if (Array.isArray(list) && list.every(item => item && typeof item.id === 'string' &&
      ['pending', 'pickedup'].includes(item.status))) return list
  } catch {
    // Keep existing records intact if storage is inaccessible or corrupted.
  }
  return null
}

function Page({ children }) {
  return <div className="awn-food">
    <Navbar />
    <main dir="rtl" lang="ar">
      <div className="storage-note"><bdi>{currentUser().email}</bdi> · حساب تجريبي</div>
      {children}
      <p className="storage-note">تُحفظ التبرعات وبيانات التواصل في هذا المتصفح فقط، ويمكن لأي شخص يستخدمه الاطلاع عليها.</p>
    </main>
  </div>
}

function today() {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export default function DonationsPage() {
  const navigate = useNavigate()
  const [error, setError] = useState('')

  function submit(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    for (const field of Object.keys(data)) data[field] = data[field].trim()
    if (!data.title || !data.donor || !data.area || !data.quantity || /^0+($|\s)/.test(data.quantity))
      return setError('أكمل البيانات وأدخل كمية أكبر من صفر.')
    if (data.expiry < today()) return setError('انتهت صلاحية الطعام.')
    try {
      const donation = { ...data, owner: currentUser().email, id: crypto.randomUUID(), status: 'pending' }
      localStorage.setItem(key, JSON.stringify([donation, ...readDonations()]))
    } catch {
      return setError('تعذّر حفظ التبرع. تحقق من إعدادات التخزين في المتصفح.')
    }
    navigate(home(currentUser()))
  }

  return <Page>
    <form onSubmit={submit}>
      <Link to={home(currentUser())}>عرض التبرعات ←</Link>
      <h1>إضافة تبرع جديد</h1>
      <label>العنوان<input required name="title" maxLength={100} placeholder="مثال: 20 وجبة أرز ودجاج" /></label>
      <label>نوع الأكل<select name="food">
        {['أكل مطبوخ', 'خضار وفاكهة', 'مخبوزات', 'معلبات', 'مواد غذائية جافة', 'أخرى'].map(food =>
          <option key={food}>{food}</option>)}
      </select></label>
      <label>الكمية<input required name="quantity" maxLength={50} placeholder="مثال: 20 وجبة" /></label>
      <label>المنطقة<input required name="area" list="areas" maxLength={80} placeholder="مدينة نصر" /></label>
      <datalist id="areas">
        {['مدينة نصر', 'مصر الجديدة', 'المعادي', 'الدقي', 'الجيزة', 'التجمع الخامس'].map(area =>
          <option key={area} value={area} />)}
      </datalist>
      <label>صالح حتى<input required dir="ltr" type="date" name="expiry" min={today()} /></label>
      <label>اسم المتبرع<input required name="donor" autoComplete="name" maxLength={80} /></label>
      <label>رقم الموبايل<input required dir="ltr" type="tel" name="phone" autoComplete="tel"
        pattern="01[0-9]{9}" title="أدخل 11 رقمًا تبدأ بـ 01" placeholder="01xxxxxxxxx" /></label>
      <label>وصف (اختياري)<textarea rows="3" name="description" maxLength={600} /></label>
      {error && <p role="alert">{error}</p>}
      <button>إضافة التبرع</button>
    </form>
  </Page>
}

export function Dashboard({ admin = false }) {
  const user = currentUser()
  function scoped(list) {
    return admin && user.admin ? list : list?.filter(item => item.owner === user.email)
  }
  const [items, setItems] = useState(() => scoped(readDonations()))
  const [filter, setFilter] = useState('all')
  const [error, setError] = useState('')

  function changeStatus(id, status) {
    if (!admin || !currentUser()?.admin) return
    try {
      const updated = readDonations().map(item => item.id === id ? { ...item, status } : item)
      localStorage.setItem(key, JSON.stringify(updated))
      setItems(scoped(updated))
      setError('')
    } catch {
      setError('تعذّر حفظ الحالة. تحقق من إعدادات التخزين.')
    }
  }

  if (!items) return <Page><p role="alert">تعذّر قراءة التبرعات المحفوظة.</p></Page>
  const visible = items.filter(item => filter === 'all' || item.status === filter)
  return <Page>
    <header>
      <h1>{admin ? 'إدارة جميع التبرعات' : 'تبرعاتي'}</h1>
      <Link className="add-food" to="/donations">+ إضافة تبرع جديد</Link>
    </header>
    <div className="food-filters">
      {Object.entries(labels).map(([value, label]) =>
        <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>
          {label} ({value === 'all' ? items.length : items.filter(item => item.status === value).length})
        </button>)}
    </div>
    {error && <p role="alert">{error}</p>}
    {!visible.length && <p role="status">{items.length ? 'لا توجد تبرعات بهذه الحالة.' : 'لم تضف أي تبرعات بعد.'}</p>}
    {visible.map(item => <article key={item.id}>
      <header>
        <h2>{item.title}</h2>
        {admin ? <select aria-label={'حالة ' + item.title} className={item.status} value={item.status}
          onChange={event => changeStatus(item.id, event.target.value)}>
          <option value="pending">{labels.pending}</option>
          <option value="pickedup">{labels.pickedup}</option>
        </select> : <strong>{labels[item.status]}</strong>}
      </header>
      {admin && <p>الحساب · <bdi>{item.owner || 'تبرع سابق بدون حساب'}</bdi></p>}
      <p>{item.food} · {item.quantity} · {item.area}</p>
      <p className={item.expiry < today() ? 'expired' : ''}>
        {item.expiry < today() ? 'انتهت الصلاحية في' : 'صالح حتى'} <bdi>{item.expiry}</bdi>
      </p>
      <p>{item.donor} · <bdi>{item.phone}</bdi></p>
      {item.description && <p>{item.description}</p>}
    </article>)}
  </Page>
}
