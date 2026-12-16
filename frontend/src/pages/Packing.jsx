
import React, { useEffect, useMemo, useState } from "react";
import "./Packing.css";


const initialCategories = [
  {
    name: "Essentials",
    icon: "🎒",
    items: ["Passport / ID Card", "Wallet", "Travel Tickets", "House Keys", "Phone"],
  },
  {
    name: "Clothing",
    icon: "👕",
    items: ["T-Shirts", "Trousers", "Underwear", "Socks", "Sleepwear", "Jacket"],
  },
  {
    name: "Toiletries",
    icon: "🧴",
    items: ["Toothbrush", "Toothpaste", "Shampoo", "Body Wash", "Sunscreen", "Comb"],
  },
  {
    name: "Electronics",
    icon: "📱",
    items: ["Phone Charger", "Power Bank", "Headphones", "Camera", "Travel Adapter"],
  },
  {
    name: "Health & Safety",
    icon: "🩺",
    items: ["First Aid Kit", "Personal Medication", "Hand Sanitizer", "Face Masks"],
  },
  {
    name: "Travel Extras",
    icon: "🧳",
    items: ["Sunglasses", "Water Bottle", "Travel Pillow", "Snacks", "Umbrella"],
  },
];

const createItems = () =>
  initialCategories.flatMap((category) =>
    category.items.map((name, index) => ({
      id: `${category.name}-${index}`,
      name,
      category: category.name,
      done: false,
      custom: false,
    }))
  );

