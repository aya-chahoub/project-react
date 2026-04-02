
import React, { useState, useRef, useEffect } from "react";
import productsData from "./data";

function App() {
  const [products, setProducts] = useState(productsData);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const dropdownRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target)
      ) {
        setCartOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (name) => {
    setProducts(products.filter(product => product.name !== name));
  };

  const handleAddToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((p) => p.id === product.id);
      if (existing) {
        return prev.map((p) =>
          p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p
        );
      }
      return [...prev, { ...product, quantity: 1, cartId: Date.now() + Math.random() }];
    });
  };

  const handleRemoveFromCart = (cartId) => {
    setCart(cart.filter(item => item.cartId !== cartId));
  };

  const handleIncreaseQty = (cartId) => {
    setCart(cart.map(item =>
      item.cartId === cartId ? { ...item, quantity: item.quantity + 1 } : item
    ));
  };

  const handleDecreaseQty = (cartId) => {
    setCart(cart.map(item =>
      item.cartId === cartId && item.quantity > 1
        ? { ...item, quantity: item.quantity - 1 }
        : item
    ).filter(item => item.quantity > 0));
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Fixed Cart Button */}
      <div className="fixed top-4 right-4 z-50">
        <button
          ref={buttonRef}
          onClick={() => setCartOpen(!cartOpen)}
          className="relative inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 focus:outline-none transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4" />
          </svg>
          <span className="text-sm font-medium">Cart</span>
          <span className="ml-2 inline-flex items-center justify-center bg-white text-indigo-600 rounded-full px-2 py-0.5 text-xs font-semibold">
            {totalItems}
          </span>
        </button>

        {/* Cart Dropdown */}
        <div
          ref={dropdownRef}
          className={`mt-2 origin-top-right right-0 w-96 max-h-96 bg-white rounded-xl shadow-xl ring-1 ring-black ring-opacity-5 overflow-hidden transition transform ${
            cartOpen ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
          }`}
        >
          <div className="p-4 border-b bg-indigo-50">
            <h3 className="text-lg font-semibold text-gray-900">Your Cart</h3>
          </div>

          {cart.length === 0 ? (
            <div className="p-4 text-center text-gray-500">Your cart is empty.</div>
          ) : (
            <>
              <ul className="divide-y max-h-64 overflow-auto">
                {cart.map((item) => (
                  <li key={item.cartId} className="p-4">
                    <div className="flex gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 rounded-md object-cover"
                      />
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{item.name}</p>
                        <p className="text-sm text-gray-600">${item.price.toFixed(2)}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            onClick={() => handleDecreaseQty(item.cartId)}
                            className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300 text-sm font-medium"
                          >
                            −
                          </button>
                          <span className="px-3 py-1 bg-gray-100 rounded text-sm font-medium">{item.quantity}</span>
                          <button
                            onClick={() => handleIncreaseQty(item.cartId)}
                            className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300 text-sm font-medium"
                          >
                            +
                          </button>
                          <button
                            onClick={() => handleRemoveFromCart(item.cartId)}
                            className="ml-auto px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm font-medium"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="p-4 border-t bg-gray-50">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-semibold text-gray-900">Total:</span>
                  <span className="text-lg font-bold text-indigo-600">${totalPrice.toFixed(2)}</span>
                </div>
                <button className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 font-medium">
                  Checkout
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto p-6 font-sans">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Product List</h1>

        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="border border-gray-300 rounded-md p-2 w-full md:w-3/4 mb-6 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {filteredProducts.map(product => (
            <div
              key={product.id}
              className="bg-white p-4 rounded-lg shadow hover:shadow-lg transition transform hover:-translate-y-1"
            >
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-40 object-cover rounded-md mb-4"
              />
              <h3 className="text-xl font-semibold text-gray-700">{product.name}</h3>
              <p className="text-gray-500 mt-2 mb-4">Price: ${product.price}</p>

              <div className="flex justify-between gap-2">
                <button
                  onClick={() => handleAddToCart(product)}
                  className="flex-1 bg-indigo-600 text-white px-3 py-2 rounded hover:bg-indigo-700"
                >
                  Add to Cart
                </button>

                <button
                  onClick={() => handleDelete(product.name)}
                  className="bg-red-500 text-white px-3 py-2 rounded hover:bg-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App