import React, { useEffect, useRef, useState } from 'react'

export function mapLink(point) {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(point)
}

export default function MapPicker({ value, onChange, arabic = false }) {
  const container = useRef(null)
  const map = useRef(null)
  const initial = useRef(value)
  const change = useRef(onChange)
  change.current = onChange
  const [failed, setFailed] = useState(false)
  const label = arabic ? 'موقع الاستلام (اختياري)' : 'Your location (optional)'

  useEffect(() => {
    const L = window.L
    if (!L) return
    const point = initial.current
    const view = L.map(container.current, { scrollWheelZoom: false })
      .setView(point ? point.split(',').map(Number) : [30.0444, 31.2357], point ? 16 : 12)
    map.current = view
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).on('tileerror', () => setFailed(true)).addTo(view)
    view.on('click', event => {
      const { lat, lng } = event.latlng.wrap()
      change.current(lat.toFixed(6) + ',' + lng.toFixed(6))
    })
    const observer = new ResizeObserver(() => view.invalidateSize())
    observer.observe(container.current)
    return () => {
      observer.disconnect()
      view.remove()
      map.current = null
    }
  }, [])

  useEffect(() => {
    if (!map.current || !value) return
    const marker = window.L.circleMarker(value.split(',').map(Number), {
      radius: 10, color: 'white', weight: 3, fillColor: '#08794e', fillOpacity: 1
    }).addTo(map.current)
    return () => marker.remove()
  }, [value])

  return <section className="mb-3" aria-label={label}>
    <strong>{label}</strong>
    <div className="small text-secondary mb-2">
      {arabic ? 'اضغط على الخريطة لتحديد الموقع أو تغييره.' : 'Click or tap the map to place or move the pin.'}
    </div>
    {window.L && <div ref={container} dir="ltr" className="rounded-3 border"
      style={{ height: 270, isolation: 'isolate', cursor: 'crosshair' }} aria-label={label} />}
    {(!window.L || failed) && <div role="alert" className="small text-danger">
      {arabic ? 'تعذّر تحميل الخريطة بالكامل. يمكنك المتابعة بدونها.' : 'Map unavailable or incomplete. You can continue without it.'}
    </div>}
    <div className="d-flex flex-wrap gap-2 align-items-center mt-2">
      {window.L && <button type="button" className="btn btn-sm btn-outline-success" onClick={() => {
        const { lat, lng } = map.current.getCenter().wrap()
        onChange(lat.toFixed(6) + ',' + lng.toFixed(6))
      }}>{arabic ? 'تحديد مركز الخريطة' : 'Select map center'}</button>}
      {value && <>
        <a dir="ltr" className="small" href={mapLink(value)} target="_blank" rel="noreferrer">{value}</a>
        <button type="button" className="btn btn-sm btn-light" onClick={() => onChange('')}>
          {arabic ? 'إزالة الموقع' : 'Clear pin'}
        </button>
      </>}
    </div>
  </section>
}
