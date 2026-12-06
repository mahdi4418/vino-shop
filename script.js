// 1. دیتابیس محصولات
const products = [
  { id: 1, name: "Bleu de Chanel", brand: "CHANEL", price: 8500000, category: "men", image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?q=80&w=1000", desc: "رایحه‌ای چوبی و معطر." },
  { id: 2, name: "Sauvage Elixir", brand: "DIOR", price: 9200000, category: "men", image: "https://images.unsplash.com/photo-1616949755610-8c9bbc08f138?q=80&w=1000", desc: "نسخه غلیظ و اسرارآمیز." },
  { id: 3, name: "Oud Wood", brand: "TOM FORD", price: 15000000, category: "unisex", image: "https://images.unsplash.com/photo-1585218356057-dc27da642991?q=80&w=1000", desc: "عود کمیاب و لوکس." },
  { id: 4, name: "Aventus", brand: "CREED", price: 18000000, category: "men", image: "https://images.unsplash.com/photo-1523293182086-7651a899d37f?q=80&w=1000", desc: "افسانه‌ای‌ترین عطر مردانه." },
  { id: 5, name: "Baccarat Rouge 540", brand: "MFK", price: 22000000, category: "unisex", image: "https://images.unsplash.com/photo-1610461888750-10bfc601b874?q=80&w=1000", desc: "شاهکار مدرن." }
];

let cart = JSON.parse(localStorage.getItem('vino_cart')) || [];

// 2. تنظیمات اولیه (Lenis & GSAP)
const lenis = new Lenis({ duration: 1.2, smoothWheel: true });
function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
requestAnimationFrame(raf);

gsap.registerPlugin(ScrollTrigger);

// 3. پیش‌لودر
window.addEventListener('load', () => {
  const tl = gsap.timeline();
  tl.to('.preloader-progress', { width: '100%', duration: 1.5, ease: 'power3.inOut' })
    .to('.preloader', { y: '-100%', duration: 0.8, ease: 'power3.inOut' }, '+=0.2')
    .from('.huge-text', { y: 100, opacity: 0, duration: 1, ease: 'power3.out' }, '-=0.5')
    .from('.hero-subtitle', { y: 20, opacity: 0, duration: 0.8 }, '-=0.5')
    .from('.btn-gold', { y: 20, opacity: 0, duration: 0.8 }, '-=0.5');
    
  initTypewriter();
  initHorizontalScroll();
  initTilt();
});

// 4. افکت تایپ رایتر
function initTypewriter() {
  const el = document.querySelector('.typewriter');
  const text = el.getAttribute('data-text');
  let i = 0;
  el.textContent = '';
  function type() {
    if (i < text.length) { el.textContent += text.charAt(i); i++; setTimeout(type, 50); }
  }
  setTimeout(type, 2500);
}

// 5. اسکرول افقی با GSAP
function initHorizontalScroll() {
  const track = document.getElementById('horizontal-track');
  // رندر محصولات در ترک افقی
  track.innerHTML = products.slice(0,4).map(p => `
    <div class="h-card">
      <img src="${p.image}" alt="${p.name}">
      <div class="h-card-info">
        <h3>${p.name}</h3>
        <div class="h-price">${p.price.toLocaleString()} تومان</div>
      </div>
    </div>
  `).join('');

  gsap.to(track, {
    x: () => -(track.scrollWidth - window.innerWidth + 60),
    ease: "none",
    scrollTrigger: {
      trigger: ".horizontal-scroll-section",
      start: "top top",
      end: () => "+=" + track.scrollWidth,
      pin: true,
      scrub: 1,
      invalidateOnRefresh: true
    }
  });
}

// 6. افکت 3D Tilt
function initTilt() {
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = (y - centerY) / 20;
      const rotateY = (centerX - x) / 20;
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = `perspective(1000px) rotateX(0) rotateY(0)`;
    });
  });
}

// 7. نشانگر موس سفارشی
const cursorDot = document.getElementById('cursor-dot');
const cursorRing = document.getElementById('cursor-ring');
window.addEventListener('mousemove', (e) => {
  cursorDot.style.left = e.clientX + 'px';
  cursorDot.style.top = e.clientY + 'px';
  setTimeout(() => {
    cursorRing.style.left = e.clientX + 'px';
    cursorRing.style.top = e.clientY + 'px';
  }, 50);
});
document.addEventListener('mouseover', (e) => {
  if(e.target.closest('a, button, .h-card, .p-card')) cursorRing.classList.add('hover');
});
document.addEventListener('mouseout', () => cursorRing.classList.remove('hover'));

// 8. ناوبری (SPA)
function navigateTo(viewId) {
  document.querySelectorAll('.view-section').forEach(s => s.classList.remove('is-active'));
  document.getElementById(`${viewId}-view`).classList.add('is-active');
  document.querySelectorAll('.nav-link').forEach(btn => btn.classList.remove('is-active'));
  const activeBtn = document.querySelector(`.nav-link[data-target="${viewId}"]`);
  if(activeBtn) activeBtn.classList.add('is-active');
  lenis.scrollTo(0, { immediate: true });
  
  if(viewId === 'shop') renderShop();
}

// 9. رندر کردن فروشگاه
function renderShop() {
  const grid = document.getElementById('all-products');
  grid.innerHTML = products.map(p => `
    <div class="p-card">
      <img src="${p.image}" alt="${p.name}">
      <div class="p-info">
        <div class="p-title">${p.name}</div>
        <div class="p-price">${p.price.toLocaleString()} تومان</div>
        <button class="add-btn" onclick="addToCart(${p.id})">افزودن به سبد</button>
      </div>
    </div>
  `).join('');
}

// 10. سبد خرید (منطق ساده شده)
function toggleCart(show) {
  document.getElementById('cart-drawer').classList.toggle('active', show);
  document.getElementById('cart-backdrop').classList.toggle('active', show);
}

function addToCart(id) {
  const p = products.find(x => x.id === id);
  const exist = cart.find(x => x.id === id);
  if(exist) exist.qty++;
  else cart.push({...p, qty: 1});
  localStorage.setItem('vino_cart', JSON.stringify(cart));
  updateCartUI();
  toggleCart(true);
}

function updateCartUI() {
  document.getElementById('cart-count').innerText = cart.reduce((s, i) => s + i.qty, 0);
  const container = document.getElementById('cart-items');
  if(cart.length === 0) {
    container.innerHTML = '<p style="text-align:center;color:#666;">سبد خالی است.</p>';
    document.getElementById('cart-total').innerText = "۰";
    return;
  }
  let total = 0;
  container.innerHTML = cart.map(i => {
    total += i.price * i.qty;
    return `<div style="display:flex; gap:10px; margin-bottom:15px; border-bottom:1px solid #222; padding-bottom:10px;">
      <img src="${i.image}" style="width:50px; height:50px; border-radius:5px;">
      <div><div>${i.name} (${i.qty})</div><div style="color:var(--gold);">${(i.price*i.qty).toLocaleString()}</div></div>
    </div>`;
  }).join('');
  document.getElementById('cart-total').innerText = total.toLocaleString() + " تومان";
}

function openShopSearch() { navigateTo('shop'); setTimeout(() => document.getElementById('search-input').focus(), 500); }
function clearFilters() { navigateTo('shop'); }
function toggleMobileMenu() { document.getElementById('mobile-nav').classList.toggle('active'); }
function openCheckout() { alert("به زودی به درگاه متصل می‌شود."); }
function toggleWishlistDrawer() { alert("بخش علاقه‌مندی‌ها در حال توسعه است."); }

// لود اولیه سبد خرید
updateCartUI();
