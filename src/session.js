const url = process.env.REACT_APP_SUPABASE_URL
const apikey = process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY
let user = null
let token = sessionStorage.getItem('awn.access')

async function request(path, body, method = body ? 'POST' : 'GET') {
  if (!url || !apikey) throw Error('Missing Supabase configuration')
  const response = await fetch(url + path, {
    method, headers: { apikey, 'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...(method === 'PATCH' ? { Prefer: 'return=representation' } : {}) },
    body: JSON.stringify(body)
  })
  if (!response.ok) {
    if (response.status === 401 && user) logout()
    throw Error('Request failed')
  }
  return response.status === 201 || response.status === 204 ? null : response.json()
}

export async function restore() {
  if (!token) return
  try {
    const { email } = await request('/auth/v1/user')
    const admin = await request('/rest/v1/rpc/is_awn_admin', {})
    user = { email, admin }
  } catch {
    token = null
    sessionStorage.removeItem('awn.access')
  }
}

export function currentUser() { return user }
export function home(account) { return account?.admin ? '/admin/dashboard' : '/dashboard' }
export function logout() {
  sessionStorage.removeItem('awn.access')
  window.location.replace('/login')
}

export function strong(password) {
  return password.length >= 8 && /[a-z]/.test(password) && /[A-Z]/.test(password) &&
    /[!-/:-@[-`{-~]/.test(password)
}

export async function signIn(email, password, register) {
  if (register && !strong(password)) return false
  const path = register ? 'signup' : 'token?grant_type=password'
  const result = await request('/auth/v1/' + path, { email, password })
  if (!result.access_token) return register ? 'confirm' : false
  token = result.access_token
  sessionStorage.setItem('awn.access', token)
  await restore()
  return !!user
}

export async function getDonations(admin) {
  const rows = []
  const scope = admin ? '' : '&owner_id=eq.' + (await request('/auth/v1/user')).id
  while (true) {
    const batch = await request('/rest/v1/donations?order=created_at.desc,id.desc&limit=500&offset=' + rows.length + scope)
    if (!batch.length) return rows
    rows.push(...batch)
  }
}

export function addDonation(data) {
  return request('/rest/v1/donations', data)
}

export async function updateStatus(id, status) {
  const rows = await request('/rest/v1/donations?id=eq.' + encodeURIComponent(id), { status }, 'PATCH')
  if (rows.length !== 1) throw Error('Update failed')
}
