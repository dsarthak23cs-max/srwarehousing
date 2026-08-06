/* ==================================================
   main.js — loader, mobile menu, scroll animations,
   gallery slider, and Formspree AJAX handling
   ================================================== */

document.addEventListener('DOMContentLoaded', function () {
  /* ---------- Loader ---------- */
  const loader = document.getElementById('loader');
  if (loader) setTimeout(()=> { loader.style.display = 'none'; }, 600);

  /* ---------- Mobile menu ---------- */
  const hamburgerBtns = document.querySelectorAll('.hamburger');
  if (!document.querySelector('.mobile-menu')) {
    const menu = document.createElement('div');
    menu.className = 'mobile-menu';
    menu.innerHTML = `
      <a href="index.html">Home</a>
      <a href="about.html">About</a>
      <a href="services.html">Services</a>
      <a href="gallery.html">Gallery</a>
      <a href="quote.html">Request a Quote</a>
      <a href="contact.html">Contact</a>
    `;
    document.body.appendChild(menu);
  }
  const mobileMenuEl = document.querySelector('.mobile-menu');
  let overlay = document.querySelector('.menu-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'menu-overlay';
    document.body.appendChild(overlay);
  }

  let menuOpen = false;
  function openMenu(h) {
    h.classList.add('active');
    mobileMenuEl.classList.add('open');
    overlay.classList.add('visible');
    document.body.style.overflow = 'hidden';
    menuOpen = true;
  }
  function closeMenu(h) {
    h.classList.remove('active');
    mobileMenuEl.classList.remove('open');
    overlay.classList.remove('visible');
    document.body.style.overflow = '';
    menuOpen = false;
  }
  hamburgerBtns.forEach(h => {
    h.addEventListener('click', ()=> {
      if (h.classList.contains('active')) closeMenu(h); else openMenu(h);
    });
  });
  overlay.addEventListener('click', ()=> {
    hamburgerBtns.forEach(h => h.classList.remove('active'));
    mobileMenuEl.classList.remove('open'); overlay.classList.remove('visible');
    document.body.style.overflow = '';
    menuOpen = false;
  });
  document.addEventListener('keydown', (e)=> { if (e.key === 'Escape') overlay.click(); });

  /* ---------- Intersection Observer for fade-in ---------- */
  const animItems = document.querySelectorAll('.hero-card, .page-card, .service, .gallery-section .page-title, .stat');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('fade-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    animItems.forEach(el => obs.observe(el));
  } else {
    animItems.forEach(el => el.classList.add('fade-in'));
  }

  /* ---------- Smooth anchor scroll ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href.length > 1) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ---------- Gallery slider (if present) ---------- */
  (function initSlider() {
    const slides = document.querySelectorAll('.slide');
    const dotsContainer = document.getElementById('dots');
    if (!slides || slides.length === 0 || !dotsContainer) return;

    let currentIndex = 0;
    // create dots
    slides.forEach((_, i) => {
      const dot = document.createElement('span');
      dot.onclick = () => showSlide(i);
      dotsContainer.appendChild(dot);
    });
    const dots = dotsContainer.querySelectorAll('span');

    function showSlide(index) {
      slides[currentIndex].classList.remove('active');
      dots[currentIndex].classList.remove('active-dot');
      currentIndex = index;
      slides[currentIndex].classList.add('active');
      dots[currentIndex].classList.add('active-dot');
    }
    function nextSlide() {
      let newIndex = currentIndex + 1;
      if (newIndex >= slides.length) newIndex = 0;
      showSlide(newIndex);
    }
    function prevSlide() {
      let newIndex = currentIndex - 1;
      if (newIndex < 0) newIndex = slides.length - 1;
      showSlide(newIndex);
    }
    // attach to global functions used by HTML buttons
    window.nextSlide = nextSlide;
    window.prevSlide = prevSlide;

    // auto slide
    let auto = setInterval(nextSlide, 4000);
    // pause on hover
    const sliderEl = document.querySelector('.slider');
    if (sliderEl) {
      sliderEl.addEventListener('mouseenter', ()=> clearInterval(auto));
      sliderEl.addEventListener('mouseleave', ()=> auto = setInterval(nextSlide, 4000));
    }
    // init
    showSlide(0);
  })();

  /* ---------- Formspree AJAX handling ---------- */
  (function formHandler() {
    const endpoint = 'https://formspree.io/f/mpwkpddd'; // your endpoint
    function showMsg(form, cls, txt) {
      let s = form.querySelector('.form-status');
      if (!s) {
        s = document.createElement('div');
        s.className = 'form-status';
        form.appendChild(s);
      }
      s.className = 'form-status ' + cls;
      s.textContent = txt;
      s.style.display = 'block';
    }

    function handleForm(formEl) {
      formEl.addEventListener('submit', function(e) {
        e.preventDefault();
        const hp = formEl.querySelector('input[name="hp-field"]');
        if (hp && hp.value) return; // honeypot

        const required = Array.from(formEl.querySelectorAll('[required]'));
        for (let el of required) {
          if (!el.value.trim()) { showMsg(formEl,'error','Please fill all required fields.'); el.focus(); return; }
        }

        const data = new FormData(formEl);
        const btn = formEl.querySelector('button[type="submit"]');
        const oldText = btn ? btn.textContent : null;
        if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }

        fetch(endpoint, { method:'POST', headers:{'Accept':'application/json'}, body: data })
          .then(resp => {
            if (resp.ok) return resp.json();
            return resp.json().then(err => Promise.reject(err));
          })
          .then(() => {
            showMsg(formEl,'success','Thank you — we received your message and will contact you shortly.');
            formEl.reset();
          }).catch(err => {
            console.error(err);
            showMsg(formEl,'error','There was a problem sending your message. Please try again later.');
          }).finally(()=> {
            if (btn) { btn.disabled = false; btn.textContent = oldText || 'Submit'; }
          });
      });
    }
    document.querySelectorAll('form[data-form="formspree"]').forEach(f => handleForm(f));
  })();

});
