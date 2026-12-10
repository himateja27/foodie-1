import { useState } from 'react'
import {
  ChevronDown,
  MapPin,
  Search,
  UserRound,
  ShoppingBag,
  Heart,
  Star,
  Plus,
  SlidersHorizontal,
  Clock3,
  Utensils,
  House,
  X,
} from 'lucide-react'
import './App.css'

const categories = [
  { name: 'Pizza', emoji: '🍕' },
  { name: 'Burgers', emoji: '🍔' },
  { name: 'Sushi', emoji: '🍣' },
  { name: 'Biryani', emoji: '🍛' },
  { name: 'Chinese', emoji: '🥡' },
  { name: 'Dessert', emoji: '🍰' },
]

const restaurants = [
  {
    name: 'Napoli Pizza Bar',
    cuisine: 'Italian · Pizza · Pasta',
    rating: '4.8',
    time: '25–30 min',
    price: '$18.00',
    offer: '30% OFF',
    category: 'Pizza',
    image: 'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Urban Burger Co.',
    cuisine: 'American · Burgers · Fries',
    rating: '4.6',
    time: '20–25 min',
    price: '$14.50',
    offer: 'Free delivery',
    category: 'Burgers',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Sakura House',
    cuisine: 'Japanese · Sushi · Ramen',
    rating: '4.9',
    time: '30–35 min',
    price: '$22.00',
    offer: '20% OFF',
    category: 'Sushi',
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=85',
  },
  {
    name: 'Dum Pukht',
    cuisine: 'Indian · Biryani · Kebab',
    rating: '4.7',
    time: '25–35 min',
    price: '$16.50',
    offer: 'Buy 1 get 1',
    category: 'Biryani',
    image: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=900&q=85',
  },
]

function App() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [cartCount, setCartCount] = useState(2)
  const [liked, setLiked] = useState([])

  const visibleRestaurants = restaurants.filter((restaurant) => {
    const matchesCategory = activeCategory === 'All' || restaurant.category === activeCategory
    const matchesSearch = restaurant.name.toLowerCase().includes(search.toLowerCase())
      || restaurant.cuisine.toLowerCase().includes(search.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const toggleLiked = (name) => {
    setLiked((current) => current.includes(name)
      ? current.filter((item) => item !== name)
      : [...current, name])
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Foodie home">
          <span className="brand-mark">F</span>
          <span>foodie</span>
        </a>

        <button className="location-button" type="button">
          <MapPin size={18} strokeWidth={2.2} />
          <span>
            <small>Deliver to</small>
            <strong>Downtown, New York</strong>
          </span>
          <ChevronDown size={16} />
        </button>

        <div className="search-box">
          <Search size={19} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search for food or restaurants"
            aria-label="Search for food or restaurants"
          />
          {search && (
            <button type="button" onClick={() => setSearch('')} aria-label="Clear search">
              <X size={16} />
            </button>
          )}
        </div>

        <div className="header-actions">
          <button className="icon-button" type="button" aria-label="Account"><UserRound size={21} /></button>
          <button className="cart-button" type="button" aria-label={`${cartCount} items in cart`}>
            <ShoppingBag size={20} />
            <span>Cart</span>
            {cartCount > 0 && <b>{cartCount}</b>}
          </button>
        </div>
      </header>

      <main id="top">
        <section className="hero-section">
          <div className="hero-copy">
            <p className="eyebrow">Hungry? You're in the right place.</p>
            <h1>Good food,<br />delivered fast.</h1>
            <p className="hero-description">Discover local favorites and get them delivered to your door.</p>
            <button className="explore-button" type="button" onClick={() => document.querySelector('.restaurants')?.scrollIntoView({ behavior: 'smooth' })}>
              Explore restaurants
            </button>
          </div>
          <div className="hero-image" role="img" aria-label="A table of fresh dishes">
            <div className="delivery-pill"><Clock3 size={16} /> 25–35 min</div>
          </div>
        </section>

        <section className="category-section" aria-labelledby="category-heading">
          <div className="section-heading">
            <h2 id="category-heading">What are you craving?</h2>
            <button className="filter-button" type="button"><SlidersHorizontal size={16} /> Filters</button>
          </div>
          <div className="category-row">
            <button
              className={`category-card ${activeCategory === 'All' ? 'active' : ''}`}
              type="button"
              onClick={() => setActiveCategory('All')}
            >
              <span className="category-emoji">🍽️</span>
              <span>All</span>
            </button>
            {categories.map((category) => (
              <button
                key={category.name}
                className={`category-card ${activeCategory === category.name ? 'active' : ''}`}
                type="button"
                onClick={() => setActiveCategory(category.name)}
              >
                <span className="category-emoji">{category.emoji}</span>
                <span>{category.name}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="restaurants" aria-labelledby="restaurants-heading">
          <div className="section-heading">
            <h2 id="restaurants-heading">Top picks near you</h2>
            <button className="view-all" type="button">View all</button>
          </div>

          {visibleRestaurants.length > 0 ? (
            <div className="restaurant-grid">
              {visibleRestaurants.map((restaurant) => (
                <article className="restaurant-card" key={restaurant.name}>
                  <div className="restaurant-image">
                    <img src={restaurant.image} alt={restaurant.name} />
                    <span className="offer-tag">{restaurant.offer}</span>
                    <button
                      className={`like-button ${liked.includes(restaurant.name) ? 'liked' : ''}`}
                      type="button"
                      aria-label={`Save ${restaurant.name}`}
                      onClick={() => toggleLiked(restaurant.name)}
                    >
                      <Heart size={18} fill={liked.includes(restaurant.name) ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <div className="restaurant-info">
                    <div className="restaurant-title-row">
                      <h3>{restaurant.name}</h3>
                      <span className="rating"><Star size={13} fill="currentColor" /> {restaurant.rating}</span>
                    </div>
                    <p>{restaurant.cuisine}</p>
                    <div className="restaurant-meta">
                      <span><Clock3 size={15} /> {restaurant.time}</span>
                      <span>·</span>
                      <span>{restaurant.price} min</span>
                      <button type="button" aria-label={`Add ${restaurant.name}`} onClick={() => setCartCount((count) => count + 1)}>
                        <Plus size={18} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Utensils size={28} />
              <h3>No matches found</h3>
              <p>Try another category or search term.</p>
            </div>
          )}
        </section>
      </main>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        <button className="active" type="button"><House size={20} /><span>Home</span></button>
        <button type="button"><Search size={20} /><span>Search</span></button>
        <button type="button"><ShoppingBag size={20} /><span>Cart</span>{cartCount > 0 && <b>{cartCount}</b>}</button>
        <button type="button"><UserRound size={20} /><span>Account</span></button>
      </nav>
    </div>
  )
}

export default App
