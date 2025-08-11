// import type { FC } from 'hono/jsx';

// const LoginPage: FC = () => {
//     return(
//   <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
//     <div className="sm:mx-auto sm:w-full sm:max-w-md">
//       <img
//         className="mx-auto h-12 w-auto"
//         src="/assets/images/logo.png"
//         alt="Company Logo"
//       />
//       <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">
//         Sign in to your account
//       </h2>
//     </div>

//     <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
//       <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
//         <form className="space-y-6" action="/auth/login" method="POST">
//           <div>
//             <label htmlFor="email" className="block text-sm font-medium text-gray-700">
//               Email address
//             </label>
//             <div className="mt-1">
//               <input
//                 id="email"
//                 name="email"
//                 type="email"
//                 autoComplete="email"
//                 required
//                 className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
//               />
//             </div>
//           </div>

//           <div>
//             <label htmlFor="password" className="block text-sm font-medium text-gray-700">
//               Password
//             </label>
//             <div className="mt-1">
//               <input
//                 id="password"
//                 name="password"
//                 type="password"
//                 autoComplete="current-password"
//                 required
//                 className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
//               />
//             </div>
//           </div>

//           <div>
//             <button
//               type="submit"
//               className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
//             >
//               Sign in
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   </div>
//     )
// }
// export default LoginPage;


// import { h } from 'hono/jsx';

export function LoginPage(): Response {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sign In</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="min-h-screen flex items-center justify-center bg-gray-100">
  <form action="/authorize/password" method="POST" class="w-full max-w-md p-8 bg-white rounded-2xl shadow-lg">
    <h1 class="text-2xl font-semibold mb-6 text-center">Welcome Back</h1>
    <label class="block mb-4">
      <span class="text-gray-700">Email</span>
      <input type="email" name="email" required
             class="mt-1 block w-full px-4 py-2 border rounded-lg focus:ring-blue-500 focus:border-blue-500" />
    </label>

    <label class="block mb-6">
      <span class="text-gray-700">Password</span>
      <input type="password" name="password" required
             class="mt-1 block w-full px-4 py-2 border rounded-lg focus:ring-blue-500 focus:border-blue-500" />
    </label>

    <button type="submit"
            class="w-full py-2 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition">
      Sign In
    </button>

    <p class="mt-4 text-center text-sm text-gray-600">
      Don't have an account? <a href="/signup" class="text-blue-600 hover:underline">Sign up</a>
    </p>
  </form>
</body>
</html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html' } });
}
