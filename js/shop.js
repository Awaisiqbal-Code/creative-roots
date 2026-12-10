/**
 * Creative Roots — Shop (Hot Products) + Cart
 * Renders the "Shop Our Products" grid on the homepage (#shopGrid) and the
 * full listing on shop.html (#shopAllGrid), and powers the slide-out cart
 * drawer with WhatsApp checkout.
 *
 * Data: 9 best-selling single products, chosen because they sell (mug,
 * diary, bottle, pen, gift box, keychain, T-shirt, cap, tote bag). Each card
 * shows ONE clean product photo, and the photo + name link to the product
 * detail page (product-detail.html?id=...).
 * Prices (10 Dec 2026, jan's rule — REPLACES the old uniform 30% OFF):
 * ShopeeFast/market price is the base; MRP is set above it and the
 * discount VARIES per product (5%-15%), it is never the same on all.
 * Cheap items get ~14-15% off, expensive items ~5% off. Sale always
 * lands above the market base. Mug base 150 -> 200/170 (15%), Diary
 * base 350 -> 500/430 (14%), Bottle base 420 -> 600/540 (10%), Pen
 * base 80 -> 100/85 (15%), Gift Box base 3000 -> 4000/3800 (5%),
 * Keychain base 60 -> 80/68 (15%), T-Shirt base 500 -> 700/600
 * (14%), Cap -> 500/450 (10%), Tote -> 600/510 (15%), Cushion base
 * 650 -> 900/800 (11%), Shawl base 1500 -> 2000/1900 (5%),
 * Calendar -> 500/440 (12%). Cart shows line totals + grand total;
 * WhatsApp order too. The order is sent as ONE WhatsApp message to
 * +92 334 7009992 via the existing OrderService (js/orders.js).
 */

