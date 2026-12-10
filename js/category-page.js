/**
 * Creative Roots — Dedicated Category Page Controller
 * Handles dynamic routing, rendering from CATEGORIES_CONFIG,
 * Order Drawer lifecycle, and Project Lightbox.
 */

document.addEventListener('DOMContentLoaded', function () {

  // Category pages are a showcase — no ordering here (ordering lives in the Shop).
  if (typeof CATEGORIES_CONFIG === 'undefined') {
    console.error('CATEGORIES_CONFIG is missing.');
    return;
  }

  // 1. EXTRACT SLUG FROM URL (Query param ?slug= or pathname /category/:slug)
  function resolveCurrentSlug() {
    const urlParams = new URLSearchParams(window.location.search);
    const querySlug = urlParams.get('slug') || urlParams.get('cat') || urlParams.get('category');
    if (querySlug) return querySlug.toLowerCase().trim();

    // Check pathname (e.g. /category/corporate-giveaways)
    const pathMatch = window.location.pathname.match(/\/category\/([^\/\?#]+)/);
    if (pathMatch && pathMatch[1]) {
      return pathMatch[1].toLowerCase().trim();
    }

    return null;
  }

  const rawSlug = resolveCurrentSlug();
  const category = CATEGORIES_CONFIG.getCategoryBySlug(rawSlug);

  // If slug is missing or not found in canonical categories, redirect to 404 page
  if (!category) {
    console.warn(`Category slug "${rawSlug}" not found. Redirecting to 404.`);
    window.location.href = '404.html';
    return;
  }

  // Always scroll to top on dynamic category page load
  window.scrollTo({ top: 0, behavior: 'instant' });

  // 2. SET SEO & META TAGS
  function applySeoMeta() {
    const pageTitle = category.seo && category.seo.title ? category.seo.title : `${category.name} | Creative Roots`;
    const pageDesc = category.seo && category.seo.description ? category.seo.description : category.description;
    const ogImg = category.seo && category.seo.ogImage ? category.seo.ogImage : category.heroImage;

    document.title = pageTitle;

    const metaTitle = document.getElementById('metaPageTitle');
    if (metaTitle) metaTitle.textContent = pageTitle;

    const metaDesc = document.getElementById('metaPageDesc');
    if (metaDesc) metaDesc.setAttribute('content', pageDesc);

    const ogTitle = document.getElementById('ogMetaTitle');
    if (ogTitle) ogTitle.setAttribute('content', pageTitle);

    const ogDesc = document.getElementById('ogMetaDesc');
    if (ogDesc) ogDesc.setAttribute('content', pageDesc);

    const ogImage = document.getElementById('ogMetaImage');
    if (ogImage) ogImage.setAttribute('content', ogImg);
  }
  applySeoMeta();

  // 3. RENDER CATEGORY HERO (service header with animation)
  function renderHero() {
    const bannerImg = document.getElementById('categoryHeroBannerImg');
    if (bannerImg && category.heroImage) {
      bannerImg.src = category.heroImage;
      bannerImg.alt = `${category.name} — Creative Roots`;
    }

    const heroName = document.getElementById('heroCategoryName');
    if (heroName) heroName.textContent = category.name;
    const heroTag = document.getElementById('heroCategoryTagline');
    if (heroTag) heroTag.textContent = category.tagline || '';
    // Hero chips: what this service includes (so the visitor sees at a glance what it is).
    var chips = document.getElementById('heroHighlightsChips');
    if (chips && category.highlights) {
      chips.innerHTML = category.highlights.slice(0, 4).map(function (hl) {
        return `<span class="hero-chip"><i class="${hl.icon || 'fa-solid fa-check'}"></i> ${hl.title}</span>`;
      }).join('');
    }
    const heroDesc = document.getElementById('heroCategoryDesc');
    if (heroDesc) heroDesc.textContent = category.description || '';
    const heroImg = document.getElementById('heroCategoryImg');
    if (heroImg && category.photo) {
      heroImg.src = category.photo;
      heroImg.alt = `${category.name} — Creative Roots`;
    }

    const breadcrumbName = document.getElementById('breadcrumbCategoryName');
    if (breadcrumbName) breadcrumbName.textContent = category.name;

  }
  renderHero();

  // Sticky bar: service name + per-service WhatsApp link.
  (function initStickyBar() {
    var name = document.getElementById('stickyBarName');
    if (name) name.textContent = category.name;
    var wa = document.getElementById('stickyBarWhatsAppBtn');
    if (wa) {
      var msg = encodeURIComponent(`Hello Creative Roots, I would like a quote for ${category.name}. Please share details.`);
      wa.href = `https://wa.me/923347009992?text=${msg}`;
    }
  })();

  // 5. RENDER OUR SUCCESSFUL WORKS — fun left-right marquee + proper listing.
  // Showcase only: these are completed client projects, NOT for ordering.
  function renderWorksShowcase() {
    if (!category.items) return;

    const heading = document.getElementById('worksSectionHeading');
    if (heading) heading.textContent = `Our Successful ${category.name} Works`;

    // Framed showcase: half the works glide in from the left, half from the right
    // (two marquee rows, opposite directions — like the reviews wall).
    var track1 = document.getElementById('worksTrack1');
    var track2 = document.getElementById('worksTrack2');
    if (track1 && track2) {
      var card = function (item) {
        return `
        <div class="work-marquee-card">
          <img src="${item.image}" alt="${item.name}" loading="lazy">
          <h3>${item.name}</h3>
          <p class="work-marquee-delivered"><i class="fa-solid fa-circle-check"></i> Delivered &middot; ${item.tag || 'Custom Made'}</p>
        </div>`;
      };
      var half = Math.ceil(category.items.length / 2);
      var row1 = category.items.slice(0, half).map(card).join('');
      var row2 = category.items.slice(half).map(card).join('');
      track1.innerHTML = row1 + row1;
      track2.innerHTML = row2 + row2;
    }

    // Works CTA: per-category WhatsApp message
    const cta = document.getElementById('worksCtaBtn');
    if (cta) {
      const waMsg = encodeURIComponent(`Hello Creative Roots, I saw your ${category.name} work and would like to discuss a project. Please share details.`);
      cta.href = `https://wa.me/923347009992?text=${waMsg}`;
    }
  }
  renderWorksShowcase();

  // 7. HOW WE WORK — connected steps, like a form filling up step by step.
  function renderProcess() {
    const processGrid = document.getElementById('processStepsGrid');
    if (!processGrid || !category.process) return;

    processGrid.innerHTML = `
      <div class="how-flow">
        <div class="how-progress-line"><span class="how-progress-fill"></span></div>
        <div class="how-steps">
          ${category.process.map((step, i) => `
          <div class="how-step" style="--d:${(i * 0.3).toFixed(1)}s">
            <span class="how-step-num">${step.step}</span>
            <h3>${step.title}</h3>
            <p>${step.desc}</p>
          </div>`).join('')}
        </div>
      </div>`;

    // Animate the progress line and reveal the steps in sequence when scrolled into view.
    var flow = processGrid.querySelector('.how-flow');
    var reveal = function () { if (flow) flow.classList.add('is-visible'); };
    if ('IntersectionObserver' in window && flow) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { reveal(); io.disconnect(); } });
      }, { threshold: 0.2 });
      io.observe(flow);
    } else { reveal(); }
  }
  renderProcess();

  // 8. REVIEWS WALL — many real client reviews, side by side.
  // REAL testimonials only (2 per service, pooled across all services).
  function renderReviewsWall() {
    var track1 = document.getElementById('reviewsTrack1');
    var track2 = document.getElementById('reviewsTrack2');
    if (!track1 || !track2) return;

    // ONLY this category's own clients' reviews (jan: no same reviews everywhere).
    var mine = (category.testimonials || []).map(function (t) {
      return { client: t.client, company: t.company, quote: t.quote, rating: t.rating || 5, service: category.name };
    });
    if (!mine.length) return;

    var card = function (t) {
      var initials = t.client.split(' ').map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase();
      return `
      <div class="review-wall-card">
        <div class="testi-top">
          <span class="testi-avatar">${initials}</span>
          <div class="testi-who">
            <h4>${t.client}</h4>
            <p>${t.company} &middot; ${t.service}</p>
          </div>
          <span class="testi-verified"><i class="fa-solid fa-circle-check"></i> Verified</span>
        </div>
        <div class="testi-stars">${'<i class="fa-solid fa-star"></i>'.repeat(t.rating)}</div>
        <p class="testi-quote">\u201c${t.quote}\u201d</p>
      </div>`;
    };
    // Two reviews per category: one row, repeated for a smooth continuous marquee.
    var row = mine.map(card).join('');
    track1.innerHTML = row + row + row;
    track2.innerHTML = row + row + row;
    // Second row is hidden when there are only this category's own reviews (single moving row).
    var row2wrap = document.querySelector('.reviews-row--reverse');
    if (row2wrap) row2wrap.style.display = 'none';
  }
  renderReviewsWall();

  // 9. INQUIRY FORM — "Let's Discuss Your [Service] Project".
  // The visitor's details go to the business (Google Sheet, Inquiries tab).
  function initInquiryForm() {
    var heading = document.getElementById('inquiryHeading');
    if (heading) heading.textContent = `We Can Work on Your ${category.name} Project Too`;
    var sub = document.getElementById('inquirySubtitle');
    if (sub) sub.textContent = `Tell us about your ${category.name} project — quantities, sizes, branding and deadline — and we will do the same quality work for you.`;
    var wa = document.getElementById('inquiryWhatsAppBtn');
    if (wa) {
      var msg = encodeURIComponent(`Hello Creative Roots, I would like to discuss a ${category.name} project. Please share details.`);
      wa.href = `https://wa.me/923347009992?text=${msg}`;
    }
    var form = document.getElementById('inquiryForm');
    if (!form) return;
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var btn = form.querySelector('[type="submit"]');
      var name = form.querySelector('[name="name"]').value.trim();
      var phone = form.querySelector('[name="phone"]').value.trim();
      var city = form.querySelector('[name="city"]').value.trim();
      var message = form.querySelector('[name="message"]').value.trim();
      if (!name || !phone) { alert('Please enter your name and WhatsApp number.'); return; }
      if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }
      var payload = {
        type: 'inquiry',
        category: category.name,
        name: name, phone: phone, city: city, message: message,
        createdAt: new Date().toISOString()
      };
      var done = function (ok) {
        var okBox = document.getElementById('inquirySuccess');
        if (okBox) okBox.style.display = 'block';
        form.style.display = 'none';
        if (!ok) {
          var note = document.getElementById('inquirySuccessNote');
          if (note) note.textContent = 'Your details could not be saved automatically — please send them on WhatsApp using the button below.';
        }
      };
      var api = window.CR_BACKEND_ORDER_API || '';
      if (!api) { done(false); return; }
      fetch(api, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(payload) })
        .then(function () { done(true); })
        .catch(function () { done(false); });
    });
  }
  initInquiryForm();

});
