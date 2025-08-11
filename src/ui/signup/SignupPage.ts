export function SignupPage(): Response {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sign Up</n>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="min-h-screen flex items-center justify-center bg-gray-50">
  <form action="/authorize/password" method="POST" class="w-full max-w-lg p-8 bg-white rounded-2xl shadow-md">
    <h1 class="text-2xl font-semibold mb-6 text-center">Create Account</h1>
    <input type="hidden" name="mode" value="signup" />

    <label class="block mb-4">
      <span class="text-gray-700">Email</span>
      <input type="email" name="email" required
             class="mt-1 block w-full px-4 py-2 border rounded-lg focus:ring-green-500 focus:border-green-500" />
    </label>

    <label class="block mb-4 relative">
      <span class="text-gray-700">Password</span>
      <input type="password" id="password" name="password" required
             class="mt-1 block w-full px-4 py-2 border rounded-lg focus:ring-green-500 focus:border-green-500" 
             oninput="checkStrength()" />
      <div id="strength-bar" class="h-2 mt-2 w-full bg-gray-200 rounded"></div>
      <p id="strength-text" class="mt-2 text-sm text-gray-600">Use at least 8 characters with a mix of uppercase, lowercase, numbers, and symbols.</p>
    </label>

    <label class="block mb-6">
      <span class="text-gray-700">Confirm Password</span>
      <input type="password" name="confirmation" required
             class="mt-1 block w-full px-4 py-2 border rounded-lg focus:ring-green-500 focus:border-green-500" />
    </label>

    <button type="submit"
            class="w-full py-2 px-4 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition">
      Sign Up
    </button>

    <p class="mt-4 text-center text-sm text-gray-600">
      Already have an account? <a href="/login" class="text-green-600 hover:underline">Sign in</a>
    </p>
  </form>

  <script>
    function checkStrength() {
      const pw = document.getElementById('password').value;
      let score = 0;
      if (pw.length >= 8) score++;
      if (/[A-Z]/.test(pw)) score++;
      if (/[a-z]/.test(pw)) score++;
      if (/[0-9]/.test(pw)) score++;
      if (/[^A-Za-z0-9]/.test(pw)) score++;

      const bar = document.getElementById('strength-bar');
      const text = document.getElementById('strength-text');
      const pct = (score / 5) * 100;
      bar.style.width = pct + '%';
      bar.className = 'h-2 mt-2 rounded ' +
        (pct < 40 ? 'bg-red-500' : pct < 80 ? 'bg-yellow-400' : 'bg-green-500');
    }
  </script>
</body>
</html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html' } });
}
