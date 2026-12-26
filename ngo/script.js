/**
 * Mahayogdan Foundation — Interactive Frontend Controller
 */
document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('siteHeader');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const langToggle = document.getElementById('langToggle');
  const toast = document.getElementById('toast');

  // 1. Sticky header shadow on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 12) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // 2. Mobile navigation drawer toggle
  const setDrawerState = (open) => {
    if (!mobileMenuBtn || !mobileDrawer) return;
    mobileDrawer.classList.toggle('open', open);
    mobileMenuBtn.classList.toggle('is-open', open);
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = !mobileDrawer.classList.contains('open');
      setDrawerState(isOpen);
    });

    mobileDrawer.addEventListener('click', (e) => {
      if (e.target === mobileDrawer) setDrawerState(false);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerState(false));
    });
  }

  // 3. Bilingual EN / HI Toggle (with localStorage persistence & mobile drawer sync)
  const langToggles = document.querySelectorAll('.lang-toggle');
  let currentLang = localStorage.getItem('myf_lang') === 'hi' ? 'hi' : 'en';

  const langTargets = document.querySelectorAll('[data-en][data-hi]');
  langTargets.forEach((el) => {
    if (el.children.length > 0 && !el.dataset.enHtml) {
      el.dataset.enHtml = el.innerHTML;
    }
  });

  const applyLanguage = (lang, announce = false) => {
    currentLang = lang;
    localStorage.setItem('myf_lang', lang);
    document.documentElement.lang = lang;

    langTargets.forEach((el) => {
      if (lang === 'en' && el.dataset.enHtml) {
        el.innerHTML = el.dataset.enHtml;
      } else {
        el.textContent = el.getAttribute(`data-${lang}`);
      }
    });

    document.querySelectorAll('[data-en-placeholder][data-hi-placeholder]').forEach((el) => {
      el.setAttribute('placeholder', el.getAttribute(`data-${lang}-placeholder`));
    });

    langToggles.forEach((btn) => {
      btn.classList.toggle('is-hindi', lang === 'hi');
      const label = btn.querySelector('.lang-label');
      if (label) {
        if (btn.classList.contains('lang-toggle-sync')) {
          label.textContent = lang === 'en' ? 'हिन्दी में देखें' : 'View in English';
        } else {
          label.textContent = lang === 'en' ? 'हिन्दी' : 'English';
        }
      }
    });

    if (announce) {
      showToast(
        lang === 'hi'
          ? 'भाषा हिन्दी में बदल दी गई है 🙏'
          : 'Language switched to English'
      );
    }
  };

  applyLanguage(currentLang, false);

  langToggles.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLanguage(currentLang === 'en' ? 'hi' : 'en', true);
    });
  });

  // 4. Gallery Category Filtering
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      galleryItems.forEach((item) => {
        if (filter === 'all' || item.dataset.category === filter) {
          item.classList.remove('hidden');
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });

  // 5. Lightbox Viewer for Gallery, Founder & Press Clipping
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  document.querySelectorAll('[data-lightbox]').forEach((el) => {
    el.addEventListener('click', () => {
      const img = el.tagName === 'IMG' ? el : el.querySelector('img');
      if (!img) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = el.dataset.caption || img.alt;
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });

  const closeLightbox = () => {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  };

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('open')) {
      closeLightbox();
    }
  });

  // 6. Donation / Seva Tier Selector & WhatsApp Handoff
  const tierBtns = document.querySelectorAll('.tier-btn');
  const customAmountInput = document.getElementById('customAmount');
  const sevaCauseSelect = document.getElementById('sevaCause');
  const donateWhatsappBtn = document.getElementById('donateWhatsappBtn');
  let selectedAmount = 501;

  tierBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tierBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      selectedAmount = Number(btn.dataset.amount);
      if (customAmountInput) customAmountInput.value = selectedAmount;
    });
  });

  if (customAmountInput) {
    customAmountInput.addEventListener('input', () => {
      const val = Number(customAmountInput.value);
      if (val > 0) {
        selectedAmount = val;
        tierBtns.forEach((b) => {
          b.classList.toggle('active', Number(b.dataset.amount) === val);
        });
      }
    });
  }

  if (donateWhatsappBtn) {
    donateWhatsappBtn.addEventListener('click', () => {
      const amount = Number(customAmountInput?.value) || selectedAmount || 501;
      const cause = sevaCauseSelect?.value || 'Gau Seva & Daily Feeding';
      const msg = encodeURIComponent(
        `Radhe Radhe 🙏\nI would like to contribute ₹${amount} towards "${cause}" with Mahayogdan Foundation.\nPlease share the UPI / Bank details and seva confirmation.`
      );
      window.open(`https://wa.me/919243272206?text=${msg}`, '_blank', 'noopener');
      showToast(`Opening WhatsApp for ₹${amount} ${cause} contribution 🙏`);
    });
  }

  // 7. Volunteer / Rescue Form Submission
  const volunteerForm = document.getElementById('volunteerForm');
  if (volunteerForm) {
    volunteerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('vName').value.trim();
      const phone = document.getElementById('vPhone').value.trim();
      const type = document.getElementById('vType').value;
      const message = document.getElementById('vMessage').value.trim();

      if (!name || !phone) {
        showToast('Please enter your name and phone number.');
        return;
      }

      const waText = encodeURIComponent(
        `Radhe Radhe 🙏\nName: ${name}\nPhone: ${phone}\nRequest Type: ${type}\nDetails: ${message || 'I want to join Mahayogdan Foundation seva.'}`
      );
      showToast('Thank you! Redirecting to Mahayogdan Foundation WhatsApp team 🙏');
      setTimeout(() => {
        window.open(`https://wa.me/919243272206?text=${waText}`, '_blank', 'noopener');
      }, 600);
      volunteerForm.reset();
    });
  }

  // 8. Scroll Reveal Observer
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  function showToast(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3400);
  }
});
