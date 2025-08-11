// worker/auth-config.ts

import { Subject } from '@openauthjs/openauth'
import { Context } from 'hono'

// 1️⃣ Define your “subject” schema (how we map a DB row → what OpenAuth cares about)
export const subjects: Subject = {
  // pick the field on your user record that becomes `sub` in the token
  getId: (user) => user.id.toString(),
  getEmail: (user) => user.email,
}

// 2️⃣ Define your callbacks (createUser, verifyPassword, etc.)
export const callbacks = {
  // Called on signup: you get email & password, return your new user object
  async createUser({ email, password }) {
    // e.g. INSERT into D1 or KV:
    const res = await DB.prepare(`INSERT INTO users (email, hash) VALUES (?, ?)`)
                       .bind(email, await hashPassword(password))
                       .run()
    return { id: res.lastInsertRowid!, email }
  },

  // Called on login: given email & password, return the user object or throw
  async verifyUser({ email, password }) {
    const row = await DB.prepare(`SELECT id,email,hash FROM users WHERE email = ?`)
                       .bind(email)
                       .first<{ id: number; email: string; hash: string }>()
    if (!row || !(await checkPassword(password, row.hash))) {
      throw new Error('Invalid credentials')
    }
    return { id: row.id, email: row.email }
  },

  // (optional) Called on logout, error, etc.
}
