
import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API = "https://fakestoreapi.com";

export default function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState({});
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProducts() {
      try {
        const [productRes, categoryRes] = await Promise.all([
          fetch(`${API}/products`),
          fetch(`${API}/products/categories`)
        ]);

        if (!productRes.ok || !categoryRes.ok) {
          throw new Error("Unable to load products.");
        }

        setProducts(await productRes.json());
        setCategories(await categoryRes.json());
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesCategory =
        category === "all" || product.category === category;

      const matchesSearch = product.title
        .toLowerCase()
        .includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [products, category, search]);

  const cartCount = Object.values(cart).reduce(
    (total, quantity) => total + quantity, 0
  );

  const cartTotal = products.reduce(
    (total, product) =>
      total + product.price * (cart[product.id] || 0), 0
  );

  function addToCart(id) {
    setCart(previous => ({
      ...previous,
      [id]: (previous[id] || 0) + 1
    }));
  }

  function changeQuantity(id, amount) {
    setCart(previous => ({
      ...previous,
      [id]: Math.max(0, (previous[id] || 0) + amount)
    }));
  }

  return (
    <main>
      <header>
        <h2>ShopEase</h2>
        <span>Everyday shopping, made simple.</span>
        <button onClick={() =>
          document.getElementById("cart").scrollIntoView({
            behavior: "smooth"
          })
        }>
          Cart ({cartCount})
        </button>
      </header>

      <section className="hero">
        <p>THE EVERYDAY COLLECTION</p>
        <h1>Find something<br />you'll love.</h1>
        <span>Explore our collection of everyday essentials.</span>
      </section>

      <section className="filters">
        <input
          placeholder="Search products..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
        >
          <option value="all">All categories</option>
          {categories.map(item => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </section>

      {loading && <p className="message">Loading products...</p>}
      {error && <p className="message error">{error}</p>}

      {!loading && !error && (
        <section className="products">
          {filteredProducts.map(product => (
            <article className="product" key={product.id}>
              <img
                src={product.image}
                alt={product.title}
                onClick={() => setSelected(product)}
              />

              <small>{product.category}</small>
              <h3>{product.title}</h3>

              <div className="product-bottom">
                <strong>${product.price.toFixed(2)}</strong>
                <button onClick={() => addToCart(product.id)}>
                  Add to cart
                </button>
              </div>

              <button
                className="details"
                onClick={() => setSelected(product)}
              >
                View details
              </button>
            </article>
          ))}
        </section>
      )}

      {!loading && !error && filteredProducts.length === 0 && (
        <p className="message">No matching products found.</p>
      )}

      <section className="cart-section" id="cart">
        <h2>Your Shopping Cart</h2>

        {cartCount === 0 && <p>Your cart is empty.</p>}

        {products.filter(p => cart[p.id] > 0).map(product => (
          <div className="cart-item" key={product.id}>
            <span>{product.title}</span>
            <div>
              <button onClick={() => changeQuantity(product.id, -1)}>
                -
              </button>
              <strong>{cart[product.id]}</strong>
              <button onClick={() => changeQuantity(product.id, 1)}>
                +
              </button>
            </div>
          </div>
        ))}

        <h3>Subtotal: ${cartTotal.toFixed(2)}</h3>
        <small>Demo project. Online payment is not implemented.</small>
      </section>

      {selected && (
        <div className="overlay" onClick={() => setSelected(null)}>
          <article className="modal" onClick={e => e.stopPropagation()}>
            <button className="close" onClick={() => setSelected(null)}>
              Close
            </button>

            <img src={selected.image} alt={selected.title} />
            <h2>{selected.title}</h2>
            <p>{selected.description}</p>
            <h3>${selected.price.toFixed(2)}</h3>
            <button onClick={() => addToCart(selected.id)}>
              Add to cart
            </button>
          </article>
        </div>
      )}
    </main>
  );
}
