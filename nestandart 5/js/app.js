// ============ НЕСТАНДАРТНЫЙ ОТДЫХ® ============

// === НАСТРОЙКИ ===
const TG_BOT = 'nestandart_phuket_bot';            // имя Telegram-бота (без @)
const WA_PHONE = '66804894595';       // WhatsApp без + и пробелов

// === CITY STATE ===
const CITIES = {
  phuket:  { name: 'Пхукет',  prep: 'на', loc: 'Пхукете',  dat: 'Пхукету' },
  pattaya: { name: 'Паттайя', prep: 'в',  loc: 'Паттайе',  dat: 'Паттайе' }
};
let currentCity = localStorage.getItem('nestandart_city') || null;

function applyCity(cityKey) {
  if (!CITIES[cityKey]) return;
  currentCity = cityKey;
  localStorage.setItem('nestandart_city', cityKey);
  const c = CITIES[cityKey];

  // Update hero third line
  const heroPrep = document.getElementById('heroCityPrep');
  const heroCity = document.getElementById('heroCityName');
  if (heroPrep && heroCity) {
    heroCity.classList.add('swap');
    setTimeout(() => {
      heroPrep.textContent = c.prep;
      heroCity.textContent = c.loc;
      setTimeout(() => heroCity.classList.remove('swap'), 400);
    }, 200);
  }

  // Update nav city switch
  const csName = document.getElementById('csName');
  if (csName) csName.textContent = c.name;

  // Update tagline
  const taglineP = document.querySelector('.hero-tagline p');
  if (taglineP) {
    taglineP.innerHTML = `Авторские туры ${c.prep === 'на' ? 'на ' + c.loc : 'в ' + c.loc}.<br>Не пакетный туризм — а ваш личный маршрут.`;
  }

  // Update marquee — accent on chosen city
  document.querySelectorAll('.marquee-track span').forEach(s => {
    const txt = s.textContent.trim();
    if (txt === 'ПХУКЕТ' || txt === 'ПАТТАЙЯ') {
      s.style.opacity = (txt.toLowerCase() === c.name.toLowerCase()) ? '1' : '0.5';
    }
  });
}

// === LOADER ===
document.body.classList.add('loading');

const loader = document.getElementById('loader');
const loaderBar = document.getElementById('loaderBar');
const loaderPct = document.getElementById('loaderPct');
const cityChooser = document.getElementById('cityChooser');

let progress = 0;
const loaderInterval = setInterval(() => {
  progress += Math.random() * 12;
  if (progress >= 100) {
    progress = 100;
    clearInterval(loaderInterval);
    setTimeout(() => {
      loader.classList.add('hidden');

      // If city not chosen yet → show chooser. Otherwise → straight to site.
      if (!currentCity) {
        showCityChooser();
      } else {
        applyCity(currentCity);
        document.body.classList.remove('loading');
        startRandomGlitch();
      }
    }, 400);
  }
  loaderBar.style.width = progress + '%';
  loaderPct.textContent = String(Math.floor(progress)).padStart(3, '0');
}, 90);

// === CITY CHOOSER ===
function showCityChooser() {
  if (!cityChooser) {
    // Fallback if chooser missing
    applyCity('phuket');
    document.body.classList.remove('loading');
    startRandomGlitch();
    return;
  }
  cityChooser.classList.add('show');
}

function hideCityChooser() {
  if (!cityChooser) return;
  cityChooser.classList.add('hide');
  setTimeout(() => {
    cityChooser.style.display = 'none';
    document.body.classList.remove('loading');
    startRandomGlitch();
  }, 500);
}

// City word click handlers
document.querySelectorAll('.cc-word').forEach(w => {
  w.addEventListener('click', () => {
    const city = w.dataset.city;
    applyCity(city);
    hideCityChooser();
  });
});

// Skip = default Phuket
const ccSkip = document.getElementById('ccSkip');
if (ccSkip) {
  ccSkip.addEventListener('click', () => {
    applyCity('phuket');
    hideCityChooser();
  });
}

// City switch button (in nav) - toggle between cities
const citySwitch = document.getElementById('citySwitch');
if (citySwitch) {
  citySwitch.addEventListener('click', () => {
    const next = currentCity === 'phuket' ? 'pattaya' : 'phuket';
    applyCity(next);
  });
}

