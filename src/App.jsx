import { useEffect, useState } from 'react'
import { supabase } from './supabase.js'

export default function App() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [cart, setCart] = useState([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('Tous')
  const [search, setSearch] = useState('')

  useEffect(() => {
    async function loadStore() {
      const [productResult, categoryResult] = await Promise.all([
        supabase.from('products').select('*').eq('is_active', true),
        supabase.from('categories').select('*')
      ])

      if (!productResult.error) setProducts(productResult.data || [])
      if (!categoryResult.error) setCategories(categoryResult.data || [])

      setLoading(false)
    }

    loadStore()
  }, [])

  const filtered = products.filter(product => {
    const matchCategory =
      category === 'Tous' || product.category_id === category

    const matchSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase())

    return matchCategory && matchSearch
  })

  function addToCart(product) {
    setCart(current => {
      const found = current.find(item => item.id === product.id)

      if (found) {
        return current.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }

      return [...current, { ...product, quantity: 1 }]
    })
  }

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  )

  function orderWhatsApp() {
    if (!cart.length) return

    const message = cart.map(item =>
      `${item.name} x ${item.quantity} = $${item.price * item.quantity}`
    ).join('\n')

    const text = encodeURIComponent(
      `Bonjour DiaSalam Élégance ! Je souhaite commander :\n${message}\nTotal : $${total}`
    )

    window.open(`https://wa.me/243818616951?text=${text}`, '_blank')
  }

  return (
    <div className="store">
      <header className="header">
        <a className="logo" href="#">DiaSalam <span>Élégance</span></a>
        <a className="cart-link" href="#panier">
          Panier ({cart.reduce((sum, item) => sum + item.quantity, 0)})
        </a>
      </header>

      <section className="hero">
        <p className="eyebrow">COLLECTION FÉMININE</p>
        <h1>L'élégance dans chaque détail.</h1>
        <p>Découvrez notre sélection de bijoux raffinés.</p>
        <a className="gold-button" href="#boutique">Découvrir la collection</a>
      </section>

      <section className="catalog" id="boutique">
        <p className="eyebrow">NOTRE SÉLECTION</p>
        <h2>Nos bijoux</h2>

        <input
          className="search"
          placeholder="Rechercher un bijou..."
          value={search}
          onChange={event => setSearch(event.target.value)}
        />

        <div className="categories">
          <button onClick={() => setCategory('Tous')}>Tous</button>
          {categories.map(item => (
            <button
              key={item.id}
              onClick={() => setCategory(item.id)}
            >
              {item.name}
            </button>
          ))}
        </div>

        {loading ? (
          <p>Chargement des produits...</p>
        ) : filtered.length === 0 ? (
          <p>Aucun produit trouvé pour le moment.</p>
        ) : (
          <div className="products">
            {filtered.map(product => (
              <article className="product" key={product.id}>
                <img src={product.image_url} alt={product.name} />
                <div className="product-info">
                  <h3>{product.name}</h3>
                  <p>{product.description || product.material || ''}</p>
                  <strong>${product.price}</strong>
                  <button onClick={() => addToCart(product)}>
                    Ajouter au panier
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="cart-section" id="panier">
        <h2>Votre panier</h2>
        {cart.length === 0 ? (
          <p>Votre panier est vide.</p>
        ) : (
          <>
            {cart.map(item => (
              <p key={item.id}>
                {item.name} × {item.quantity}
                {' — '}${item.price * item.quantity}
              </p>
            ))}
            <h3>Total : ${total}</h3>
            <button className="order-button" onClick={orderWhatsApp}>
              Commander sur WhatsApp
            </button>
          </>
        )}
      </section>

      <footer>
        <h3>DiaSalam Élégance</h3>
        <p>L'élégance au féminin.</p>
        <p>© 2026 DiaSalam Élégance</p>
      </footer>
    </div>
  )
}
