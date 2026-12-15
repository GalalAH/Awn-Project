// Demo only. Browser storage cannot enforce authorization.
const sessionKey = 'awn.session'
const accountsKey = 'awn.accounts'
export const demos = ['user@awn.test', 'second@awn.test', 'admin@awn.test']

export function currentUser() {
  const email = sessionStorage.getItem(sessionKey)
  return email && { email, admin: email === demos[2] }
}

export function home(user) {
  return user?.admin ? '/admin/dashboard' : '/dashboard'
}

export function logout() {
  sessionStorage.removeItem(sessionKey)
  window.location.replace('/login')
}

export async function signIn(email, password, register) {
  if (demos.includes(email)) {
    if (register || password !== 'AwnDemo1') return false
  } else {
    const accounts = JSON.parse(localStorage.getItem(accountsKey) || '[]')
    const account = accounts.find(entry => entry.email === email)
    if (register === Boolean(account)) return false
    const salt = account?.salt || crypto.randomUUID()
    const encode = value => new TextEncoder().encode(value)
    const key = await crypto.subtle.importKey('raw', encode(password), 'PBKDF2', false, ['deriveBits'])
    const bits = await crypto.subtle.deriveBits({
      name: 'PBKDF2', salt: encode(salt), iterations: 600000, hash: 'SHA-256'
    }, key, 256)
    const hash = btoa(String.fromCharCode(...new Uint8Array(bits)))
    if (register) {
      localStorage.setItem(accountsKey, JSON.stringify([...accounts, { email, salt, hash }]))
    } else if (account.hash !== hash) return false
  }
  sessionStorage.setItem(sessionKey, email)
  return true
}
