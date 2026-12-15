import MapPicker from './MapPicker'
import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { currentUser, home } from './session'
import Navbar from './Temp/Navbar'

function profileKey() {
  return 'awn.profile.v1.' + currentUser().email
}

function validate({ place, address, phone }) {
  const errors = {}
  if (!place) errors.place = 'أدخل اسم المكان.'
  if (!address) errors.address = 'أدخل عنوان الاستلام بالتفصيل.'
  if (!/^01[0-9]{9}$/.test(phone)) errors.phone = 'أدخل رقم موبايل من 11 رقمًا يبدأ بـ 01.'
  return errors
}

export function readProfile() {
  try {
    const data = JSON.parse(localStorage.getItem(profileKey()))
    if (data && !Object.keys(validate(data)).length) return data
  } catch {
    // The form can recover a missing or unreadable profile.
  }
  return null
}

const fields = [
  { name: 'place', label: 'اسم المكان', autoComplete: 'organization', maxLength: 100 },
  { name: 'address', label: 'عنوان الاستلام', autoComplete: 'street-address', maxLength: 250,
    placeholder: 'المحافظة، المنطقة، الشارع، رقم المبنى' },
  { name: 'phone', label: 'رقم الموبايل', autoComplete: 'tel', type: 'tel', dir: 'ltr', placeholder: '01xxxxxxxxx' }
]

export default function Profile() {
  const user = currentUser()
  const navigate = useNavigate()
  const donating = useLocation().state?.from === '/donations'
  const [profile, setProfile] = useState(readProfile)
  const [point, setPoint] = useState(profile?.point || '')
  const [errors, setErrors] = useState({})
  const [saved, setSaved] = useState(false)

  function save(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form))
    for (const name of Object.keys(data)) data[name] = data[name].trim()
    data.phone = data.phone.replace(/[٠-٩]/g, digit => digit.charCodeAt(0) - 1632).replace(/[ -]/g, '')
    data.point = point
    const issues = validate(data)
    setErrors(issues)
    const first = Object.keys(issues)[0]
    if (first) return form.elements[first].focus()
    try {
      localStorage.setItem(profileKey(), JSON.stringify(data))
    } catch {
      setErrors({ storage: 'تعذّر الحفظ. تأكد من السماح بالتخزين في المتصفح.' })
      return
    }
    if (donating) return navigate('/donations', { replace: true })
    setProfile(data)
    setSaved(true)
  }

  return <div className="awn-food">
    <Navbar />
    <main dir="rtl" lang="ar">
      <form noValidate onSubmit={save} onChange={event => {
        setSaved(false)
        setErrors({ ...errors, [event.target.name]: '', storage: '' })
      }}>
        <Link to={home(user)}>العودة إلى لوحة التبرعات ←</Link>
        <h1>ملفي الشخصي</h1>
        <p><bdi>{user.email}</bdi></p>
        <p>{donating ? 'أكمل بيانات الاستلام للمتابعة إلى إضافة التبرع.' : 'تُستخدم هذه البيانات تلقائيًا في التبرعات الجديدة فقط.'}</p>
        {fields.map(({ label, ...field }) => <React.Fragment key={field.name}>
          <label htmlFor={field.name}>{label}</label>
          <input {...field} id={field.name} required defaultValue={profile?.[field.name] || ''}
            aria-invalid={!!errors[field.name]} aria-describedby={field.name + '-error'} />
          <div className="field-error" id={field.name + '-error'} aria-live="polite">{errors[field.name]}</div>
        </React.Fragment>)}
        <MapPicker arabic value={point} onChange={value => { setPoint(value); setSaved(false) }} />
        {errors.storage && <p role="alert">{errors.storage}</p>}
        {saved && <p role="status">تم حفظ بياناتك.</p>}
        <button>{donating ? 'حفظ ومتابعة' : 'حفظ البيانات'}</button>
      </form>
      <p className="storage-note">تُحفظ بياناتك في هذا المتصفح فقط، ويمكن لأي شخص يستخدمه الاطلاع عليها.</p>
    </main>
  </div>
}
