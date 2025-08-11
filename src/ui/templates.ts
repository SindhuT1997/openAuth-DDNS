export const loginTemplate = (error?: string) => `<!DOCTYPE html>
<html>
<head>
    <title>My App - Login</title>
    <style>
        /* Your custom styles here */
        body { font-family: Arial, sans-serif; background: #f5f5f5; }
        .auth-box { background: white; padding: 2rem; border-radius: 8px; }
    </style>
</head>
<body>
    <div class="auth-box">
        <h1>Welcome Back!</h1>
        ${error ? `<div class="error">${error}</div>` : ''}
        <form method="POST" action="/password/login">
            <input type="email" name="email" placeholder="Email" required>
            <input type="password" name="password" placeholder="Password" required>
            <button type="submit">Sign In</button>
        </form>
        <a href="/password/register">Create account</a>
    </div>
</body>
</html>`;

export const registerTemplate = (error?: string) => `<!DOCTYPE html>
<html>
<head>
    <title>My App - Sign Up</title>
    <style>
        /* Same styling as login */
    </style>
</head>
<body>
    <div class="auth-box">
        <h1>Join Us</h1>
        ${error ? `<div class="error">${error}</div>` : ''}
        <form method="POST" action="/password/register">
            <input type="email" name="email" placeholder="Email" required>
            <input type="password" name="password" placeholder="Password" required>
            <button type="submit">Create Account</button>
        </form>
        <a href="/password/login">Already have an account?</a>
    </div>
</body>
</html>`;