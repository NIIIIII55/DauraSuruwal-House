/* ============ SAFE LOCALSTORAGE PARSE ============ */
function safeParse(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.warn(`Corrupted localStorage for "${key}": ${error.message}`);
    return fallback;
  }
}

/* ============ STATE ============ */
let cart = safeParse("dsh_cart", []);
let wishlist = safeParse("dsh_wishlist", []);
let profile = null;
let recommendedSize = null;
let reviews = safeParse("dsh_reviews", {});

/* ============ SIZE LOGIC ============ */
const sizeOrder = ["S", "M", "L", "XL"];
function nextSize(size, steps = 1) {
  const i = sizeOrder.indexOf(size);
  return sizeOrder[Math.max(0, Math.min(i + steps, sizeOrder.length - 1))];
}
function getRecommendedSize(profile) {
  const { chest, waist, height } = profile;
  let size;
  if (chest < 36) size = "S";
  else if (chest < 40) size = "M";
  else if (chest < 44) size = "L";
  else size = "XL";

  if (waist >= 40 && (size === "S" || size === "M")) size = nextSize(size);
  if (waist <= 30 && size === "XL") size = nextSize(size, -1);
  if (height > 180 && size === "S") size = "M";
  if (height < 155 && size === "XL") size = "L";

  return size;
}

/* ============ PRICE HELPER ============ */
function priceFor(item) {
  const p = products.find((p) => p.id === item.id);
  return item.mode === "rent" ? p.rentalPrice : p.price;
}

/* ============ RENDER PRODUCTS ============ */
function renderProducts() {
  const grid = document.getElementById("productGrid");
  const search = document.getElementById("search").value.toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const sort = document.getElementById("sortFilter").value;
  const onlyMySize = document.getElementById("onlyMySize").checked;

  let list = products.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      (p.name.toLowerCase().includes(search) ||
        p.category.toLowerCase().includes(search)) &&
      (!onlyMySize || !recommendedSize || p.sizes.includes(recommendedSize))
  );

  if (sort === "low") list.sort((a, b) => a.price - b.price);
  if (sort === "high") list.sort((a, b) => b.price - a.price);

  if (list.length === 0) {
    grid.innerHTML = `<p style="padding:20px;color:#8d6e63;">No products match your filters.</p>`;
    return;
  }

  grid.innerHTML = list.map((p) => `
    <div class="card" data-id="${p.id}">
      <img src="${p.image}" alt="${p.name}" />
      <h3>${p.name}</h3>
      <p>Buy: Rs. ${p.price}</p>
      ${p.rentalPrice ? `<p class="rent">Rent: Rs. ${p.rentalPrice}</p>` : ""}
      <p class="category">${p.category} · ⭐ ${p.rating}</p>
      <p class="fabric">${p.fabric} · ${p.occasion}</p>
      ${recommendedSize && p.sizes.includes(recommendedSize)
        ? `<span class="size-badge">Your size: ${recommendedSize}</span>`
        : ""}
      <button data-action="buy">Add to Cart</button>
      ${p.rentalPrice ? `<button data-action="rent">Rent Instead</button>` : ""}
      <button data-action="wishlist">
        ${wishlist.includes(p.id) ? "❤ Wishlisted" : "🤍 Wishlist"}
      </button>
      <button data-action="view">View Details</button>
    </div>
  `).join("");
}

/* ============ EVENT DELEGATION — PRODUCT GRID ============ */
document.getElementById("productGrid").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = +btn.closest(".card").dataset.id;
  const action = btn.dataset.action;
  if (action === "buy") addToCart(id, "buy");
  else if (action === "rent") addToCart(id, "rent");
  else if (action === "wishlist") toggleWishlist(id);
  else if (action === "view") openProductModal(id);
});

/* ============ CART ============ */
function addToCart(id, mode = "buy") {
  const p = products.find((p) => p.id === id);
  if (mode === "rent" && !p.rentalPrice) mode = "buy";
  const item = cart.find((i) => i.id === id && i.mode === mode);
  if (item) item.qty++;
  else cart.push({ id, qty: 1, mode });
  saveCart();
}

function saveCart() {
  localStorage.setItem("dsh_cart", JSON.stringify(cart));
  updateCartUI();
}

function removeFromCart(id, mode) {
  cart = cart.filter((i) => !(i.id === id && i.mode === mode));
  saveCart();
}

function changeQty(id, mode, change) {
  const item = cart.find((i) => i.id === id && i.mode === mode);
  if (!item) return;
  item.qty += change;
  if (item.qty <= 0) {
    removeFromCart(id, mode);
  } else {
    saveCart();
  }
}