// === RANDOM GLITCH on hero title ===
function startRandomGlitch() {
  const heroTitle = document.querySelector('.hero-title');
  if (!heroTitle) return;

  function triggerGlitch() {
    heroTitle.classList.add('glitch-active');
    setTimeout(() => {
      heroTitle.classList.remove('glitch-active');
    }, 200 + Math.random() * 300);

    // Next glitch in 3-8 seconds
    setTimeout(triggerGlitch, 3000 + Math.random() * 5000);
  }

  setTimeout(triggerGlitch, 2000);
}

// === MOBILE MENU ===
const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');
if (navToggle && mobileMenu) {
  navToggle.addEventListener('click', () => mobileMenu.classList.toggle('open'));
  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => mobileMenu.classList.remove('open'));
  });
}

// === CITY ROTATOR (deprecated — replaced by explicit chooser) ===
// kept empty for backward compat

// === FILTERS ===
const filterBtns = document.querySelectorAll('.filter-btn');
const tCards = document.querySelectorAll('.t-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;

    tCards.forEach(card => {
      if (filter === 'all' || card.dataset.cat === filter) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });

    const track = document.getElementById('dragTrack');
    if (track) track.scrollTo({ left: 0, behavior: 'smooth' });
  });
});

// === DRAG SCROLL ===
const dragWrap = document.getElementById('dragWrap');
const dragTrack = document.getElementById('dragTrack');
const dragBar = document.getElementById('dragBar');
let hasDragged = false;

if (dragWrap && dragTrack) {
  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;
  let moveDistance = 0;

  const updateProgress = () => {
    const maxScroll = dragTrack.scrollWidth - dragTrack.clientWidth;
    if (maxScroll <= 0) {
      dragBar.style.width = '100%';
      return;
    }
    const pct = (dragTrack.scrollLeft / maxScroll) * 100;
    dragBar.style.width = Math.max(10, pct) + '%';
  };

  dragWrap.addEventListener('mousedown', (e) => {
    isDown = true;
    moveDistance = 0;
    hasDragged = false;
    dragWrap.classList.add('dragging');
    startX = e.pageX - dragTrack.offsetLeft;
    scrollLeft = dragTrack.scrollLeft;
  });

  dragWrap.addEventListener('mouseleave', () => {
    isDown = false;
    dragWrap.classList.remove('dragging');
  });

  dragWrap.addEventListener('mouseup', () => {
    isDown = false;
    dragWrap.classList.remove('dragging');
    if (moveDistance > 5) hasDragged = true;
    setTimeout(() => { hasDragged = false; }, 50);
  });

  dragWrap.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - dragTrack.offsetLeft;
    const walk = (x - startX) * 1.5;
    moveDistance = Math.abs(walk);
    dragTrack.scrollLeft = scrollLeft - walk;
  });

  dragTrack.addEventListener('scroll', updateProgress);

  dragWrap.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      dragTrack.scrollLeft += e.deltaY;
    }
  }, { passive: false });

  setTimeout(updateProgress, 100);
}

// === BOT LINKS ===
function tgLink(tourId) {
  return `https://t.me/${TG_BOT}?start=${tourId}`;
}
function waLink(tourName) {
  const msg = encodeURIComponent(`Здравствуйте! Интересует тур: ${tourName}`);
  return `https://wa.me/${WA_PHONE}?text=${msg}`;
}

const bigBookBtn = document.getElementById('bigBookBtn');
if (bigBookBtn) bigBookBtn.href = tgLink('general');

// === BOOKING MODAL ===
const modal = document.getElementById('modal');
const modalTour = document.getElementById('modalTour');
const modalNum = document.getElementById('modalNum');
const modalTg = document.getElementById('modalTg');
const modalWa = document.getElementById('modalWa');

tCards.forEach(card => {
  card.addEventListener('click', (e) => {
    if (hasDragged) return;

    const tourId = card.dataset.id || 'general';
    const tourName = card.querySelector('h3')?.textContent || 'Тур';
    const tourNum = card.querySelector('.t-card-num')?.textContent || '00';

    if (modalTour) modalTour.textContent = tourName;
    if (modalNum) modalNum.textContent = tourNum;
    if (modalTg) modalTg.href = tgLink(tourId);
    if (modalWa) modalWa.href = waLink(tourName);

    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  });
});