(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* 8 hot products — real catalogue names, descriptions & image paths  */
  /* ------------------------------------------------------------------ */
  var SHOP_PRODUCTS = [
    {
      id: 'shop-01',
      name: 'Customised Mug',
      description: 'Premium ceramic mug with your logo printed on it.',
      image: 'images/shop_mug_v4.jpg',
      hoverImage: 'images/shop_mug_hover3.jpg',
      price: 170, mrp: 200,
      badge: 'Bestseller',
      details: [
        ['Material', 'Ceramic'],
        ['Colour', 'White'],
        ['Customisation', 'Your logo printed on the mug']
      ]
    },
    {
      id: 'shop-02',
      name: 'Customised Diary',
      description: 'Hardbound diary with your logo printed on the cover.',
      image: 'images/shop_diary_v5.jpg',
      hoverImage: 'images/shop_diary_hover4.jpg',
      price: 430, mrp: 500,
      badge: 'Popular',
      details: [
        ['Binding', 'Hardbound'],
        ['Colours shown', 'White & Black'],
        ['Customisation', 'Your logo printed on the cover']
      ]
    },
    {
      id: 'shop-03',
      name: 'Insulated Bottle',
      description: 'Steel insulated bottle with your logo. Keeps drinks hot or cold.',
      image: 'images/shop_bottle_v7.jpg',
      hoverImage: 'images/shop_bottle_hover3.jpg',
      price: 540, mrp: 600,
      badge: 'Trending',
      details: [
        ['Material', 'Stainless steel (insulated)'],
        ['Colour', 'White'],
        ['Feature', 'Keeps drinks hot or cold'],
        ['Customisation', 'Your logo printed on the bottle']
      ]
    },
    {
      id: 'shop-04',
      name: 'Executive Pen',
      description: 'Metal executive pen with your logo printed on the barrel.',
      image: 'images/shop_pen_v5.jpg',
      hoverImage: 'images/shop_pen_hover9.jpg',
      price: 85, mrp: 100,
      badge: 'Executive',
      details: [
        ['Material', 'Metal'],
        ['Colour', 'Black with gold trim'],
        ['Customisation', 'Your logo printed on the barrel']
      ]
    },
    {
      id: 'shop-05',
      name: 'Customised Gift Box',
      description: 'Rigid gift box with your logo printed on the lid.',
      image: 'images/shop_giftbox_v3.jpg',
      hoverImage: 'images/shop_giftbox_life.jpg',
      price: 3800, mrp: 4000,
      badge: 'Premium',
      details: [
        ['Type', 'Rigid gift box'],
        ['Colour', 'Dark green'],
        ['Customisation', 'Your logo printed on the lid']
      ]
    },
    {
      id: 'shop-06',
      name: 'Customised Keychain',
      description: 'Metal keychain with your logo printed on it.',
      image: 'images/shop_keychain_v1.jpg',
      hoverImage: 'images/shop_keychain_hover2.jpg',
      price: 68, mrp: 80,
      badge: 'New',
      details: [
        ['Material', 'Metal'],
        ['Colour', 'Black'],
        ['Customisation', 'Your logo printed on the keychain']
      ]
    },
    {
      id: 'shop-07',
      name: 'Customised T-Shirt',
      description: 'Black polo T-shirt with your logo printed on it.',
      image: 'images/shop_tshirt_v1.jpg',
      hoverImage: 'images/shop_tshirt_hover1.jpg',
      price: 600, mrp: 700,
      badge: 'New',
      details: [
        ['Style', 'Polo T-shirt'],
        ['Colour', 'Black'],
        ['Customisation', 'Your logo printed on the T-shirt']
      ]
    },
    {
      id: 'shop-08',
      name: 'Customised Cap',
      description: 'Black baseball cap with your logo printed on it.',
      image: 'images/shop_cap_v1.jpg',
      hoverImage: 'images/shop_cap_hover2.jpg',
      price: 450, mrp: 500,
      badge: 'New',
      details: [
        ['Style', 'Baseball cap'],
        ['Colour', 'Black'],
        ['Customisation', 'Your logo printed on the cap']
      ]
    },
    {
      id: 'shop-09',
      name: 'Customised Tote Bag',
      description: 'Canvas tote bag with your logo printed on it.',
      image: 'images/shop_totebag_v1.jpg',
      hoverImage: 'images/shop_totebag_hover1.jpg',
      price: 510, mrp: 600,
      badge: 'New',
      details: [
        ['Material', 'Canvas'],
        ['Colour', 'Cream with black handles'],
        ['Customisation', 'Your logo printed on the tote bag']
      ]
    },
    {
      id: 'shop-10',
      name: 'Customised Cushion',
      description: 'Personalised cushion with your photo, name or logo printed on it.',
      image: 'images/shop_cushion_v1.jpg',
      hoverImage: 'images/shop_cushion_hover1.jpg',
      price: 800, mrp: 900,
      badge: 'New',
      details: [
        ['Type', 'Personalised cushion'],
        ['Customisation', 'Your photo, name or logo printed on it']
      ]
    },
    {
      id: 'shop-11',
      name: 'Personalised Shawl',
      description: 'Personalised shawl with your photo and name printed on it.',
      image: 'images/shop_shawl_v1.jpg',
      hoverImage: 'images/shop_shawl_hover1.jpg',
      price: 1900, mrp: 2000,
      badge: 'New',
      details: [
        ['Type', 'Personalised shawl'],
        ['Colour', 'Black with gold print'],
        ['Customisation', 'Your photo and name printed on the shawl']
      ]
    },
    {
      id: 'shop-12',
      name: 'Customised 2027 Calendar',
      description: 'Customised 2027 calendar with your logo printed on it.',
      image: 'images/shop_calendar_v1.jpg',
      hoverImage: 'images/shop_calendar_hover1.jpg',
      price: 440, mrp: 500,
      badge: 'New',
      details: [
        ['Year', '2027'],
        ['Formats', 'Wall, desk & pocket calendars'],
        ['Customisation', 'Your logo printed on the calendar']
      ]
    }
  ];

  var PRICE_LABEL = 'Price on Request';
  var SHOP_CATEGORY = { slug: 'shop', name: 'Shop — Hot Products' };

  /* ------------------------------------------------------------------ */
  /* Helpers                                                             */
  /* ------------------------------------------------------------------ */
  function $(id) { return document.getElementById(id); }

  function fmtPrice(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  /* Discount % is computed from price/mrp per product — it VARIES
     (jan, 10 Dec 2026): cheap items ~14-15% off, expensive ~5% off,
     never a blanket 30% on everything. */
  function discountPct(p) {
    if (!p.mrp || !p.price || p.mrp <= p.price) return 0;
    return Math.round((1 - p.price / p.mrp) * 100);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function productById(id) {
    for (var i = 0; i < SHOP_PRODUCTS.length; i++) {
      if (SHOP_PRODUCTS[i].id === id) return SHOP_PRODUCTS[i];
    }
    return null;
  }

  /* ------------------------------------------------------------------ */
  /* Render product cards                                                */
  /* ------------------------------------------------------------------ */
  function cardHtml(p) {
    return '' +
      '<article class="shop-card" data-product-id="' + p.id + '">' +
        '<div class="shop-card__media">' +
          '<a class="shop-card__link" href="product-detail.html?id=' + p.id + '" aria-label="' + escapeHtml(p.name) + ' — view details">' +
            '<img src="' + p.image + '" alt="' + escapeHtml(p.name) + '" loading="lazy">' +
            '<img src="' + p.hoverImage + '" alt="" aria-hidden="true" loading="lazy" class="shop-card__img--hover">' +
            '<span class="shop-card__badge">' + escapeHtml(p.badge) + '</span>' +
          '</a>' +
          '<button type="button" class="shop-card__quickadd">Add to Cart</button>' +
        '</div>' +
        '<div class="shop-card__body">' +
          '<h3 class="shop-card__name"><a href="product-detail.html?id=' + p.id + '">' + escapeHtml(p.name) + '</a></h3>' +
          '<p class="shop-card__desc">' + escapeHtml(p.description) + '</p>' +
          '<p class="shop-card__price">' +
            '<span class="shop-price__sale">Rs ' + fmtPrice(p.price) + '</span>' +
            '<s class="shop-price__mrp">Rs ' + fmtPrice(p.mrp) + '</s>' +
            '<span class="shop-price__off">' + discountPct(p) + '% OFF</span>' +
          '</p>' +
          '<div class="shop-card__actions">' +
            '<div class="drawer-qty-stepper shop-qty" data-qty="1">' +
              '<button type="button" data-action="dec" aria-label="Decrease quantity">&minus;</button>' +
              '<span class="shop-qty__value">1</span>' +
              '<button type="button" data-action="inc" aria-label="Increase quantity">+</button>' +
            '</div>' +
            '<button type="button" class="shop-card__add"><i class="fa-solid fa-cart-plus" aria-hidden="true"></i> Add to Cart</button>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function renderGrids() {
    var html = SHOP_PRODUCTS.map(cardHtml).join('');
    // Homepage grid is an animated marquee (see .cr-shop--marquee CSS):
    // render the set twice so the -50% scroll loop is seamless.
    var home = $('shopGrid');
    if (home) home.innerHTML = html + html;
    // shop.html full listing stays a normal static grid, one set only.
    var all = $('shopAllGrid');
    if (all) all.innerHTML = html;
  }

  /* ------------------------------------------------------------------ */
  /* Cart badge                                                          */
  /* ------------------------------------------------------------------ */
  function updateCartBadge() {
    var badge = $('cartBadge');
    if (!badge || !window.OrderService) return;
    var count = window.OrderService.getCartCount();
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
    var counters = document.querySelectorAll('.cart-items-counter');
    for (var i = 0; i < counters.length; i++) counters[i].textContent = count;
    /* Prominent cart (jan, 10 Dec 2026): when items are selected, the header
       cart turns into an orange pill showing the count at the top, so the
       customer can see it and order directly from there. */
    var btn = $('shopCartBtn');
    var label = $('cartCountLabel');
    if (btn) {
      if (count > 0) {
        btn.classList.add('has-items');
        btn.setAttribute('aria-label', 'View cart, ' + count + (count === 1 ? ' item' : ' items'));
      } else {
        btn.classList.remove('has-items');
        btn.setAttribute('aria-label', 'View cart');
      }
    }
    if (label) {
      label.textContent = count;
      label.style.display = count > 0 ? 'inline-block' : 'none';
    }
  }

  /* ------------------------------------------------------------------ */
  /* Cart drawer                                                         */
  /* ------------------------------------------------------------------ */
  function openDrawer() {
    var drawer = $('orderDrawer');
    var backdrop = $('orderDrawerBackdrop');
    if (!drawer) return;
    renderDrawerItems();
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    if (backdrop) {
      backdrop.classList.add('is-open');
      backdrop.setAttribute('aria-hidden', 'false');
    }
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    var drawer = $('orderDrawer');
    var backdrop = $('orderDrawerBackdrop');
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    if (backdrop) {
      backdrop.classList.remove('is-open');
      backdrop.setAttribute('aria-hidden', 'true');
    }
    document.body.style.overflow = '';
  }

  function renderDrawerItems() {
    var list = $('drawerItemsList');
    if (!list || !window.OrderService) return;
    var cart = window.OrderService.getCart();
    var footer = $('orderDrawerFooter');
    var form = $('drawerOrderForm');

    if (!cart.length) {
      list.innerHTML = '<p class="drawer-empty">Your cart is empty.<br>Add a product from the Shop section to place an order.</p>';
      if (form) form.style.display = 'none';
      if (footer) footer.style.display = 'none';
      return;
    }
    if (form) form.style.display = '';
    if (footer) footer.style.display = '';

    list.innerHTML = cart.map(function (item) {
      var img = item.image
        ? '<img src="' + item.image + '" alt="" class="drawer-item-thumb">'
        : '';
      return '' +
        '<div class="drawer-item-row" data-item-id="' + item.id + '">' +
          img +
          '<div class="drawer-item-details">' +
            '<div class="drawer-item-title">' + escapeHtml(item.name) + '</div>' +
            '<div class="drawer-item-price">' + drawerLinePrice(item) + '</div>' +
          '</div>' +
          '<div class="drawer-qty-stepper">' +
            '<button type="button" data-action="dec" aria-label="Decrease quantity">&minus;</button>' +
            '<span>' + item.quantity + '</span>' +
            '<button type="button" data-action="inc" aria-label="Increase quantity">+</button>' +
          '</div>' +
          '<button type="button" class="btn-remove-item" data-action="remove" aria-label="Remove item"><i class="fa-solid fa-trash" aria-hidden="true"></i></button>' +
        '</div>';
    }).join('');

    var total = cart.reduce(function (sum, it) {
      return sum + ((typeof it.price === 'number' ? it.price : 0) * it.quantity);
    }, 0);
    var allPriced = cart.every(function (it) { return typeof it.price === 'number'; });
    if (allPriced && total > 0) {
      list.innerHTML += '<div class="drawer-total"><span>Total</span><span>Rs ' + fmtPrice(total) + '</span></div>';
    }
  }

  function drawerLinePrice(item) {
    if (typeof item.price !== 'number') return PRICE_LABEL;
    return 'Rs ' + fmtPrice(item.price) + ' x ' + item.quantity + ' = Rs ' + fmtPrice(item.price * item.quantity);
  }

  /* ------------------------------------------------------------------ */
  /* Checkout (WhatsApp)                                                 */
  /* ------------------------------------------------------------------ */
  function showFieldError(inputId, errorId, hasError) {
    var input = $(inputId);
    if (!input) return;
    input.classList.toggle('has-error', !!hasError);
  }

  function submitCheckout() {
    if (!window.OrderService) return;
    var customer = {
      name: $('orderCustomerName') ? $('orderCustomerName').value : '',
      phone: $('orderCustomerPhone') ? $('orderCustomerPhone').value : '',
      city: $('orderCustomerCity') ? $('orderCustomerCity').value : '',
      address: $('orderCustomerAddress') ? $('orderCustomerAddress').value : '',
      dateRequired: $('orderCustomerDate') ? $('orderCustomerDate').value : '',
      notes: $('orderCustomerNotes') ? $('orderCustomerNotes').value : ''
    };

    var validation = window.OrderService.validateOrder(customer, window.OrderService.getCart());
    showFieldError('orderCustomerName', 'errorCustomerName', validation.errors.name);
    showFieldError('orderCustomerPhone', 'errorCustomerPhone', validation.errors.phone);
    showFieldError('orderCustomerCity', 'errorCustomerCity', validation.errors.city);
    if (!validation.isValid) {
      var firstBad = $('orderCustomerName') && validation.errors.name ? $('orderCustomerName')
        : $('orderCustomerPhone') && validation.errors.phone ? $('orderCustomerPhone')
        : $('orderCustomerCity');
      if (firstBad) firstBad.focus();
      return;
    }

    var btn = $('btnSubmitOrder');
    var btnOriginalHtml = btn ? btn.innerHTML : '';
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> <span>Placing Order...</span>';
    }

    window.OrderService.submitOrder(customer, null, SHOP_CATEGORY)
      .then(function (result) {
        var body = $('orderDrawerBody');
        var footer = $('orderDrawerFooter');
        var success = $('orderSuccessScreen');
        if (body) body.style.display = 'none';
        if (footer) footer.style.display = 'none';
        if (success) {
          success.style.display = 'block';
          var ref = $('successOrderRefNumber');
          if (ref) ref.textContent = result.order.orderRef;
          var waBtn = $('btnSendOrderWhatsApp');
          if (waBtn) waBtn.href = result.whatsAppUrl;
          var trackBtn = $('btnTrackOrder');
          if (trackBtn) trackBtn.href = 'track-order.html?ref=' + encodeURIComponent(result.order.orderRef);
        }
        // WhatsApp does NOT auto-open: the customer stays on this success
        // screen and chooses "Open WhatsApp Now" only if they want to message us.
        updateCartBadge();
      })
      .catch(function (err) {
        if (err && err.errors) {
          showFieldError('orderCustomerName', 'errorCustomerName', err.errors.name);
          showFieldError('orderCustomerPhone', 'errorCustomerPhone', err.errors.phone);
          showFieldError('orderCustomerCity', 'errorCustomerCity', err.errors.city);
        }
      })
      .finally(function () {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = btnOriginalHtml;
        }
      });
  }

  function resetDrawerForNewOrder() {
    var success = $('orderSuccessScreen');
    var body = $('orderDrawerBody');
    var footer = $('orderDrawerFooter');
    var form = $('drawerOrderForm');
    if (success) success.style.display = 'none';
    if (body) body.style.display = '';
    if (form) form.reset();
    renderDrawerItems();
    closeDrawer();
  }

  /* ------------------------------------------------------------------ */
  /* Events                                                              */
  /* ------------------------------------------------------------------ */
  function bindEvents() {
    // Card grid: quantity steppers + Add to Cart (event delegation).
    document.addEventListener('click', function (e) {
      var qtyBtn = e.target.closest('[data-action="dec"], [data-action="inc"]');
      var card = e.target.closest('.shop-card');

      if (qtyBtn && card) {
        var stepper = qtyBtn.closest('.shop-qty');
        var valEl = stepper.querySelector('.shop-qty__value');
        var qty = parseInt(stepper.getAttribute('data-qty'), 10) || 1;
        qty = qtyBtn.getAttribute('data-action') === 'inc' ? qty + 1 : Math.max(1, qty - 1);
        stepper.setAttribute('data-qty', qty);
        valEl.textContent = qty;
        return;
      }

      var addBtn = e.target.closest('.shop-card__add, .shop-card__quickadd');
      if (addBtn && card && window.OrderService) {
        var product = productById(card.getAttribute('data-product-id'));
        if (!product) return;
        var stepperEl = card.querySelector('.shop-qty');
        var addQty = stepperEl ? (parseInt(stepperEl.getAttribute('data-qty'), 10) || 1) : 1;
        window.OrderService.addItem({
          id: product.id,
          name: product.name,
          price: product.price,
          mrp: product.mrp,
          image: product.image
        }, addQty);
        var origAddHtml = addBtn.innerHTML;
        addBtn.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i> Added';
        setTimeout(function () {
          addBtn.innerHTML = origAddHtml;
        }, 1200);
        openDrawer();
        return;
      }

      // Drawer item stepper / remove (event delegation).
      var drawerBtn = e.target.closest('.drawer-item-row [data-action]');
      if (drawerBtn && window.OrderService) {
        var row = drawerBtn.closest('.drawer-item-row');
        var itemId = row.getAttribute('data-item-id');
        var action = drawerBtn.getAttribute('data-action');
        if (action === 'remove') {
          window.OrderService.removeItem(itemId);
        } else {
          var qtyEl = row.querySelector('.drawer-qty-stepper span');
          var cur = qtyEl ? parseInt(qtyEl.textContent, 10) || 1 : 1;
          window.OrderService.updateItemQuantity(itemId, action === 'inc' ? cur + 1 : cur - 1);
        }
        renderDrawerItems();
        updateCartBadge();
      }
    });

    var cartBtn = $('shopCartBtn');
    if (cartBtn) cartBtn.addEventListener('click', openDrawer);

    var closeBtn = $('orderDrawerCloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);

    var backdrop = $('orderDrawerBackdrop');
    if (backdrop) backdrop.addEventListener('click', closeDrawer);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeDrawer();
    });

    var submitBtn = $('btnSubmitOrder');
    if (submitBtn) submitBtn.addEventListener('click', submitCheckout);

    var newOrderBtn = $('btnStartNewOrder');
    if (newOrderBtn) newOrderBtn.addEventListener('click', resetDrawerForNewOrder);

    if (window.OrderService && window.OrderService.onCartChange) {
      window.OrderService.onCartChange(function () {
        updateCartBadge();
        var drawer = $('orderDrawer');
        if (drawer && drawer.classList.contains('is-open')) renderDrawerItems();
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Exposed for the product detail page (product-detail.html)          */
  /* ------------------------------------------------------------------ */
  // product-detail.js reads the product list + reuses cardHtml for the
  // Related Products row. shop.js still owns the cart + grids.
  window.CR_SHOP_PRODUCTS = SHOP_PRODUCTS;
  window.CR_SHOP_CARD_HTML = cardHtml;

  /* ------------------------------------------------------------------ */
  /* Init                                                                */
  /* ------------------------------------------------------------------ */
  function init() {
    renderGrids();
    if (!window.OrderService) {
      console.error('Creative Roots Shop: OrderService (js/orders.js) is not loaded — cart is disabled.');
      return;
    }
    bindEvents();
    updateCartBadge();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
