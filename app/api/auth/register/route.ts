import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
  console.log("Register API called - REAL VERSION");
  
  try {
    const { name, email, password } = await request.json();
    

    if (!name || !email || !password) {
      return NextResponse.json(
        { 
          success: false,
          error: "Name, email, and password are required"
        },
        { status: 400 }
      );
    }
    
    if (password.length < 6) {
      return NextResponse.json(
        { 
          success: false,
          error: "Password must be at least 6 characters"
        },
        { status: 400 }
      );
    }
    
 
    const [existingUsers] = await pool.execute(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );
    
    if ((existingUsers as any[]).length > 0) {
      return NextResponse.json(
        { 
          success: false,
          error: "User with this email already exists"
        },
        { status: 409 }
      );
    }
    

    const hashedPassword = await bcrypt.hash(password, 10);
    

    const [result] = await pool.execute(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name, email, hashedPassword]
    );
    
    const userId = (result as any).insertId;
    

    const [users] = await pool.execute(
      "SELECT id, name, email, created_at FROM users WHERE id = ?",
      [userId]
    );
    
    const user = (users as any[])[0];
    

    const response = NextResponse.json({
      success: true,
      message: "Registration successful",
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
    console.error("Registration error:", error);
    return NextResponse.json(
      { 
        success: false,
        error: "Registration failed. Please try again."
      },
      { status: 500 }
    );
  }
}