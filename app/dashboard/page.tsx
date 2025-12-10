'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { FaBook, FaSignOutAlt, FaStar, FaCalendarAlt, FaChartBar, FaPlus, FaEdit, FaTrash } from 'react-icons/fa'

interface Book {
  id: number
  title: string
  author: string
  genre: string
  status: string
  rating: number | null
  notes: string | null
}

export default function DashboardPage() {
  const router = useRouter()
  const [userName, setUserName] = useState('')
  const [userEmail, setUserEmail] = useState('')
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddBook, setShowAddBook] = useState(false)
  const [newBook, setNewBook] = useState({
    title: '',
    author: '',
    genre: '',
    status: 'to-read' as const,
    rating: '',
    notes: ''
  })

  useEffect(() => {
    checkAuthAndFetchBooks()
  }, [])

  const checkAuthAndFetchBooks = async () => {
    try {

      const name = localStorage.getItem('userName')
      const email = localStorage.getItem('userEmail')
      
      if (!name || !email) {
        console.log('No user data found, redirecting to login')
        router.push('/login')
        return
      }
      
      setUserName(name)
      setUserEmail(email)
      

      const response = await fetch('/api/books', {
        credentials: 'include'
      })
      
      console.log('Books API response status:', response.status)
      
      if (response.status === 401) {
        console.log('Unauthorized, redirecting to login')
        router.push('/login')
        return
      }
      
      if (!response.ok) {
        const errorText = await response.text()
        console.error('Failed to fetch books:', errorText)
        throw new Error('Failed to fetch books')
      }
      
      const data = await response.json()
      console.log('Books data received:', data)
      setBooks(data.books || [])
      
    } catch (error) {
      console.error('Error in checkAuthAndFetchBooks:', error)
   
      setBooks([])
    } finally {
      setLoading(false)
    }
  }

  const handleEditBook = async (bookId: number, updatedData: Partial<Book>) => {
    try {
      const response = await fetch(`/api/books`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ id: bookId, ...updatedData })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update book');
      }


      await checkAuthAndFetchBooks();
      alert('Book updated successfully!');
    } catch (error: any) {
      alert(error.message || 'Failed to update book');
    }
  };

  const handleDeleteBook = async (bookId: number) => {
    if (!confirm('Are you sure you want to delete this book?')) {
      return;
    }

    try {
      const response = await fetch(`/api/books?id=${bookId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete book');
      }


      await checkAuthAndFetchBooks();
      alert('Book deleted successfully!');
    } catch (error: any) {
      alert(error.message || 'Failed to delete book');
    }
  };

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
    router.push('/login')
  }

  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const response = await fetch('/api/books', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          title: newBook.title,
          author: newBook.author,
          genre: newBook.genre || undefined,
          status: newBook.status,
          rating: newBook.rating ? parseInt(newBook.rating) : undefined,
          notes: newBook.notes || undefined
        })
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to add book')
      }


      setNewBook({
        title: '',
        author: '',
        genre: '',
        status: 'to-read',
        rating: '',
        notes: ''
      })
      setShowAddBook(false)
      

      await checkAuthAndFetchBooks()
      
      alert('Book added successfully!')
    } catch (error: any) {
      alert(error.message || 'Failed to add book')
    }
  }

  const stats = {
    totalBooks: books.length,
    favorites: books.filter(book => book.rating === 5).length,
    completed: books.filter(book => book.status === 'completed').length,
    pagesRead: books.filter(book => book.status === 'completed').length * 300 // Estimate
  }

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="welcome-message">
          <h1>Loading...</h1>
        </div>
      </div>
    )
  }

  return (
    <div className="dashboard-container">
      <div className="welcome-message">
        <h1>Welcome back, {userName}!</h1>
        <p>Email: {userEmail}</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', alignItems: 'center' }}>
        <h2>Your Book Collection</h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button onClick={() => setShowAddBook(true)} className="auth-button" style={{ padding: '0.75rem 1.5rem' }}>
            <FaPlus /> Add Book
          </button>
          <button onClick={handleLogout} className="logout-button">
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </div>

      {showAddBook && (
        <div style={{ 
          background: '#f9fafb', 
          padding: '1.5rem', 
          borderRadius: '10px', 
          marginBottom: '2rem' 
        }}>
          <h3 style={{ marginBottom: '1rem' }}>Add New Book</h3>
          <form onSubmit={handleAddBook}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  value={newBook.title}
                  onChange={(e) => setNewBook({...newBook, title: e.target.value})}
                  placeholder="Book title"
                  required
                />
              </div>
              <div className="form-group">
                <label>Author *</label>
                <input
                  type="text"
                  value={newBook.author}
                  onChange={(e) => setNewBook({...newBook, author: e.target.value})}
                  placeholder="Author name"
                  required
                />
              </div>
              <div className="form-group">
                <label>Genre</label>
                <input
                  type="text"
                  value={newBook.genre}
                  onChange={(e) => setNewBook({...newBook, genre: e.target.value})}
                  placeholder="e.g., Fiction, Science"
                />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select
                  value={newBook.status}
                  onChange={(e) => setNewBook({...newBook, status: e.target.value as any})}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: '2px solid #e5e7eb' }}
                >
                  <option value="to-read">To Read</option>
                  <option value="reading">Reading</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <div className="form-group">
                <label>Rating (1-5)</label>
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={newBook.rating}
                  onChange={(e) => setNewBook({...newBook, rating: e.target.value})}
                  placeholder="1-5"
                />
              </div>
            </div>
            <div className="form-group">
              <label>Notes</label>
              <textarea
                value={newBook.notes}
                onChange={(e) => setNewBook({...newBook, notes: e.target.value})}
                placeholder="Your thoughts about the book"
                rows={3}
                style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: '2px solid #e5e7eb' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <button type="submit" className="auth-button" style={{ padding: '0.75rem 1.5rem' }}>
                Add Book
              </button>
              <button 
                type="button" 
                onClick={() => setShowAddBook(false)}
                className="logout-button"
                style={{ background: '#6b7280' }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="dashboard-grid">
        <div className="dashboard-card">
          <FaBook size={24} style={{ marginBottom: '1rem', color: '#4f46e5' }} />
          <h3>Total Books</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#4f46e5' }}>{stats.totalBooks}</p>
          <p>Books in your collection</p>
        </div>

        <div className="dashboard-card">
          <FaStar size={24} style={{ marginBottom: '1rem', color: '#f59e0b' }} />
          <h3>Favorites</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f59e0b' }}>{stats.favorites}</p>
          <p>Books rated 5 stars</p>
        </div>

        <div className="dashboard-card">
          <FaCalendarAlt size={24} style={{ marginBottom: '1rem', color: '#10b981' }} />
          <h3>Completed</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>{stats.completed}</p>
          <p>Books finished reading</p>
        </div>

        <div className="dashboard-card">
          <FaChartBar size={24} style={{ marginBottom: '1rem', color: '#8b5cf6' }} />
          <h3>Pages Read</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#8b5cf6' }}>{stats.pagesRead}</p>
          <p>Estimated pages read</p>
        </div>
      </div>

      <div style={{ marginTop: '3rem' }}>
        <h3>Your Books ({books.length})</h3>
        {books.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
            No books yet. Click "Add Book" to start your collection!
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
            {books.map((book) => (
              <div 
                key={book.id} 
                style={{ 
                  background: '#f9fafb', 
                  padding: '1rem', 
                  borderRadius: '10px',
                  borderLeft: `4px solid ${
                    book.status === 'completed' ? '#10b981' : 
                    book.status === 'reading' ? '#f59e0b' : '#6b7280'
                  }`
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h4 style={{ margin: 0 }}>{book.title}</h4>
                    <p style={{ margin: '0.25rem 0', color: '#6b7280' }}>by {book.author}</p>
                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.875rem', flexWrap: 'wrap' }}>
                      <span>Genre: {book.genre || 'N/A'}</span>
                      <span>Status: <strong>{book.status}</strong></span>
                      <span>Rating: {book.rating ? '★'.repeat(book.rating) : 'Not rated'}</span>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '0.5rem', marginLeft: '1rem' }}>
                    <button
                      onClick={() => {
                        const newStatus = prompt(
                          'Enter new status (to-read, reading, completed):', 
                          book.status
                        );
                        if (newStatus && ['to-read', 'reading', 'completed'].includes(newStatus)) {
                          handleEditBook(book.id, { status: newStatus as any });
                        }
                      }}
                      style={{
                        background: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        padding: '0.5rem',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem'
                      }}
                      title="Edit Status"
                    >
                      <FaEdit /> Edit
                    </button>
                    
                    <button
                      onClick={() => handleDeleteBook(book.id)}
                      style={{
                        background: '#ef4444',
                        color: 'white',
                        border: 'none',
                        padding: '0.5rem',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem'
                      }}
                      title="Delete Book"
                    >
                      <FaTrash /> Delete
                    </button>
                  </div>
                </div>
                
                {book.notes && (
                  <p style={{ marginTop: '0.5rem', fontStyle: 'italic' }}>"{book.notes}"</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}