import { issuer } from "@openauthjs/openauth";
import { CloudflareStorage } from "@openauthjs/openauth/storage/cloudflare";
import { PasswordProvider } from "@openauthjs/openauth/provider/password";
import { PasswordUI } from "@openauthjs/openauth/ui/password";
import { createSubjects } from "@openauthjs/openauth/subject";
import { object, string } from "valibot";
import { renderDashboard } from "./dashboard";
// This value should be shared between the OpenAuth server Worker and other
// client Workers that you connect to it, so the types and schema validation are
// consistent.
const subjects = createSubjects({
  user: object({
    id: string(),
  }),
});

export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext) {
    // This top section is just for demo purposes. In a real setup another
    // application would redirect the user to this Worker to be authenticated,
    // and after signing in or registering the user would be redirected back to
    // the application they came from. In our demo setup there is no other
    // application, so this Worker needs to do the initial redirect and handle
    // the callback redirect on completion.
    const url = new URL(request.url);
    if (url.pathname === "/") {
      url.searchParams.set("redirect_uri", url.origin + "/callback");
      console.log(`Redirecting  11 ${url}`);
      url.searchParams.set("client_id", "your-client-id");
      console.log(`Redirecting to OpenAuth UI at 22 ${url}`);
      url.searchParams.set("response_type", "code");
      console.log(`Redirecting to OpenAuth UI at 33 ${url}`);
      url.pathname = "/authorize";
      console.log(`Redirecting to OpenAuth UI at 44 ${url}`);
      console.log(`OpenAuth UI at ${url.toString()}`);
      return Response.redirect(url.toString());
    } else if (url.pathname === "/callback") {
      return Response.json({
        message: "OAuth flow complete!",
        params: Object.fromEntries(url.searchParams.entries()),
      });
    } else if (url.pathname === "/logout" && request.method === "POST") {
      return new Response("Logged out", {
        status: 302,
        headers: {
          "Set-Cookie": "openauth_session=deleted; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;",
          "Location": "/",
        },
      });
    }

    // The real OpenAuth server code starts here:
    return issuer({
      storage: CloudflareStorage({
        namespace: env.AUTH_STORAGE,
      }),
      subjects,
      providers: {
        password: PasswordProvider(
          PasswordUI({
            validatePassword: (password: string) => {
              // Minimum 8 characters, at least one letter, one number, and one special character
              const regex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/;
              if (!regex.test(password)) {
                return "Password must be at least 8 characters and include a letter, a number, and a special character.";
              }
            },
             sendCode: async (email, code) => {
              // This is where you would email the verification code to the
              // user, e.g. using Resend:
              // https://resend.com/docs/send-with-cloudflare-workers
              console.log(`Sending code ${code} to ${email}`);
            },
            copy: {
              input_code: "Code (check Worker logs)",
            },
            
          }),
        ),
      },
      theme: {
        title: "RajiTax",
        primary: "#c06cb2ff",
        favicon: "https://workers.cloudflare.com//favicon.ico",
        logo: {
          dark: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTrZDZc0Zy-4uOGXd5dhkDOxmzpAYhopD7NzcnhbZBXSeCAdXStEthQc_taB7UBH-uLmB8&usqp=CAU",
          light:
            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTrZDZc0Zy-4uOGXd5dhkDOxmzpAYhopD7NzcnhbZBXSeCAdXStEthQc_taB7UBH-uLmB8&usqp=CAU",
        },
      },
      success: async (ctx, value) => {
        const userId = await getOrCreateUser(env, value.email);
        return renderDashboard(value.email);
      },
    }).fetch(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;

async function getOrCreateUser(env: Env, email: string): Promise<string> {
  const result = await env.AUTH_DB.prepare(
    `
		INSERT INTO user (email)
		VALUES (?)
		ON CONFLICT (email) DO UPDATE SET email = email
		RETURNING id;
		`,
  )
    .bind(email)
    .first<{ id: string }>();
  if (!result) {
    throw new Error(`Unable to process user: ${email}`);
  }
  console.log(`Found or created user ${result.id} with email ${email}`);
  return result.id;
}
// worker/index.ts
// import { issuer } from '@openauthjs/openauth'
// import { CloudflareStorage } from '@openauthjs/openauth/storage/cloudflare'
// import { PasswordProvider } from '@openauthjs/openauth/provider/password'
// import { LoginPage } from './ui/login/LoginPage'
// import { SignupPage } from './ui/signup/SignupPage'
// // import { subjects, callbacks } from './auth-config'

// const authApp = issuer({
//   storage: CloudflareStorage({ namespace: env.AUTH_STORAGE }),
//   subjects,
//   providers: {
//     password: PasswordProvider(
//       { loginPath: '/authorize/password', signupPath: '/authorize/password' },
//       callbacks
//     ),
//   },
// })

// export default {
//   async fetch(request: Request, env: any, ctx: any) {
//     const url = new URL(request.url)

//     if (request.method === 'GET' && url.pathname === '/login') {
//       return LoginPage()
//     }
//     if (request.method === 'GET' && url.pathname === '/signup') {
//       return SignupPage()
//     }

//     // Delegate everything else to the Hono app:
//     return authApp.fetch(request, env, ctx)
//   }
// }
