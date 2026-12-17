import { mapLink } from '../MapPicker'
import { currentUser, home, addDonation, getDonations, updateStatus } from '../session'
import React, { useEffect, useState } from 'react'
import { readProfile } from '../Profile'
import { Link, Navigate, useNavigate } from 'react-router'
import Navbar from '../Temp/Navbar'
import './donations.css'

const labels = { all: 'All donations', pending: 'Awaiting pickup', pickedup: 'Picked up' }
const foods = { 'أكل مطبوخ': 'Cooked meals', 'خضار وفاكهة': 'Fruit and vegetables', 'مخبوزات': 'Baked goods', 'معلبات': 'Canned food', 'مواد غذائية جافة': 'Dry goods', 'أخرى': 'Other' }

function Page({ children, english = false }) {
  return <div className="awn-food">
    <Navbar />
    <main dir={english ? 'ltr' : 'rtl'} lang={english ? 'en' : 'ar'}>
      {children}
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

  const profile = readProfile()
  if (!profile) return <Navigate replace to="/profile" state={{ from: '/donations' }} />

  async function submit(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    for (const field of Object.keys(data)) data[field] = data[field].trim()
    if (!data.title || !data.quantity || /^0+($|\s)/.test(data.quantity))
      return setError('أكمل البيانات وأدخل كمية أكبر من صفر.')
    if (data.expiry < today()) return setError('انتهت صلاحية الطعام.')
    try {
      await addDonation({ ...data, donor: profile.place, area: profile.address,
        phone: profile.phone, point: profile.point })
    } catch {
      return setError('تعذّر حفظ التبرع. تحقق من الاتصال وحاول مجددًا.')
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
      <label>صالح حتى<input required dir="ltr" type="date" name="expiry" min={today()} /></label>
      <label>وصف (اختياري)<textarea rows="3" name="description" maxLength={600} /></label>
      {error && <p role="alert">{error}</p>}
      <button>إضافة التبرع</button>
    </form>
  </Page>
}

export function Dashboard({ admin = false }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [food, setFood] = useState('')
  const [expiry, setExpiry] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    getDonations(admin).then(rows => {
      if (active) setItems(rows)
    }).catch(() => {
      if (active) setError('Could not load donations. Refresh to try again.')
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [admin])

  async function changeStatus(id, status) {
    setSaving(true)
    try {
      await updateStatus(id, status)
      setItems(rows => rows.map(item => item.id === id ? { ...item, status } : item))
      setError('')
    } catch {
      setError('Could not save pickup status. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const matching = items.filter(item =>
    (!food || food === item.food) && (!expiry || item.expiry <= expiry) &&
    [item.title, item.area, item.donor, item.phone, item.owner].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  const visible = matching.filter(item => filter === 'all' || item.status === filter)
  return <Page english>
    <header>
      <h1>{admin ? 'Donation management' : 'My donations'}</h1>
      <Link className="add-food" to="/donations">+ Add donation</Link>
    </header>
    <div className="food-filters">
      <label>Search<input type="search" placeholder="Title, donor, email, phone or area" value={query} onChange={e => setQuery(e.target.value)} /></label>
      <label>Food type<select value={food} onChange={e => setFood(e.target.value)}>
        <option value="">All types</option>
        {Object.entries(foods).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
      </select></label>
      <label>Expires on or before<input type="date" value={expiry} onChange={e => setExpiry(e.target.value)} /></label>
    </div>
    <div className="food-filters">
      {Object.entries(labels).map(([value, label]) =>
        <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>
          {label} ({value === 'all' ? matching.length : matching.filter(item => item.status === value).length})
        </button>)}
      <button onClick={() => { setFilter('all'); setQuery(''); setFood(''); setExpiry('') }}>Clear filters</button>
    </div>
    {error && <p role="alert">{error}</p>}

    {loading && <p role="status">Loading donations…</p>}
    {!loading && !error && !visible.length && <p role="status">{items.length ? 'No donations match these filters.' : 'No donations yet.'}</p>}
    {visible.map(item => <article key={item.id}>
      <header>
        <h2>{item.title}</h2>
        {admin ? <select disabled={saving} aria-label={'Pickup status for ' + item.title} className={item.status} value={item.status}
          onChange={event => changeStatus(item.id, event.target.value)}>
          <option value="pending">{labels.pending}</option>
          <option value="pickedup">{labels.pickedup}</option>
        </select> : <strong>{labels[item.status]}</strong>}
      </header>
      {admin && <p>Account · <bdi>{item.owner || 'Unknown'}</bdi></p>}
      <p>{foods[item.food] || item.food} · {item.quantity} · {item.area}</p>
      <p className={item.expiry < today() ? 'expired' : ''}>
        {item.expiry < today() ? 'Expired on' : 'Expires on'} <bdi>{item.expiry}</bdi>
      </p>
      <p>{item.donor} · <bdi>{item.phone}</bdi></p>
      {item.point && <a href={mapLink(item.point)} target="_blank" rel="noreferrer">View pickup location</a>}
      {item.description && <p>{item.description}</p>}
    </article>)}
  </Page>
}
