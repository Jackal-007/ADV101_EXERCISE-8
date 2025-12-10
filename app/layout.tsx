'use client'

import { Inter } from 'next/font/google'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  
  const showNavbar = pathname !== '/dashboard'
  
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="container">
          {showNavbar && (
            <nav className="navbar">
              <Link href="/" className="logo">BookCollection</Link>
              <div className="nav-links">
                <Link href="/" className="nav-link">Home</Link>
                <Link href="/login" className="nav-link">Login</Link>
                <Link href="/register" className="nav-link">Register</Link>
              </div>
            </nav>
          )}
          
          {children}
        </div>
      </body>
    </html>
  )
}