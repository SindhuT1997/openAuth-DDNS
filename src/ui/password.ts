// ui/password.ts
import { loginTemplate, registerTemplate } from './templates';

export class CustomPasswordUI {
  async login(request: Request): Promise<Response> {
    if (request.method === 'GET') {
      return new Response(loginTemplate(), {
        headers: { 'Content-Type': 'text/html' },
      });
    }
    
    // POST handling is done by OpenAuth, we just need to return the UI
    return new Response(loginTemplate(), {
      headers: { 'Content-Type': 'text/html' },
    });
  }

  async register(request: Request): Promise<Response> {
    if (request.method === 'GET') {
      return new Response(registerTemplate(), {
        headers: { 'Content-Type': 'text/html' },
      });
    }
    
    return new Response(registerTemplate(), {
      headers: { 'Content-Type': 'text/html' },
    });
  }

  async verify(request: Request): Promise<Response> {
    // Implement your verification page UI
    return new Response('Verification page', {
      headers: { 'Content-Type': 'text/html' },
    });
  }
}