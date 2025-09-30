import { defineMiddleware } from 'astro:middleware';

export const onRequest = defineMiddleware(async (context, next) => {
  // Handle login response and set cookie
  if (context.request.method === 'POST' && context.url.pathname === '/api/login') {
    const response = await next();

    // If login was successful and contains a token, set it as a cookie
    if (response.status === 200) {
      try {
        const data = await response.clone().json();
        if (data.token) {
          // Set secure httpOnly cookie for the token
          response.headers.set(
            'Set-Cookie',
            `auth_token=${data.token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${7 * 24 * 60 * 60}` // 7 days
          );
        }
      } catch (error) {
        console.error('Error processing login response:', error);
      }
    }

    return response;
  }

  // Only run auth checks on server-rendered pages
  // Skip for prerendered pages to avoid hydration issues
  try {
    // For other requests, check if user is authenticated
    const token = context.cookies.get('auth_token')?.value;

    // Add token to context for use in pages/components
    context.locals.token = token;
    context.locals.isAuthenticated = !!token;

    // Protect certain routes (optional)
    const protectedRoutes = ['/dashboard', '/profile', '/admin'];
    const isProtectedRoute = protectedRoutes.some(route =>
      context.url.pathname.startsWith(route)
    );

    if (isProtectedRoute && !token) {
      return context.redirect('/login');
    }
  } catch (error) {
    // If we can't access cookies (e.g., on prerendered pages), continue without auth checks
    console.warn('Auth middleware skipped due to prerendering:', error.message);
  }

  return next();
});