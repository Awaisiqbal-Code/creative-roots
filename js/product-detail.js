/**
 * Creative Roots — Product Detail Page
 * Renders one Hot Product from the `id` query param (product-detail.html?id=shop-01),
 * using the product list exposed by js/shop.js (window.CR_SHOP_PRODUCTS).
 * Gallery (main + hover photo), quantity stepper with live subtotal,
 * Add to Cart / Order on WhatsApp (via the shared OrderService + drawer),
 * tabs, share, related products (reuses shop.js cardHtml), sticky bar.
 */
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }

  function fmtPrice(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getId() {
    try {
      return new URLSearchParams(window.location.search).get('id');
    } catch (e) {
      return null;
    }
  }

  function findProduct(id) {
    var list = window.CR_SHOP_PRODUCTS || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function openCartDrawer() {
    var btn = $('shopCartBtn');
    if (btn) btn.click();
  }

  function addCurrentToCart(qty) {
    if (!window.OrderService || !window.__CR_PD_PRODUCT) return;
    var p = window.__CR_PD_PRODUCT;
    window.OrderService.addItem({
      id: p.id,
      name: p.name,
      price: p.price,
      mrp: p.mrp,
      image: p.image
    }, qty || 1);
    openCartDrawer();
  }

  function currentQty() {
    var stepper = document.querySelector('.pd-qty');
    return stepper ? (parseInt(stepper.getAttribute('data-qty'), 10) || 1) : 1;
  }

  function updateSubtotal() {
    var p = window.__CR_PD_PRODUCT;
    if (!p) return;
    var qty = currentQty();
    var el = $('pdSubtotal');
    if (el) el.textContent = 'Rs ' + fmtPrice(p.price * qty);
    var qEl = $('pdQty');
    if (qEl) qEl.textContent = qty;
  }

  function render(product) {
    window.__CR_PD_PRODUCT = product;
    document.title = product.name + ' — Creative Roots';

    // Breadcrumb + headings
    var crumb = $('pdCrumb');
    if (crumb) crumb.textContent = product.name;
    var nameEl = $('pdName');
    if (nameEl) nameEl.textContent = product.name;
    var badgeEl = $('pdBadge');
    if (badgeEl) badgeEl.textContent = product.badge;
    var descEl = $('pdDesc');
    if (descEl) descEl.textContent = product.description;
    var tabDesc = $('pdTabDesc');
    if (tabDesc) tabDesc.textContent = product.description + ' Customised with your logo — the branding spot is shown in the photos, so you can see exactly where your logo goes.';

    // Price
    var saleEl = $('pdSale');
    if (saleEl) saleEl.textContent = 'Rs ' + fmtPrice(product.price);
    var mrpEl = $('pdMrp');
    if (mrpEl) mrpEl.textContent = 'Rs ' + fmtPrice(product.mrp);
    /* Discount badge: computed per product (jan, 10 Dec 2026) — the old
       static "30% OFF" badge is replaced by the real varied % here. */
    var discEl = $('pdDiscount');
    if (discEl) discEl.textContent = Math.round((1 - product.price / product.mrp) * 100) + '% OFF';

    // Gallery: main photo + hover photo as the two views
    var images = [product.image, product.hoverImage].filter(function (x) { return !!x; });
    window.__CR_PD_IMAGES = images;
    window.__CR_PD_IMG_IDX = 0;
    var mainImg = $('pdMainImg');
    if (mainImg) {
      mainImg.src = images[0];
      mainImg.alt = product.name;
    }
    var thumbs = $('pdThumbs');
    if (thumbs) {
      thumbs.innerHTML = images.map(function (src, i) {
        return '<button type="button" data-idx="' + i + '" role="option" aria-label="Photo ' + (i + 1) + '"' + (i === 0 ? ' class="is-active"' : '') + '><img src="' + src + '" alt=""></button>';
      }).join('');
    }

    // Specs table — per-product details (material / colour / style, from the
    // product's own description + photo) plus the common rows. No invented
    // dimensions, MOQ or colours.
    var specs = $('pdSpecs');
    if (specs) {
      var rows = '<tr><th>Product</th><td>' + escapeHtml(product.name) + '</td></tr>';
      (product.details || []).forEach(function (d) {
        rows += '<tr><th>' + escapeHtml(d[0]) + '</th><td>' + escapeHtml(d[1]) + '</td></tr>';
      });
      rows += '' +
        '<tr><th>Best for</th><td>Corporate gifts, events, giveaways &amp; team use</td></tr>' +
        '<tr><th>Sold as</th><td>Single piece (price per piece)</td></tr>' +
        '<tr><th>Price</th><td>Rs ' + fmtPrice(product.price) + ' <s>Rs ' + fmtPrice(product.mrp) + '</s> — ' + Math.round((1 - product.price / product.mrp) * 100) + '% OFF</td></tr>' +
        '<tr><th>Availability</th><td>In Stock</td></tr>';
      specs.innerHTML = rows;
    }

    // Share links
    var url = window.location.href;
    var wa = $('pdShareWa');
    if (wa) wa.href = 'https://wa.me/?text=' + encodeURIComponent(product.name + ' — Creative Roots: ' + url);

    // Sticky bar
    var sImg = $('pdStickyImg');
    if (sImg) { sImg.src = product.image; sImg.alt = product.name; }
    var sName = $('pdStickyName');
    if (sName) sName.textContent = product.name;
    var sPrice = $('pdStickyPrice');
    if (sPrice) sPrice.textContent = 'Rs ' + fmtPrice(product.price);

    updateSubtotal();
    renderRelated(product);
  }

  function showImage(idx) {
    var images = window.__CR_PD_IMAGES || [];
    if (!images.length) return;
    idx = ((idx % images.length) + images.length) % images.length;
    window.__CR_PD_IMG_IDX = idx;
    var mainImg = $('pdMainImg');
    if (mainImg) mainImg.src = images[idx];
    var thumbs = document.querySelectorAll('#pdThumbs button');
    for (var i = 0; i < thumbs.length; i++) {
      thumbs[i].classList.toggle('is-active', i === idx);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Gallery auto-play: one photo, then the other after ~2.5s, looping  */
  /* ------------------------------------------------------------------ */
  var AUTOPLAY_MS = 2500;
  var autoplayTimer = null;

  function startAutoplay() {
    stopAutoplay();
    autoplayTimer = setInterval(function () {
      if (document.hidden) return;
      showImage((window.__CR_PD_IMG_IDX || 0) + 1);
    }, AUTOPLAY_MS);
  }

  function stopAutoplay() {
    if (autoplayTimer) { clearInterval(autoplayTimer); autoplayTimer = null; }
  }

  function resetAutoplay() { startAutoplay(); }

  function renderRelated(product) {
    var grid = $('pdRelatedGrid');
    if (!grid) return;
    var list = (window.CR_SHOP_PRODUCTS || []).filter(function (p) { return p.id !== product.id; });
    if (typeof window.CR_SHOP_CARD_HTML === 'function') {
      grid.innerHTML = list.map(function (p) { return window.CR_SHOP_CARD_HTML(p); }).join('');
    } else {
      grid.innerHTML = list.map(function (p) {
        return '<article class="shop-card"><div class="shop-card__media"><a class="shop-card__link" href="product-detail.html?id=' + p.id + '"><img src="' + p.image + '" alt="' + escapeHtml(p.name) + '" loading="lazy"></a></div><div class="shop-card__body"><h3 class="shop-card__name"><a href="product-detail.html?id=' + p.id + '">' + escapeHtml(p.name) + '</a></h3><p class="shop-card__price"><span class="shop-price__sale">Rs ' + fmtPrice(p.price) + '</span>' + (p.mrp > p.price ? ' <s class="shop-price__mrp">Rs ' + fmtPrice(p.mrp) + '</s> <span class="shop-price__off">' + Math.round((1 - p.price / p.mrp) * 100) + '% OFF</span>' : '') + '</p></div></article>';
      }).join('');
    }
  }

  function bindEvents() {
    // Gallery arrows + thumbnails (manual clicks reset the auto-play timer)
    var prev = $('pdPrev');
    if (prev) prev.addEventListener('click', function () { showImage((window.__CR_PD_IMG_IDX || 0) - 1); resetAutoplay(); });
    var next = $('pdNext');
    if (next) next.addEventListener('click', function () { showImage((window.__CR_PD_IMG_IDX || 0) + 1); resetAutoplay(); });
    var thumbs = $('pdThumbs');
    if (thumbs) thumbs.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-idx]');
      if (btn) { showImage(parseInt(btn.getAttribute('data-idx'), 10) || 0); resetAutoplay(); }
    });

    // Auto-play (jan, 10 Dec): gallery cycles the two photos by itself,
    // one photo then the other after ~2.5 seconds, looping. Manual clicks
    // reset the timer. (No hover-pause: the photos must keep flipping every
    // 2-3s even while the mouse rests on the gallery; a hidden tab pauses it.)
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stopAutoplay(); else startAutoplay();
    });
    startAutoplay();

    // Quantity stepper (detail page only — shop.js delegation skips it: no .shop-card ancestor)
    var qtyWrap = document.querySelector('.pd-qty');
    if (qtyWrap) qtyWrap.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-action]');
      if (!btn) return;
      var qty = currentQty();
      qty = btn.getAttribute('data-action') === 'inc' ? qty + 1 : Math.max(1, qty - 1);
      qtyWrap.setAttribute('data-qty', qty);
      updateSubtotal();
    });

    // Add to Cart / Buy Now / sticky Add to Cart
    var addBtn = $('pdAddToCart');
    if (addBtn) addBtn.addEventListener('click', function () { addCurrentToCart(currentQty()); });
    var buyBtn = $('pdBuyNow');
    if (buyBtn) buyBtn.addEventListener('click', function () { addCurrentToCart(currentQty()); });
    var stickyAdd = $('pdStickyAdd');
    if (stickyAdd) stickyAdd.addEventListener('click', function () { addCurrentToCart(currentQty()); });

    // Copy link
    var copyBtn = $('pdCopyLink');
    if (copyBtn) copyBtn.addEventListener('click', function () {
      var url = window.location.href;
      var done = function () {
        copyBtn.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i> Copied';
        setTimeout(function () { copyBtn.innerHTML = '<i class="fa-solid fa-link" aria-hidden="true"></i> Copy Link'; }, 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, function () { fallbackCopy(url); done(); });
      } else {
        fallbackCopy(url); done();
      }
    });

    // Tabs
    var tabs = document.querySelectorAll('.pd-tab');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.classList.remove('is-active'); t.setAttribute('aria-selected', 'false'); });
        tab.classList.add('is-active');
        tab.setAttribute('aria-selected', 'true');
        var key = tab.getAttribute('data-tab');
        ['desc', 'details', 'shipping'].forEach(function (k) {
          var panel = $('pdTab-' + k);
          if (panel) panel.hidden = (k !== key);
        });
      });
    });

    // Sticky bar: show after scrolling past the buy box
    var sticky = $('pdSticky');
    var buyBox = document.querySelector('.pd-buy');
    function onScroll() {
      if (!sticky || !buyBox) return;
      var rect = buyBox.getBoundingClientRect();
      var show = rect.bottom < 0;
      sticky.classList.toggle('is-visible', show);
      sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (e) { /* clipboard unavailable — link is in the address bar */ }
  }

  function init() {
    var id = getId();
    var product = id ? findProduct(id) : null;
    if (!product) {
      // No (valid) product id — send the visitor to the Shop listing.
      window.location.replace('shop.html');
      return;
    }
    render(product);
    bindEvents();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
