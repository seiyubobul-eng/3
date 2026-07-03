import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const { pathname } = request.nextUrl;

  // Define which paths require authentication
  const isProtectedPage = 
    pathname.startsWith('/dashboard') || 
    pathname.startsWith('/admin') || 
    pathname.startsWith('/settings');

  const isProtectedApi = 
    pathname.startsWith('/api/admin') ||
    pathname.startsWith('/api/upload') ||
    pathname.startsWith('/api/delete') ||
    pathname.startsWith('/api/manage') ||
    pathname.startsWith('/api/file/upload') ||
    pathname.startsWith('/api/file/upload-chunk');

  // If a protected page route is accessed without a token, redirect to login
  if (isProtectedPage && !token) {
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  // If a protected API route is accessed without a token, block it early with 401
  if (isProtectedApi && !token) {
    return new NextResponse(
      JSON.stringify({ success: false, error: 'Unauthorized' }),
      { 
        status: 401, 
        headers: { 'Content-Type': 'application/json' } 
      }
    );
  }

  return NextResponse.next();
}

// Config to optimize middleware matching performance
export const config = {
  matcher: [
    '/dashboard/:path*',
    '/admin/:path*',
    '/settings/:path*',
    '/api/admin/:path*',
    '/api/upload/:path*',
    '/api/delete/:path*',
    '/api/manage/:path*',
    '/api/file/upload/:path*',
    '/api/file/upload-chunk/:path*',
  ],
};