function closeModal(e) {
  if (e.target.id === 'modal') closeModalForce();
}
function closeModalForce() {
  modal.classList.remove('open');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModalForce();
});

window.closeModal = closeModal;
window.closeModalForce = closeModalForce;

// === PARALLAX EFFECT ===
// Multi-layer parallax: hero title, section titles, cards
const parallaxItems = [];

function initParallax() {
  // Hero title — slower scroll than content
  document.querySelectorAll('.hero-title').forEach(el => {
    parallaxItems.push({ el, speed: -0.3, type: 'translateY' });
  });

  // Section big titles — subtle parallax
  document.querySelectorAll('.tours-title, .blog-title, .manifesto-title, .contact-title').forEach(el => {
    parallaxItems.push({ el, speed: -0.15, type: 'translateY' });
  });

  // City pill — slight reverse
  document.querySelectorAll('.city-pill').forEach(el => {
    parallaxItems.push({ el, speed: 0.2, type: 'translateY' });
  });

  // Marquee tracks — horizontal parallax intensified on scroll
  document.querySelectorAll('.marquee-track').forEach(el => {
    parallaxItems.push({ el, speed: -0.5, type: 'translateX-extra' });
  });

  // Card images — internal parallax
  document.querySelectorAll('.t-card-img svg').forEach(el => {
    parallaxItems.push({ el, speed: 0.1, type: 'translateY-scale' });
  });
}

let ticking = false;
let lastScrollY = 0;

function onScroll() {
  lastScrollY = window.scrollY;
  if (!ticking) {
    requestAnimationFrame(updateParallax);
    ticking = true;
  }
}

function updateParallax() {
  const winH = window.innerHeight;

  parallaxItems.forEach(({ el, speed, type }) => {
    const rect = el.getBoundingClientRect();
    const elTop = rect.top;
    const elBottom = rect.bottom;

    // Only animate if in viewport (with buffer)
    if (elBottom < -200 || elTop > winH + 200) return;

    // Distance from center of viewport
    const distanceFromCenter = (elTop + rect.height / 2) - winH / 2;
    const offset = distanceFromCenter * speed * 0.1;

    if (type === 'translateY') {
      el.style.transform = `translateY(${offset}px)`;
    } else if (type === 'translateX-extra') {
      // For marquee, additive — preserve marquee animation
      const baseAnim = el.style.transform || '';
      el.style.setProperty('--parallax-x', `${offset}px`);
    } else if (type === 'translateY-scale') {
      const scale = 1 + Math.abs(offset) * 0.001;
      el.style.transform = `translateY(${offset * 0.5}px) scale(${Math.min(scale, 1.15)})`;
    }
  });

  ticking = false;
}

// Init after page loads
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  initParallax();
  window.addEventListener('scroll', onScroll, { passive: true });
  // Initial call
  updateParallax();
}

// === MOUSE PARALLAX on hero ===
const heroSection = document.querySelector('.hero');
const heroTitle = document.querySelector('.hero-title');

if (heroSection && heroTitle && window.matchMedia('(min-width: 800px)').matches) {
  let mouseX = 0, mouseY = 0;
  let targetX = 0, targetY = 0;

  heroSection.addEventListener('mousemove', (e) => {
    const rect = heroSection.getBoundingClientRect();
    targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 30;
    targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 20;
  });

  heroSection.addEventListener('mouseleave', () => {
    targetX = 0;
    targetY = 0;
  });

  function smoothMouseParallax() {
    mouseX += (targetX - mouseX) * 0.08;
    mouseY += (targetY - mouseY) * 0.08;

    heroTitle.querySelectorAll('.ht-line').forEach((line, i) => {
      const depth = i === 0 ? 1 : 1.3;
      line.style.transform = `translate(${mouseX * depth}px, ${mouseY * depth}px)`;
    });

    requestAnimationFrame(smoothMouseParallax);
  }
  smoothMouseParallax();
}

// === SCROLL REVEAL ===
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

document.querySelectorAll('.t-card, .blog-card, .m-num, .contact-block').forEach(el => {
  el.classList.add('reveal');
  revealObserver.observe(el);
});