function updateCartUI() {
  document.getElementById("cartCount").textContent = cart.reduce((s, i) => s + i.qty, 0);

  const itemsDiv = document.getElementById("cartItems");
  if (cart.length === 0) {
    itemsDiv.innerHTML = `
      <div style="text-align: center; padding: 40px 20px; color: #8d6e63;">
        <div style="font-size: 3rem; margin-bottom: 10px;">🛒</div>
        <h3>Your cart is empty</h3>
        <p style="font-size: 0.9rem; margin-top: 5px;">Add some traditional wear to get started!</p>
      </div>`;
  } else {
    itemsDiv.innerHTML = cart.map((i) => {
      const p = products.find((p) => p.id === i.id);
      return `<div class="cart-item">
        <img src="${p.image}" alt="${p.name}" class="cart-item-img" onclick="openProductModal(${p.id})" style="cursor: pointer;" />
        <div class="cart-item-info" onclick="openProductModal(${p.id})" style="cursor: pointer;">
          <h4>${p.name}</h4>
          <p>${i.mode === "rent" ? 'Rental: Rs. ' + p.rentalPrice : 'Buy: Rs. ' + p.price}</p>
        </div>
        <div class="cart-item-actions">
          <div class="qty-controls">
            <button onclick="changeQty(${i.id}, '${i.mode}', -1)">−</button>
            <span>${i.qty}</span>
            <button onclick="changeQty(${i.id}, '${i.mode}', 1)">+</button>
          </div>
          <button class="remove-btn" onclick="removeFromCart(${i.id}, '${i.mode}')">✕</button>
        </div>
      </div>`;
    }).join("");
  }
  const total = cart.reduce((s, i) => s + priceFor(i) * i.qty, 0);
  document.getElementById("cartTotal").textContent = `Total: Rs. ${total}`;
}

/* ============ WISHLIST ============ */
function toggleWishlist(id) {
  if (wishlist.includes(id)) wishlist = wishlist.filter(x => x !== id);
  else wishlist.push(id);
  localStorage.setItem("dsh_wishlist", JSON.stringify(wishlist));
  document.getElementById("wishCount").textContent = wishlist.length;
  renderProducts();
  renderWishlist();
}

function renderWishlist() {
  const container = document.getElementById("wishlistItems");
  if (wishlist.length === 0) {
    container.innerHTML = `<p style="color:#8d6e63; padding: 20px 0; text-align: center;">Your wishlist is empty.</p>`;
    return;
  }
  container.innerHTML = wishlist.map(id => {
    const p = products.find(p => p.id === id);
    return `<div class="cart-item">
      <img src="${p.image}" alt="${p.name}" class="cart-item-img" onclick="openProductModal(${p.id})" style="cursor: pointer;" />
      <div class="cart-item-info" onclick="openProductModal(${p.id})" style="cursor: pointer;">
        <h4>${p.name}</h4>
        <p>Rs. ${p.price}</p>
      </div>
      <div class="cart-item-actions">
        <button class="remove-btn" onclick="toggleWishlist(${p.id})">✕</button>
      </div>
    </div>`;
  }).join("");
}

/* ============ PRODUCT MODAL ============ */
function openProductModal(id) {
  document.getElementById("cartSidebar").classList.add("hidden");
  document.getElementById("wishlistSidebar").classList.add("hidden");
  document.getElementById("sidebarOverlay").classList.add("hidden");

  const p = products.find((p) => p.id === id);
  const modal = document.getElementById("productModal");
  const productReviews = reviews[id] || [];

  modal.innerHTML = `
    <div class="modal-box">
      <button class="close-btn" onclick="closeModal('productModal')">✕</button>
      <img src="${p.image}" alt="${p.name}" />
      <h2>${p.name}</h2>
      <p><strong>Category:</strong> ${p.category}</p>
      <p><strong>Fabric:</strong> ${p.fabric}</p>
      <p><strong>Occasion:</strong> ${p.occasion}</p>
      <p><strong>Rating:</strong> ⭐ ${p.rating}</p>
      <p><strong>Available sizes:</strong> ${p.sizes.join(", ")}</p>
      <p><strong>Buy price:</strong> Rs. ${p.price}</p>
      ${p.rentalPrice ? `<p><strong>Rental price:</strong> Rs. ${p.rentalPrice}</p>` : ""}
      ${recommendedSize && p.sizes.includes(recommendedSize)
        ? `<p style="color:#6b1f2a;"><strong>Your size:</strong> ${recommendedSize}</p>`
        : ""}
      <button onclick="addToCart(${p.id}, 'buy')">Add to Cart</button>
      ${p.rentalPrice ? `<button onclick="addToCart(${p.id}, 'rent')">Rent Instead</button>` : ""}
      <hr style="margin:14px 0;border-color:#e8d9b5;" />
      <h3>Reviews</h3>
      <div id="reviewList">
        ${productReviews.length === 0
          ? `<p style="color:#8d6e63;">No reviews yet.</p>`
          : productReviews.map((r) => `<p>⭐ ${r.stars} — ${r.text}</p>`).join("")}
      </div>
      <form onsubmit="addReview(event, ${p.id})" style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
        <select id="reviewStars" required>
          <option value="">Stars</option>
          <option>1</option><option>2</option><option>3</option><option>4</option><option>5</option>
        </select>
        <input id="reviewText" placeholder="Write a review..." required style="flex:1;min-width:150px;padding:8px;border:1px solid #c9a227;border-radius:8px;" />
        <button type="submit">Add Review</button>
      </form>
    </div>
  `;
  modal.classList.remove("hidden");
}

