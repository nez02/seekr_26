import pkg from 'pg';
const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Test connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('PostgreSQL connection error:', err.message);
  } else {
    console.log('PostgreSQL connected successfully');
  }
});

// Initialize database schema
async function initDB() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS threads (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id TEXT NOT NULL,
        title TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS messages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        thread_id UUID REFERENCES threads(id) ON DELETE CASCADE,
        role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
        content TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_threads_user_id ON threads(user_id);
      CREATE INDEX IF NOT EXISTS idx_threads_updated_at ON threads(updated_at DESC);
      CREATE INDEX IF NOT EXISTS idx_messages_thread_id ON messages(thread_id);
      CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at);
    `);
    console.log('Database schema initialized');
  } catch (error) {
    console.error('Error initializing database:', error.message);
  } finally {
    client.release();
  }
}

// Initialize on module load
initDB().catch(console.error);

// Thread operations
export async function createThread(userId, title = 'New Chat') {
  const client = await pool.connect();
  try {
    const result = await client.query(
      `INSERT INTO threads (user_id, title, created_at, updated_at)
       VALUES ($1, $2, NOW(), NOW())
       RETURNING *`,
      [userId, title]
    );
    return result.rows[0];
  } finally {
    client.release();
  }
}

export async function getThreads(userId) {
  const client = await pool.connect();
  try {
    const result = await client.query(
      `SELECT * FROM threads
       WHERE user_id = $1
       ORDER BY updated_at DESC`,
      [userId]
    );
    return result.rows;
  } finally {
    client.release();
  }
}

export async function getThread(threadId, userId) {
  const client = await pool.connect();
  try {
    const result = await client.query(
      `SELECT * FROM threads
       WHERE id = $1 AND user_id = $2`,
      [threadId, userId]
    );
    return result.rows[0];
  } finally {
    client.release();
  }
}

export async function updateThreadTitle(threadId, title) {
  const client = await pool.connect();
  try {
    await client.query(
      `UPDATE threads
       SET title = $1, updated_at = NOW()
       WHERE id = $2`,
      [title, threadId]
    );
  } finally {
    client.release();
  }
}

export async function deleteThread(threadId, userId) {
  const client = await pool.connect();
  try {
    await client.query(
      `DELETE FROM threads
       WHERE id = $1 AND user_id = $2`,
      [threadId, userId]
    );
  } finally {
    client.release();
  }
}

// Message operations
export async function saveMessage(threadId, role, content) {
  const client = await pool.connect();
  try {
    const result = await client.query(
      `INSERT INTO messages (thread_id, role, content, created_at)
       VALUES ($1, $2, $3, NOW())
       RETURNING *`,
      [threadId, role, content]
    );

    // Update thread's updated_at
    await client.query(
      `UPDATE threads
       SET updated_at = NOW()
       WHERE id = $1`,
      [threadId]
    );

    return result.rows[0];
  } finally {
    client.release();
  }
}

export async function getMessages(threadId) {
  const client = await pool.connect();
  try {
    const result = await client.query(
      `SELECT * FROM messages
       WHERE thread_id = $1
       ORDER BY created_at ASC`,
      [threadId]
    );
    return result.rows;
  } finally {
    client.release();
  }
}

export default pool;

