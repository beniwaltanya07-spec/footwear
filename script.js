// ── Cart State ──────────────────────────────────────────────
let cart = [];

// ── DOM References ───────────────────────────────────────────
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
const searchBtn = document.getElementById('searchBtn');
const closeSearch = document.getElementById('closeSearch');
const searchOverlay = document.getElementById('searchOverlay');
const searchInput = document.getElementById('searchInput');
const cartBtn = document.getElementById('cartBtn');
const closeCart = document.getElementById('closeCart');
const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');
const cartItemsEl = document.getElementById('cartItems');
const cartFooter = document.getElementById('cartFooter');
const cartCountEl = document.getElementById('cartCount');
const cartTotalEl = document.getElementById('cartTotal');
const toast = document.getElementById('toast');
const backToTop = document.getElementById('backToTop');
const productsGrid = document.getElementById('productsGrid');
const contactForm = document.getElementById('contactForm');
const startShoppingBtn = document.getElementById('startShoppingBtn');

// ── Navbar Scroll ─────────────────────────────────────────────
window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
    backToTop.classList.toggle('visible', window.scrollY > 400);
});

// ── Back to Top ───────────────────────────────────────────────
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ── Hamburger ─────────────────────────────────────────────────
hamburger.addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

// ── Search ────────────────────────────────────────────────────
searchBtn.addEventListener('click', () => {
    searchOverlay.classList.add('active');
    searchInput.focus();
});
closeSearch.addEventListener('click', () => searchOverlay.classList.remove('active'));
searchOverlay.addEventListener('click', (e) => { if (e.target === searchOverlay) searchOverlay.classList.remove('active'); });

searchInput.addEventListener('input', () => {
    const q = searchInput.value.toLowerCase().trim();
    document.querySelectorAll('.product-card').forEach(card => {
        const name = card.querySelector('h3').textContent.toLowerCase();
        const desc = card.querySelector('.product-desc').textContent.toLowerCase();
        card.classList.toggle('hidden', q !== '' && !name.includes(q) && !desc.includes(q));
    });
});

// ── Category Filter ───────────────────────────────────────────
document.querySelectorAll('.cat-card').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.cat-card').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        document.querySelectorAll('.product-card').forEach(card => {
            card.classList.toggle('hidden', filter !== 'all' && card.dataset.category !== filter);
        });
        // Scroll to collection
        document.getElementById('collection').scrollIntoView({ behavior: 'smooth' });
    });
});

// ── Cart Sidebar ──────────────────────────────────────────────
function openCart() {
    cartSidebar.classList.add('open');
    cartOverlay.classList.add('active');
}
function closeCartFn() {
    cartSidebar.classList.remove('open');
    cartOverlay.classList.remove('active');
}

cartBtn.addEventListener('click', openCart);
closeCart.addEventListener('click', closeCartFn);
cartOverlay.addEventListener('click', closeCartFn);
if (startShoppingBtn) startShoppingBtn.addEventListener('click', closeCartFn);

// ── Add to Cart ───────────────────────────────────────────────
document.querySelectorAll('.add-cart').forEach(btn => {
    btn.addEventListener('click', () => {
        const name = btn.dataset.name;
        const price = parseInt(btn.dataset.price);
        const existing = cart.find(i => i.name === name);
        if (existing) {
            existing.qty++;
        } else {
            const emoji = btn.closest('.product-card').querySelector('.product-emoji').textContent.trim();
            cart.push({ name, price, qty: 1, emoji });
        }
        updateCart();
        showToast(`✅ ${name} added to cart!`);
        btn.textContent = 'Added ✓';
        setTimeout(() => btn.textContent = 'Add to Cart', 1500);
    });
});

// ── Update Cart UI ────────────────────────────────────────────
function updateCart() {
    const totalItems = cart.reduce((s, i) => s + i.qty, 0);
    const totalPrice = cart.reduce((s, i) => s + i.price * i.qty, 0);
    cartCountEl.textContent = totalItems;

    if (cart.length === 0) {
        cartItemsEl.innerHTML = `
      <div class="empty-cart">
        <p>👟</p>
        <p>Your cart is empty!</p>
        <a href="#collection" class="btn-primary" id="startShoppingBtn">Start Shopping</a>
      </div>`;
        cartFooter.style.display = 'none';
        document.getElementById('startShoppingBtn').addEventListener('click', closeCartFn);
    } else {
        cartItemsEl.innerHTML = cart.map((item, idx) => `
      <div class="cart-item">
        <span class="cart-item-emoji">${item.emoji}</span>
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <p>₹${item.price.toLocaleString('en-IN')} × ${item.qty}</p>
        </div>
        <button class="cart-item-remove" data-idx="${idx}">🗑</button>
      </div>`).join('');
        cartFooter.style.display = 'block';
        cartTotalEl.textContent = `₹${totalPrice.toLocaleString('en-IN')}`;

        cartItemsEl.querySelectorAll('.cart-item-remove').forEach(btn => {
            btn.addEventListener('click', () => {
                const i = parseInt(btn.dataset.idx);
                cart.splice(i, 1);
                updateCart();
            });
        });
    }
}

// ── Toast ─────────────────────────────────────────────────────
function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
}

// ── Contact Form ──────────────────────────────────────────────
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('✉️ Message sent! We\'ll get back to you soon.');
        contactForm.reset();
    });
}

// ── Smooth scroll for anchor links ───────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
        const href = a.getAttribute('href');
        if (href === '#') return;
        const target = document.querySelector(href);
        if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
    });
});

// ── Intersection Observer (fade-in cards) ────────────────────
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('.product-card, .cat-card, .deal-card, .testimonial-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
});

// ── Checkout Button ───────────────────────────────────────────
document.querySelector('.checkout-btn')?.addEventListener('click', () => {
    if (cart.length === 0) return;
    showToast('🎉 Order placed successfully! Thank you!');
    cart = [];
    updateCart();
    closeCartFn();
});

// ── Init ──────────────────────────────────────────────────────
updateCart();