function addReview(e, id) {
  e.preventDefault();
  const stars = document.getElementById("reviewStars").value;
  const text = document.getElementById("reviewText").value;
  
  const validPattern = /[a-zA-Z]{3,}/;
  if (!validPattern.test(text)) {
    alert("Please write a proper review (at least 3 letters).");
    return;
  }

  if (!reviews[id]) reviews[id] = [];
  reviews[id].push({ stars, text });
  localStorage.setItem("dsh_reviews", JSON.stringify(reviews));
  openProductModal(id);
}

function closeModal(id) {
  document.getElementById(id).classList.add("hidden");
}

/* ============ CHECKOUT ============ */
document.getElementById("checkoutBtn").onclick = () => {
  if (cart.length === 0) return alert("Your cart is empty!");
  const modal = document.getElementById("checkoutModal");
  let total = 0;
  const rows = cart.map((i) => {
    const p = products.find((p) => p.id === i.id);
    const line = priceFor(i) * i.qty;
    total += line;
    return `<p>${p.name}${i.mode === "rent" ? ' <span class="rental-tag">(RENTAL)</span>' : ""} × ${i.qty} — Rs. ${line}</p>`;
  }).join("");
  
  modal.innerHTML = `
    <div class="modal-box">
      <h2>Checkout Summary</h2>
      ${rows}
      <hr style="margin:12px 0;border-color:#e8d9b5;" />
      <p><strong>Grand Total: Rs. ${total}</strong></p>
      <p style="font-size:0.8rem;color:#8d6e63;">Rental items must be returned in original condition.</p>
      <button onclick="confirmOrder()">Confirm Order</button>
      <button onclick="closeModal('checkoutModal')">Cancel</button>
    </div>
  `;
  modal.classList.remove("hidden");
};

function confirmOrder() {
  alert("Order placed! Dhanyabad for shopping with DauraSuruwal House.");
  cart = [];
  saveCart();
  closeModal("checkoutModal");
  document.getElementById("cartSidebar").classList.add("hidden");
  document.getElementById("sidebarOverlay").classList.add("hidden");
}

/* ============ FIT PROFILE ============ */
document.getElementById("fitForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const result = document.getElementById("sizeResult");
  try {
    const chest = +document.getElementById("chest").value;
    const waist = +document.getElementById("waist").value;
    const height = +document.getElementById("height").value;

    if (chest < 20 || chest > 60)
      throw new Error("Chest must be between 20 and 60 inches.");
    if (waist < 20 || waist > 60)
      throw new Error("Waist must be between 20 and 60 inches.");
    if (height < 100 || height > 220)
      throw new Error("Height must be between 100 and 220 cm.");

    profile = { chest, waist, height };
    recommendedSize = getRecommendedSize(profile);
    result.textContent = `Your recommended size: ${recommendedSize}`;
    result.style.color = "#b8860b";
    renderProducts();
  } catch (error) {
    result.textContent = `⚠ ${error.message}`;
    result.style.color = "#c0392b";
  }
});

/* ============ FILTERS + UI ============ */
["search", "categoryFilter", "sortFilter", "onlyMySize"].forEach((id) => {
  document.getElementById(id).addEventListener("input", renderProducts);
});

document.getElementById("cartBtn").onclick = () => {
  document.getElementById("cartSidebar").classList.remove("hidden");
  document.getElementById("sidebarOverlay").classList.remove("hidden");
};
document.getElementById("closeCart").onclick = () => {
  document.getElementById("cartSidebar").classList.add("hidden");
  document.getElementById("sidebarOverlay").classList.add("hidden");
};

document.getElementById("wishlistBtn").onclick = () => {
  document.getElementById("wishlistSidebar").classList.remove("hidden");
  document.getElementById("sidebarOverlay").classList.remove("hidden");
};
document.getElementById("closeWishlist").onclick = () => {
  document.getElementById("wishlistSidebar").classList.add("hidden");
  document.getElementById("sidebarOverlay").classList.add("hidden");
};

/* Clicking the overlay closes the sidebars */
document.getElementById("sidebarOverlay").onclick = () => {
  document.getElementById("cartSidebar").classList.add("hidden");
  document.getElementById("wishlistSidebar").classList.add("hidden");
  document.getElementById("sidebarOverlay").classList.add("hidden");
};

/* ============ INIT ============ */
renderProducts();
updateCartUI();
renderWishlist();
document.getElementById("wishCount").textContent = wishlist.length;