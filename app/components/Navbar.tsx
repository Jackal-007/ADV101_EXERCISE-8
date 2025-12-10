'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { FaHome, FaSignInAlt, FaUserPlus, FaSignOutAlt, FaUser, FaBook } from 'react-icons/fa'

export default function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userName, setUserName] = useState('')
  const pathname = usePathname()
  const router = useRouter()
  
  useEffect(() => {

    const checkLoginStatus = () => {
      const name = localStorage.getItem('userName')
      const email = localStorage.getItem('userEmail')
      
      if (name && email) {
        setIsLoggedIn(true)
        setUserName(name)
      } else {
        setIsLoggedIn(false)
      }
    }
    
    checkLoginStatus()

    window.addEventListener('storage', checkLoginStatus)
    
    return () => {
      window.removeEventListener('storage', checkLoginStatus)
    }
  }, [])
  
  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      })
    } catch (error) {
      console.error('Logout error:', error)
    }
    
    localStorage.clear()
    setIsLoggedIn(false)
    router.push('/login')
  }
  
  return (
    <nav className="navbar">
      <Link href="/" className="logo">
        <FaBook size={24} />
        BookCollection
      </Link>
      
      <div className="nav-links">
        <Link 
          href="/" 
          className={`nav-link ${pathname === '/' ? 'active' : ''}`}
        >
          <FaHome /> Home
        </Link>
        
        {isLoggedIn ? (
          <>
            <Link 
              href="/dashboard"
              className={`nav-link ${pathname === '/dashboard' ? 'active' : ''}`}
            >
              Dashboard
            </Link>
            <span style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem',
              color: '#4f46e5',
              fontWeight: 'bold'
            }}>
              <FaUser /> {userName}
            </span>
            <button 
              onClick={handleLogout}
              className="logout-button"
              style={{ 
                padding: '0.5rem 1rem',
                marginLeft: '0.5rem'
              }}
            >
              <FaSignOutAlt /> Logout
            </button>
          </>
        ) : (
          <>
            <Link 
              href="/login"
              className={`nav-link ${pathname === '/login' ? 'active' : ''}`}
            >
              <FaSignInAlt /> Login
            </Link>
            <Link 
              href="/register"
              className={`nav-link ${pathname === '/register' ? 'active' : ''}`}
            >
              <FaUserPlus /> Register
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}