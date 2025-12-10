import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  console.log('✅ Login API called - REAL VERSION');
  
  try {
    const { email, password } = await request.json();
    

    if (!email || !password) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Email and password are required'
        },
        { status: 400 }
      );
    }
    

    const [users] = await pool.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    
    const userList = users as any[];
    
    if (userList.length === 0) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Invalid email or password'
        },
        { status: 401 }
      );
    }
    
    const user = userList[0];
    

    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Invalid email or password'
        },
        { status: 401 }
      );
    }
    

    const response = NextResponse.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        created_at: user.created_at
      }
    });
    

    response.cookies.set({
      name: 'userId',
      value: user.id.toString(),
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24 * 7 
    });
    
    return response;
    
  } catch (error: any) {
    console.error('❌ Login error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Login failed'
      },
      { status: 500 }
    );
  }
}