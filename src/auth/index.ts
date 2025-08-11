import { Hono } from 'hono'
import { issuer } from "@openauthjs/openauth"
import { CloudflareStorage } from "@openauthjs/openauth/storage/cloudflare"
import { PasswordProvider } from "@openauthjs/openauth/provider/password"
import { PasswordUI } from "@openauthjs/openauth/ui/password"
import { object, string } from "valibot"

// 1. Define proper environment types
interface Env {
  AUTH_STORAGE: KVNamespace
  AUTH_DB: D1Database
}

// 2. Create subjects schema
const subjects = {
  user: object({
    id: string(),
    email: string()
  })
}

// 3. Create auth middleware (not router)
const authMiddleware = issuer<Env>({
  storage: CloudflareKvStorage({
    namespace: (c) => c.env.AUTH_STORAGE
  }),
  subjects,
  providers: {
    password: PasswordProvider(
      PasswordUI({
        sendCode: async (email, code) => {
          console.log(`Verification code: ${code}`)
        }
      })
    )
  },
  success: async (ctx, value) => {
    return Response.redirect(new URL('/dashboard', ctx.req.url))
  }
})

// 4. Create Hono instance with proper typing
const app = new Hono<{ Bindings: Env }>()

// 5. Apply middleware correctly
app.use('*', async (c, next) => {
  return authMiddleware(c.env, c.req.raw, c.executionCtx)
    .then(response => {
      if (response) return new Response(response.body, response)
      return next()
    })
})

// 6. Add your routes
app.get('/login', (c) => c.render(<LoginPage />))
app.get('/dashboard', (c) => c.render(<DashboardPage />))

export default app