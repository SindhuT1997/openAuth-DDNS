import { loginTemplate, registerTemplate } from "./ui/templates";

export async function handleAuthUI(request: Request): Promise<Response | null> {
    const url = new URL(request.url);
    
    // Intercept OpenAuth's default UI routes
    if (url.pathname === "/password/login") {
        return new Response(loginTemplate(), {
            headers: { "Content-Type": "text/html" }
        });
    }
    
    if (url.pathname === "/password/register") {
        return new Response(registerTemplate(), {
            headers: { "Content-Type": "text/html" }
        });
    }
    
    return null;
}