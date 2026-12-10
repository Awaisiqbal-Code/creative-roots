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

  // 3. RENDER CATEGORY HERO
  function renderHero() {
    const bannerImg = document.getElementById('categoryHeroBannerImg');
    if (bannerImg && category.heroImage) {
      bannerImg.src = category.heroImage;
      bannerImg.alt = `${category.name} — Creative Roots`;
    }

    const breadcrumbName = document.getElementById('breadcrumbCategoryName');
    if (breadcrumbName) breadcrumbName.textContent = category.name;

    const finalCtaWhatsApp = document.getElementById('finalCtaWhatsAppBtn');
    if (finalCtaWhatsApp) {
      const waMsg = encodeURIComponent(`Hello Creative Roots, I am interested in your ${category.name} services and products. Please provide details.`);
      finalCtaWhatsApp.href = `https://wa.me/923347009992?text=${waMsg}`;
    }
  }
  renderHero();

  // 4. RENDER INTRO & HIGHLIGHTS
  function renderIntroHighlights() {
    const introHeading = document.getElementById('introCategoryHeading');
    if (introHeading) introHeading.textContent = `Why Choose Our ${category.name}`;

    const introParagraph = document.getElementById('introCategoryParagraph');
    if (introParagraph) introParagraph.textContent = category.description;

    const highlightsGrid = document.getElementById('categoryHighlightsGrid');
    if (!highlightsGrid || !category.highlights) return;

    highlightsGrid.innerHTML = category.highlights.map(h => `
      <div class="highlight-card">
        <div class="highlight-icon-wrap">
          <i class="${h.icon || 'fa-solid fa-check'}"></i>
        </div>
        <h3>${h.title}</h3>
        <p>${h.desc}</p>
      </div>
    `).join('');
  }
  renderIntroHighlights();

  // 5. RENDER OUR SUCCESSFUL WORKS — fun left-right marquee + proper listing.
  // Showcase only: these are completed client projects, NOT for ordering.
  function renderWorksShowcase() {
    if (!category.items) return;

    const heading = document.getElementById('worksSectionHeading');
    if (heading) heading.textContent = `Our Successful ${category.name} Works`;

    // Fun left-right scrolling showcase (duplicated for a seamless loop)
    const marqueeTrack = document.getElementById('worksMarqueeTrack');
    if (marqueeTrack) {
      const cards = category.items.map(item => `
        <div class="work-marquee-card">
          <img src="${item.image}" alt="${item.name}" loading="lazy">
          <span>${item.name}</span>
        </div>
      `).join('');
      marqueeTrack.innerHTML = cards + cards;
    }

    // Proper listing of all works
    const grid = document.getElementById('categoryItemsGrid');
    if (grid) {
      grid.innerHTML = category.items.map((item, i) => `
        <article class="work-card reveal-${i % 2 === 0 ? 'left' : 'right'}" data-item-id="${item.id}">
          <div class="work-card-image-wrap">
            <img src="${item.image}" alt="${item.name}" loading="lazy">
            <span class="work-card-badge"><i class="fa-solid fa-circle-check"></i> Completed Work</span>
            ${item.badge ? `<span class="item-card-badge">${item.badge}</span>` : ''}
          </div>
          <div class="work-card-content">
            <h3>${item.name}</h3>
            <p class="work-card-desc">${item.description}</p>
            <div class="work-card-tag">
              <i class="fa-solid fa-circle-check"></i> ${item.tag || 'Direct Factory Production'}
            </div>
          </div>
        </article>
      `).join('');

      // Scroll-reveal: cards slide in from alternating sides.
      const revealEls = grid.querySelectorAll('.work-card');
      const showAll = function () {
        revealEls.forEach(function (el) { el.classList.add('is-visible'); });
      };
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              io.unobserve(entry.target);
            }
          });
        }, { threshold: 0.1 });
        revealEls.forEach(function (el) { io.observe(el); });
        // Safety net: never leave a card hidden if the observer misfires.
        setTimeout(showAll, 1500);
      } else {
        showAll();
      }
    }

    // Works CTA: per-category WhatsApp message
    const cta = document.getElementById('worksCtaBtn');
    if (cta) {
      const waMsg = encodeURIComponent(`Hello Creative Roots, I saw your ${category.name} work and would like to discuss a project. Please share details.`);
      cta.href = `https://wa.me/923347009992?text=${waMsg}`;
    }
  }
  renderWorksShowcase();

  // 7. RENDER PROCESS TIMELINE
  function renderProcess() {
    const processGrid = document.getElementById('processStepsGrid');
    if (!processGrid || !category.process) return;

    processGrid.innerHTML = category.process.map(step => `
      <div class="process-step-card">
        <span class="step-number-badge">${step.step}</span>
        <h3>${step.title}</h3>
        <p>${step.desc}</p>
      </div>
    `).join('');
  }
  renderProcess();

  // 8. RENDER TESTIMONIALS
  function renderTestimonials() {
    const testiGrid = document.getElementById('categoryTestimonialsGrid');
    if (!testiGrid || !category.testimonials) return;

    testiGrid.innerHTML = category.testimonials.map(t => `
      <div class="category-testi-card">
        <div class="testi-stars">
          ${'<i class="fa-solid fa-star"></i>'.repeat(t.rating || 5)}
        </div>
        <p class="testi-quote">"${t.quote}"</p>
        <div class="testi-author">
          <h4>${t.client}</h4>
          <p>${t.company}</p>
        </div>
      </div>
    `).join('');
  }
  renderTestimonials();

  // 9. RENDER RELATED CATEGORIES ("Explore More Services")
  function renderRelatedCategories() {
    const relatedGrid = document.getElementById('relatedCategoriesGrid');
    if (!relatedGrid) return;

    const otherCategories = CATEGORIES_CONFIG.getAllCategories().filter(c => c.slug !== category.slug);

    relatedGrid.innerHTML = otherCategories.map(other => `
      <a href="category.html?slug=${other.slug}" class="related-cat-card">
        <span class="related-cat-photo">
          <img src="${other.photo}" alt="${other.name}" loading="lazy">
        </span>
        <span class="related-cat-body">
          <h3>${other.name}</h3>
          <span class="related-cat-count">${other.items.length} Products</span>
          <p>${other.tagline}</p>
          <span class="related-cat-btn">Explore Now</span>
        </span>
      </a>
    `).join('');
  }
  renderRelatedCategories();

});
