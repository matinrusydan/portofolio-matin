import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { withCors } from '@/lib/cors'
import { ADMIN_SESSION_COOKIE, ADMIN_SESSION_MAX_AGE, createAdminSessionToken } from '@/lib/admin-auth'
import { prisma } from '@/lib/prisma'
import { verifyPassword } from '@/lib/password'

export const POST = withCors(async (request: NextRequest) => {
  try {
    const { username, password } = await request.json()

    // Validate input
    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username and password are required' },
        { status: 400 }
      )
    }

    // Cek credentials dari database (DB-backed auth)
    const admin = await prisma.adminAccount.findUnique({
      where: { username },
    })

    // Jika admin tidak ditemukan atau password salah, berikan response yang sama
    // untuk mencegah username enumeration attack
    if (!admin || !(await verifyPassword(password, admin.passwordHash))) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      )
    }

    const sessionToken = await createAdminSessionToken()

    // Set cookie
    const cookieStore = await cookies()
    cookieStore.set(ADMIN_SESSION_COOKIE, sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: ADMIN_SESSION_MAX_AGE,
      path: '/',
    })

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Login error:', error)
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        message: error?.message || String(error),
        stack: error?.stack
      },
      { status: 500 }
    )
  }
})
