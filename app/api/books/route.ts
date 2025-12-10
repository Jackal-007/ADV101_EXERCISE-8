import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get('userId')?.value;

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const [books] = await pool.execute(
      'SELECT * FROM books WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    return NextResponse.json({ books });
  } catch (error) {
    console.error('Get books error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get('userId')?.value;

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { title, author, genre, status, rating, notes } = await request.json();

    if (!title || !author) {
      return NextResponse.json(
        { error: 'Title and author are required' },
        { status: 400 }
      );
    }

    const [result] = await pool.execute(
      'INSERT INTO books (user_id, title, author, genre, status, rating, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [userId, title, author, genre || null, status || 'to-read', rating || null, notes || null]
    );

    return NextResponse.json(
      { 
        message: 'Book added successfully', 
        bookId: (result as any).insertId 
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Add book error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get('userId')?.value;

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id, ...updates } = await request.json();

    if (!id) {
      return NextResponse.json(
        { error: 'Book ID is required' },
        { status: 400 }
      );
    }


    const [currentBooks] = await pool.execute(
      'SELECT * FROM books WHERE id = ? AND user_id = ?',
      [id, userId]
    );

    if ((currentBooks as any[]).length === 0) {
      return NextResponse.json(
        { error: 'Book not found' },
        { status: 404 }
      );
    }


    const fields = [];
    const values = [];
    
    if (updates.title !== undefined) {
      fields.push('title = ?');
      values.push(updates.title);
    }
    
    if (updates.author !== undefined) {
      fields.push('author = ?');
      values.push(updates.author);
    }
    
    if (updates.genre !== undefined) {
      fields.push('genre = ?');
      values.push(updates.genre === '' ? null : updates.genre);
    }
    
    if (updates.status !== undefined) {
      fields.push('status = ?');
      values.push(updates.status);
    }
    
    if (updates.rating !== undefined) {
      fields.push('rating = ?');
      values.push(updates.rating === '' ? null : updates.rating);
    }
    
    if (updates.notes !== undefined) {
      fields.push('notes = ?');
      values.push(updates.notes === '' ? null : updates.notes);
    }


    if (fields.length === 0) {
      return NextResponse.json(
        { error: 'No fields to update' },
        { status: 400 }
      );
    }


    values.push(id, userId);

    const query = `UPDATE books SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`;
    
    await pool.execute(query, values);

    return NextResponse.json({ 
      message: 'Book updated successfully',
      updatedFields: Object.keys(updates).filter(key => key !== 'id')
    });
    
  } catch (error: any) {
    console.error('Update book error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get('userId')?.value;

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const bookId = searchParams.get('id');

    await pool.execute(
      'DELETE FROM books WHERE id = ? AND user_id = ?',
      [bookId, userId]
    );

    return NextResponse.json({ message: 'Book deleted successfully' });
  } catch (error) {
    console.error('Delete book error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}