import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware() {
  return NextResponse.next();
}

// Only run this middleware on relevant paths
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
