import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import Database from 'better-sqlite3'
import path from 'node:path'

const app = express()
const port = Number(process.env.PORT || 3001)
const jwtSecret = process.env.JWT_SECRET || 'change-this-local-development-secret'

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }))
app.use(express.json())

const databaseFile = process.env.DB_FILE || path.resolve('server', 'foodie.db')
const db = new Database(databaseFile)
db.pragma('foreign_keys = ON')

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer' CHECK(role IN ('customer', 'admin')),
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS restaurants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    cuisine TEXT NOT NULL,
    rating REAL NOT NULL DEFAULT 4.5,
    delivery_time TEXT NOT NULL,
    minimum_order REAL NOT NULL,
    offer TEXT,
    category TEXT NOT NULL,
    image TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    restaurant_id INTEGER,
    status TEXT NOT NULL DEFAULT 'Preparing' CHECK(status IN ('Preparing', 'On the way', 'Delivered', 'Cancelled')),
    total REAL NOT NULL,
    item_count INTEGER NOT NULL DEFAULT 1,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE SET NULL
  );
  CREATE TABLE IF NOT EXISTS favorites (
    user_id INTEGER NOT NULL,
    restaurant_id INTEGER NOT NULL,
    PRIMARY KEY (user_id, restaurant_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE
  );
`)

const restaurantCount = db.prepare('SELECT COUNT(*) AS count FROM restaurants').get().count
if (restaurantCount === 0) {
  const insertRestaurant = db.prepare(`INSERT INTO restaurants
    (name, cuisine, rating, delivery_time, minimum_order, offer, category, image)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
  const restaurants = [
    ['Napoli Pizza Bar', 'Italian · Pizza · Pasta', 4.8, '25–30 min', 18, '30% OFF', 'Pizza', 'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=85'],
    ['Urban Burger Co.', 'American · Burgers · Fries', 4.6, '20–25 min', 14.5, 'Free delivery', 'Burgers', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85'],
    ['Sakura House', 'Japanese · Sushi · Ramen', 4.9, '30–35 min', 22, '20% OFF', 'Sushi', 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=85'],
    ['Dum Pukht', 'Indian · Biryani · Kebab', 4.7, '25–35 min', 16.5, 'Buy 1 get 1', 'Biryani', 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=900&q=85'],
  ]
  const seed = db.transaction((rows) => rows.forEach((row) => insertRestaurant.run(...row)))
  seed(restaurants)
}

function createToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, jwtSecret, { expiresIn: '7d' })
}

function auth(req, res, next) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) return res.status(401).json({ message: 'Authentication required' })

  try {
    req.user = jwt.verify(header.slice(7), jwtSecret)
    next()
  } catch {
    res.status(401).json({ message: 'Session expired or invalid' })
  }
}

app.get('/api/health', (_req, res) => {
  try {
    db.prepare('SELECT 1').get()
    res.json({ status: 'ok', database: 'sqlite connected' })
  } catch (error) {
    res.status(503).json({ status: 'ok', database: 'disconnected', message: error.message })
  }
})

app.get('/api/restaurants', async (req, res) => {
  try {
    const { category, search } = req.query
    let sql = 'SELECT * FROM restaurants WHERE 1=1'
    const params = []
    if (category && category !== 'All') {
      sql += ' AND category = ?'
      params.push(category)
    }
    if (search) {
      sql += ' AND (name LIKE ? OR cuisine LIKE ?)'
      params.push(`%${search}%`, `%${search}%`)
    }
    sql += ' ORDER BY rating DESC'
    const rows = db.prepare(sql).all(...params)
    res.json(rows)
  } catch (error) {
    res.status(500).json({ message: 'Could not load restaurants', detail: error.message })
  }
})

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body
  if (!name?.trim() || !email?.trim() || password?.length < 6) {
    return res.status(400).json({ message: 'Name, valid email, and a password of at least 6 characters are required' })
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10)
    const result = db.prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
      .run(name.trim(), email.trim().toLowerCase(), passwordHash)
    const user = { id: Number(result.lastInsertRowid), name: name.trim(), email: email.trim().toLowerCase(), role: 'customer' }
    res.status(201).json({ token: createToken(user), user })
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') return res.status(409).json({ message: 'An account with this email already exists' })
    res.status(500).json({ message: 'Could not create account', detail: error.message })
  }
})

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' })

  try {
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.trim().toLowerCase())
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: 'Incorrect email or password' })
    }
    const publicUser = { id: user.id, name: user.name, email: user.email, role: user.role }
    res.json({ token: createToken(publicUser), user: publicUser })
  } catch (error) {
    res.status(500).json({ message: 'Could not log in', detail: error.message })
  }
})

app.get('/api/me', auth, async (req, res) => {
  try {
    const user = db.prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ?').get(req.user.id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json(user)
  } catch (error) {
    res.status(500).json({ message: 'Could not load profile', detail: error.message })
  }
})

app.get('/api/dashboard', auth, async (req, res) => {
  try {
    const orderStats = db.prepare(
      `SELECT COUNT(*) AS totalOrders, COALESCE(SUM(total), 0) AS totalSpent,
              SUM(status = 'Preparing') AS preparingCount, SUM(status = 'Delivered') AS deliveredCount
       FROM orders WHERE user_id = ?`,
    ).get(req.user.id)
    const orders = db.prepare(
      `SELECT o.id, o.status, o.total, o.item_count, o.created_at, r.name AS restaurant_name
       FROM orders o LEFT JOIN restaurants r ON r.id = o.restaurant_id
       WHERE o.user_id = ? ORDER BY o.created_at DESC LIMIT 8`,
    ).all(req.user.id)
    const favorites = db.prepare(
      `SELECT r.* FROM favorites f JOIN restaurants r ON r.id = f.restaurant_id WHERE f.user_id = ?`,
    ).all(req.user.id)
    res.json({ ...orderStats, orders, favorites })
  } catch (error) {
    res.status(500).json({ message: 'Could not load dashboard', detail: error.message })
  }
})

app.post('/api/orders', auth, async (req, res) => {
  const { restaurantId, total, itemCount = 1 } = req.body
  if (!restaurantId || Number(total) <= 0) return res.status(400).json({ message: 'Restaurant and valid total are required' })

  try {
    const result = db.prepare(
      'INSERT INTO orders (user_id, restaurant_id, total, item_count) VALUES (?, ?, ?, ?)',
    ).run(req.user.id, restaurantId, total, itemCount)
    res.status(201).json({ id: Number(result.lastInsertRowid), status: 'Preparing' })
  } catch (error) {
    res.status(500).json({ message: 'Could not place order', detail: error.message })
  }
})

app.post('/api/favorites/:restaurantId', auth, async (req, res) => {
  try {
    db.prepare('INSERT OR IGNORE INTO favorites (user_id, restaurant_id) VALUES (?, ?)')
      .run(req.user.id, req.params.restaurantId)
    res.status(201).json({ saved: true })
  } catch (error) {
    res.status(500).json({ message: 'Could not save favorite', detail: error.message })
  }
})

app.delete('/api/favorites/:restaurantId', auth, async (req, res) => {
  try {
    db.prepare('DELETE FROM favorites WHERE user_id = ? AND restaurant_id = ?')
      .run(req.user.id, req.params.restaurantId)
    res.json({ saved: false })
  } catch (error) {
    res.status(500).json({ message: 'Could not remove favorite', detail: error.message })
  }
})

app.listen(port, () => console.log(`Foodie API listening on http://localhost:${port}`))