export default function PackingChecklist() {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem("tripgenie-packing-items");
      return saved ? JSON.parse(saved) : createItems();
    } catch {
      return createItems();
    }
  });

  const [newItem, setNewItem] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Essentials");
  const [activeCategory, setActiveCategory] = useState("All");
  const [showCompleted, setShowCompleted] = useState(false);

  useEffect(() => {
    localStorage.setItem("tripgenie-packing-items", JSON.stringify(items));
  }, [items]);

  const total = items.length;
  const completed = items.filter((item) => item.done).length;
  const remaining = total - completed;
  const progress = total ? Math.round((completed / total) * 100) : 0;

  const visibleItems = useMemo(() => {
    return items.filter((item) => {
      const categoryMatch =
        activeCategory === "All" || item.category === activeCategory;
      const statusMatch = !showCompleted || item.done;
      return categoryMatch && statusMatch;
    });
  }, [items, activeCategory, showCompleted]);

  const toggleItem = (id) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      )
    );
  };

  const addItem = (event) => {
    event.preventDefault();
    const name = newItem.trim();

    if (!name) return;

    const duplicate = items.some(
      (item) =>
        item.name.toLowerCase() === name.toLowerCase() &&
        item.category === selectedCategory
    );

    if (duplicate) {
      alert("This item is already in your checklist.");
      return;
    }

    setItems((current) => [
      ...current,
      {
        id: `custom-${Date.now()}`,
        name,
        category: selectedCategory,
        done: false,
        custom: true,
      },
    ]);

    setNewItem("");
    setActiveCategory(selectedCategory);
    setShowCompleted(false);
  };

  const deleteItem = (id) => {
    setItems((current) => current.filter((item) => item.id !== id));
  };

  const resetChecklist = () => {
    if (window.confirm("Reset your checklist and clear all progress?")) {
      setItems(createItems());
      setActiveCategory("All");
      setShowCompleted(false);
    }
  };

  const markAllDone = () => {
    setItems((current) => current.map((item) => ({ ...item, done: true })));
  };

  const categoryCounts = (category) => {
    const categoryItems = items.filter((item) => item.category === category);
    return {
      done: categoryItems.filter((item) => item.done).length,
      total: categoryItems.length,
    };
  };

  return (
    <div className="packing-page">
      <div className="packing-glow packing-glow-one"></div>
      <div className="packing-glow packing-glow-two"></div>

      <main className="packing-main">
        <section className="packing-hero">
          <span className="packing-eyebrow">
            TRIPGENIE AI • YOUR TRAVEL COMPANION
          </span>

          <h1>
            Pack Smart. <span>Travel Free.</span>
          </h1>

          <p>
            Everything you need for your next adventure, organised
            in one simple checklist. Pack with confidence.
          </p>

          <div className="packing-hero-decoration">
            <span>🧳</span>
            <span>✈️</span>
            <span>🌍</span>
          </div>
        </section>

        <section className="packing-progress-card">
          <div className="packing-progress-top">
            <div>
              <span className="packing-small-label">YOUR PACKING PROGRESS</span>
              <h2>{progress}% <span>completed</span></h2>
            </div>

            <div className="packing-progress-icon">✓</div>
          </div>

          <div className="packing-progress-track">
            <div
              className="packing-progress-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          <div className="packing-progress-stats">
            <span><b>{completed}</b> Packed</span>
            <span><b>{remaining}</b> Remaining</span>
            <span><b>{total}</b> Total Items</span>
          </div>
        </section>

        <section className="packing-workspace">
          <div className="packing-section-heading">
            <div>
              <span className="packing-small-label">YOUR TRAVEL ESSENTIALS</span>
              <h2>Packing Checklist</h2>
            </div>

            <button className="packing-reset" onClick={resetChecklist}>
              ↻ Reset
            </button>
          </div>

          <div className="packing-category-grid">
            {initialCategories.map((category) => {
              const count = categoryCounts(category.name);
              return (
                <button
                  key={category.name}
                  className={`packing-category-card ${
                    activeCategory === category.name ? "active" : ""
                  }`}
                  onClick={() => {
                    setActiveCategory(category.name);
                    setShowCompleted(false);
                  }}
                >
                  <span className="packing-category-icon">{category.icon}</span>
                  <strong>{category.name}</strong>
                  <small>{count.done}/{count.total} packed</small>
                  <div className="packing-category-track">
                    <span
                      style={{
                        width: `${count.total ? (count.done / count.total) * 100 : 0}%`,
                      }}
                    ></span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="packing-list-heading">
            <div>
              <span className="packing-small-label">CHECK YOUR ITEMS</span>
              <h3>
                {activeCategory === "All" ? "All Items" : activeCategory}
              </h3>
            </div>

            <div className="packing-filters">
              <button
                className={activeCategory === "All" ? "active" : ""}
                onClick={() => {
                  setActiveCategory("All");
                  setShowCompleted(false);
                }}
              >
                All
              </button>

              <button
                className={showCompleted ? "active" : ""}
                onClick={() => setShowCompleted((value) => !value)}
              >
                ✓ Packed
              </button>
            </div>
          </div>

          <div className="packing-items-list">
            {visibleItems.length ? (
              visibleItems.map((item) => (
                <div
                  key={item.id}
                  className={`packing-item ${item.done ? "checked" : ""}`}
                >
                  <label className="packing-item-label">
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() => toggleItem(item.id)}
                    />
                    <span className="packing-custom-checkbox">✓</span>
                    <span className="packing-item-name">{item.name}</span>
                  </label>

                  <span className="packing-item-category">{item.category}</span>

                  {item.custom && (
                    <button
                      className="packing-delete"
                      onClick={() => deleteItem(item.id)}
                      aria-label={`Delete ${item.name}`}
                      title="Delete item"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))
            ) : (
              <div className="packing-empty">
                <span>🎒</span>
                <p>No items found here.</p>
                <small>Add an item or change the category filter.</small>
              </div>
            )}
          </div>

          <div className="packing-add-section">
            <div>
              <span className="packing-small-label">MAKE IT YOUR OWN</span>
              <h3>Add Custom Item</h3>
            </div>

            <form className="packing-add-form" onSubmit={addItem}>
              <input
                value={newItem}
                onChange={(event) => setNewItem(event.target.value)}
                placeholder="e.g. Hiking shoes..."
                maxLength={60}
              />

              <select
                value={selectedCategory}
                onChange={(event) => setSelectedCategory(event.target.value)}
              >
                {initialCategories.map((category) => (
                  <option key={category.name} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>

              <button type="submit">+ Add Item</button>
            </form>
          </div>

          <div className="packing-bottom-actions">
            <p>
              {progress === 100
                ? "🎉 Everything is packed. Have an amazing trip!"
                : `${remaining} items left before you're ready to go!`}
            </p>

            <button onClick={markAllDone} disabled={remaining === 0}>
              Mark All Packed ✓
            </button>
          </div>
        </section>

        <section className="packing-tip">
          <span>✦ TRAVEL TIP</span>
          <h3>Leave a little room for memories.</h3>
          <p>
            Keep your important documents, medicines and essentials
            easily accessible. A well-planned bag makes every journey easier.
          </p>
        </section>
      </main>

      <footer className="packing-footer">
        <span>✦ TRIPGENIE AI</span>
        <p>Your Dream Trip, Designed by Afthab.</p>
      </footer>
    </div>
  );
}
