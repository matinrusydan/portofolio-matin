import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { withCors } from '@/lib/cors'
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from '@/lib/admin-auth'

export const GET = withCors(async (request: NextRequest) => {
  try {
    const cookieStore = await cookies()
    const adminSession = cookieStore.get(ADMIN_SESSION_COOKIE)

    if (!(await verifyAdminSessionToken(adminSession?.value))) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    return NextResponse.json({ authenticated: true })
  } catch (error) {
    console.error('Auth check error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
})
