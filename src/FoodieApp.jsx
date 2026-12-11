import { useEffect, useState } from 'react'
import {
  ChevronDown, MapPin, Search, UserRound, ShoppingBag, Heart, Star, Plus,
  SlidersHorizontal, Clock3, Utensils, House, X, LayoutDashboard, ReceiptText,
  LogOut, PackageCheck, WalletCards, LoaderCircle,
} from 'lucide-react'
import './App.css'

const categories = [
  { name: 'Pizza', emoji: '🍕' }, { name: 'Burgers', emoji: '🍔' },
  { name: 'Sushi', emoji: '🍣' }, { name: 'Biryani', emoji: '🍛' },
  { name: 'Chinese', emoji: '🥡' }, { name: 'Dessert', emoji: '🍰' },
]

const fallbackRestaurants = [
  { id: 1, name: 'Napoli Pizza Bar', cuisine: 'Italian · Pizza · Pasta', rating: '4.8', delivery_time: '25–30 min', minimum_order: 18, offer: '30% OFF', category: 'Pizza', image: 'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=85' },
  { id: 2, name: 'Urban Burger Co.', cuisine: 'American · Burgers · Fries', rating: '4.6', delivery_time: '20–25 min', minimum_order: 14.5, offer: 'Free delivery', category: 'Burgers', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85' },
  { id: 3, name: 'Sakura House', cuisine: 'Japanese · Sushi · Ramen', rating: '4.9', delivery_time: '30–35 min', minimum_order: 22, offer: '20% OFF', category: 'Sushi', image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=85' },
  { id: 4, name: 'Dum Pukht', cuisine: 'Indian · Biryani · Kebab', rating: '4.7', delivery_time: '25–35 min', minimum_order: 16.5, offer: 'Buy 1 get 1', category: 'Biryani', image: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=900&q=85' },
]

function FoodieApp() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [cartCount, setCartCount] = useState(0)
  const [cart, setCart] = useState([])
  const [liked, setLiked] = useState([])
  const [restaurants, setRestaurants] = useState(fallbackRestaurants)
  const [view, setView] = useState('shop')
  const [authMode, setAuthMode] = useState(null)
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('foodie-user') || 'null'))
  const [token, setToken] = useState(() => localStorage.getItem('foodie-token') || '')
  const [dashboard, setDashboard] = useState(null)
  const [notice, setNotice] = useState('')
  const [authLoading, setAuthLoading] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams({ category: activeCategory, search })
    fetch(`/api/restaurants?${params}`)
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((rows) => rows.length && setRestaurants(rows))
      .catch(() => setRestaurants(fallbackRestaurants))
  }, [activeCategory, search])

  useEffect(() => {
    if (view === 'dashboard' && token) {
      fetch('/api/dashboard', { headers: { Authorization: `Bearer ${token}` } })
        .then((response) => response.ok ? response.json() : Promise.reject())
        .then(setDashboard)
        .catch(() => setDashboard(null))
    }
  }, [view, token])

  const visibleRestaurants = restaurants.filter((restaurant) => {
    const matchesCategory = activeCategory === 'All' || restaurant.category === activeCategory
    const matchesSearch = restaurant.name.toLowerCase().includes(search.toLowerCase()) || restaurant.cuisine.toLowerCase().includes(search.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const openAccount = () => user ? setView('dashboard') : setAuthMode('login')

  const submitAuth = async (event) => {
    event.preventDefault()
    setAuthLoading(true)
    setNotice('')
    const form = new FormData(event.currentTarget)
    const body = { email: form.get('email'), password: form.get('password'), ...(authMode === 'register' ? { name: form.get('name') } : {}) }
    try {
      const response = await fetch(`/api/auth/${authMode}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message)
      localStorage.setItem('foodie-token', data.token)
      localStorage.setItem('foodie-user', JSON.stringify(data.user))
      setToken(data.token)
      setUser(data.user)
      setAuthMode(null)
      setView('dashboard')
    } catch (error) {
      setNotice(error.message || 'Unable to connect to the server')
    } finally {
      setAuthLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem('foodie-token')
    localStorage.removeItem('foodie-user')
    setToken('')
    setUser(null)
    setDashboard(null)
    setView('shop')
  }

  const toggleLiked = async (restaurant) => {
    if (!user) return setAuthMode('login')
    const isLiked = liked.includes(restaurant.id)
    setLiked((current) => isLiked ? current.filter((id) => id !== restaurant.id) : [...current, restaurant.id])
    await fetch(`/api/favorites/${restaurant.id}`, { method: isLiked ? 'DELETE' : 'POST', headers: { Authorization: `Bearer ${token}` } }).catch(() => {})
  }

  const addToCart = (restaurant) => {
    setCart((current) => [...current, restaurant])
    setCartCount((count) => count + 1)
  }

  const checkout = async () => {
    if (!user) return setAuthMode('login')
    if (!cart.length) return setNotice('Your cart is empty')
    const total = cart.reduce((sum, item) => sum + Number(item.minimum_order || 0), 0)
    const response = await fetch('/api/orders', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ restaurantId: cart[0].id, total, itemCount: cart.length }),
    })
    if (response.ok) {
      setCart([])
      setCartCount(0)
      setNotice('Order placed successfully')
      setView('dashboard')
    } else {
      setNotice('Could not place the order')
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand brand-button" onClick={() => setView('shop')} aria-label="Foodie home"><span className="brand-mark">F</span><span>foodie</span></button>
        <button className="location-button" type="button"><MapPin size={18} /><span><small>Deliver to</small><strong>Downtown, New York</strong></span><ChevronDown size={16} /></button>
        {view === 'shop' ? <div className="search-box"><Search size={19} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search for food or restaurants" aria-label="Search" />{search && <button type="button" onClick={() => setSearch('')} aria-label="Clear search"><X size={16} /></button>}</div> : <div className="topbar-title"><LayoutDashboard size={18} /> Account dashboard</div>}
        <div className="header-actions"><button className="icon-button" type="button" aria-label="Account" onClick={openAccount}><UserRound size={21} /></button><button className="cart-button" type="button" onClick={checkout} aria-label={`${cartCount} items in cart`}><ShoppingBag size={20} /><span>Cart</span>{cartCount > 0 && <b>{cartCount}</b>}</button></div>
      </header>

      {notice && <button className="toast" type="button" onClick={() => setNotice('')}>{notice}<X size={15} /></button>}

      {view === 'shop' ? (
        <main id="top">
          <section className="hero-section"><div className="hero-copy"><p className="eyebrow">Hungry? You're in the right place.</p><h1>Good food,<br />delivered fast.</h1><p className="hero-description">Discover local favorites and get them delivered to your door.</p><button className="explore-button" type="button" onClick={() => document.querySelector('.restaurants')?.scrollIntoView({ behavior: 'smooth' })}>Explore restaurants</button></div><div className="hero-image" role="img" aria-label="A table of fresh dishes"><div className="delivery-pill"><Clock3 size={16} /> 25–35 min</div></div></section>

          <section className="category-section" aria-labelledby="category-heading"><div className="section-heading"><h2 id="category-heading">What are you craving?</h2><button className="filter-button" type="button"><SlidersHorizontal size={16} /> Filters</button></div><div className="category-row"><button className={`category-card ${activeCategory === 'All' ? 'active' : ''}`} type="button" onClick={() => setActiveCategory('All')}><span className="category-emoji">🍽️</span><span>All</span></button>{categories.map((category) => <button key={category.name} className={`category-card ${activeCategory === category.name ? 'active' : ''}`} type="button" onClick={() => setActiveCategory(category.name)}><span className="category-emoji">{category.emoji}</span><span>{category.name}</span></button>)}</div></section>

          <section className="restaurants" aria-labelledby="restaurants-heading"><div className="section-heading"><h2 id="restaurants-heading">Top picks near you</h2><button className="view-all" type="button">View all</button></div>{visibleRestaurants.length ? <div className="restaurant-grid">{visibleRestaurants.map((restaurant) => <article className="restaurant-card" key={restaurant.id || restaurant.name}><div className="restaurant-image"><img src={restaurant.image} alt={restaurant.name} /><span className="offer-tag">{restaurant.offer}</span><button className={`like-button ${liked.includes(restaurant.id) ? 'liked' : ''}`} type="button" aria-label={`Save ${restaurant.name}`} onClick={() => toggleLiked(restaurant)}><Heart size={18} fill={liked.includes(restaurant.id) ? 'currentColor' : 'none'} /></button></div><div className="restaurant-info"><div className="restaurant-title-row"><h3>{restaurant.name}</h3><span className="rating"><Star size={13} fill="currentColor" /> {restaurant.rating}</span></div><p>{restaurant.cuisine}</p><div className="restaurant-meta"><span><Clock3 size={15} /> {restaurant.delivery_time}</span><span>·</span><span>${Number(restaurant.minimum_order).toFixed(2)} min</span><button type="button" aria-label={`Add ${restaurant.name}`} onClick={() => addToCart(restaurant)}><Plus size={18} /></button></div></div></article>)}</div> : <div className="empty-state"><Utensils size={28} /><h3>No matches found</h3><p>Try another category or search term.</p></div>}</section>
        </main>
      ) : (
        <main className="dashboard">
          <aside className="dashboard-sidebar"><div className="profile-avatar">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</div><strong>{user?.name}</strong><small>{user?.email}</small><button className="active"><LayoutDashboard size={17} /> Overview</button><button onClick={() => setView('shop')}><Utensils size={17} /> Restaurants</button><button className="logout-button" onClick={logout}><LogOut size={17} /> Log out</button></aside>
          <section className="dashboard-content"><div className="dashboard-heading"><div><p>Account overview</p><h1>Welcome back, {user?.name?.split(' ')[0]}</h1></div><button onClick={() => setView('shop')}>Order food</button></div>{dashboard ? <><div className="stat-grid"><article><span className="stat-icon orange"><ReceiptText size={20} /></span><div><small>Total orders</small><strong>{dashboard.totalOrders}</strong></div></article><article><span className="stat-icon green"><WalletCards size={20} /></span><div><small>Total spent</small><strong>${Number(dashboard.totalSpent).toFixed(2)}</strong></div></article><article><span className="stat-icon yellow"><PackageCheck size={20} /></span><div><small>Delivered</small><strong>{dashboard.deliveredCount || 0}</strong></div></article></div><section className="orders-panel"><div className="section-heading"><h2>Recent orders</h2></div>{dashboard.orders.length ? <div className="orders-table">{dashboard.orders.map((order) => <div className="order-row" key={order.id}><div><strong>{order.restaurant_name || 'Foodie order'}</strong><small>Order #{order.id} · {order.item_count} items</small></div><span className={`status ${order.status.toLowerCase().replace(' ', '-')}`}>{order.status}</span><strong>${Number(order.total).toFixed(2)}</strong></div>)}</div> : <div className="empty-orders">No orders yet. Your next meal is waiting.</div>}</section></> : <div className="dashboard-loading"><LoaderCircle className="spin" size={24} /> Loading dashboard</div>}</section>
        </main>
      )}

      {authMode && <div className="auth-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setAuthMode(null)}><section className="auth-modal" role="dialog" aria-modal="true" aria-label={authMode === 'login' ? 'Log in' : 'Create account'}><button className="auth-close" type="button" onClick={() => setAuthMode(null)} aria-label="Close"><X size={18} /></button><div className="auth-brand"><span className="brand-mark">F</span><strong>foodie</strong></div><h2>{authMode === 'login' ? 'Welcome back' : 'Create your account'}</h2><p>{authMode === 'login' ? 'Log in to track orders and favorites.' : 'Join Foodie and start ordering.'}</p><form onSubmit={submitAuth}>{authMode === 'register' && <label>Full name<input name="name" required placeholder="Alex Morgan" /></label>}<label>Email address<input name="email" type="email" required placeholder="you@example.com" /></label><label>Password<input name="password" type="password" required minLength="6" placeholder="At least 6 characters" /></label>{notice && <p className="auth-error">{notice}</p>}<button className="auth-submit" type="submit" disabled={authLoading}>{authLoading ? 'Please wait...' : authMode === 'login' ? 'Log in' : 'Create account'}</button></form><button className="auth-switch" type="button" onClick={() => { setNotice(''); setAuthMode(authMode === 'login' ? 'register' : 'login') }}>{authMode === 'login' ? 'New here? Create an account' : 'Already registered? Log in'}</button></section></div>}

      <nav className="mobile-nav" aria-label="Mobile navigation"><button className={view === 'shop' ? 'active' : ''} type="button" onClick={() => setView('shop')}><House size={20} /><span>Home</span></button><button type="button" onClick={() => document.querySelector('.search-box input')?.focus()}><Search size={20} /><span>Search</span></button><button type="button" onClick={checkout}><ShoppingBag size={20} /><span>Cart</span>{cartCount > 0 && <b>{cartCount}</b>}</button><button className={view === 'dashboard' ? 'active' : ''} type="button" onClick={openAccount}><UserRound size={20} /><span>Account</span></button></nav>
    </div>
  )
}

export default FoodieApp
