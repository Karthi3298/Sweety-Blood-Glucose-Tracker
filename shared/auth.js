export function accountError({ name, email, password }, registering) {
  if (registering && (typeof name !== 'string' || !name.trim() || name.includes('\0'))) {
    return { field: 'name', message: 'Enter your name.' }
  }
  if (typeof email !== 'string' || !/^[^\s@\0]+@[^\s@\0]+\.[^\s@\0]+$/.test(email.trim())) {
    return { field: 'email', message: 'Enter a valid email address.' }
  }
  if (typeof password !== 'string' || !password) {
    return { field: 'password', message: 'Enter your password.' }
  }
  if ([...password].length < 8 || new TextEncoder().encode(password).length > 72) {
    return { field: 'password', message: 'Use at least 8 characters and at most 72 UTF-8 bytes.' }
  }
}
