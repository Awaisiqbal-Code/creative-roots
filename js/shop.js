!function () {
  "use strict";
  var PRODUCTS = (window.CR_SB_PRODUCTS || []).slice();
  var CATEGORY_ORDER = ["Gift Boxes", "Notebooks", "Bottles & Tumblers", "Metal Pens", "Keychains", "Mugs", "Gadgets", "Card Holders", "Cables and Chargers", "USB", "Plastic Pens"];
  function categoryMix(list) {
    var buckets = {};
    list.forEach(function (p) { (buckets[p.category] = buckets[p.category] || []).push(p); });
    var order = CATEGORY_ORDER.filter(function (c) { return buckets[c]; })
      .concat(Object.keys(buckets).filter(function (c) { return CATEGORY_ORDER.indexOf(c) < 0; }));
    var out = [], round = 0, added = true;
    while (added) {
      added = false;
      order.forEach(function (c) {
        // Gift boxes zyada dikhane hain: pehle 3 rounds mein 2,2
        var take = (c === "Gift Boxes" && round < 3) ? 2 : 1;
        for (var i = 0; i < take; i++) {
          var p = buckets[c][round * (c === "Gift Boxes" ? 2 : 1) + i] || (c === "Gift Boxes" ? buckets[c][round + 3 + i] : null);
          if (p && out.indexOf(p) < 0) { out.push(p); added = true; }
        }
      });
      round++;
      if (round > 200) break;
    }
    return out;
  }
  PRODUCTS = categoryMix(PRODUCTS);

  var PRICE_ON_REQUEST = "Price on Request";
  var PAGE_SIZE = 48;

  function el(id) { return document.getElementById(id); }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function off(p) { return !p.mrp || !p.price || p.mrp <= p.price ? 0 : Math.round(100 * (1 - p.price / p.mrp)); }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function findProduct(id) { for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i]; return null; }

  function cardHTML(p, idx) {
    var price = (typeof p.price === "number" && p.price > 0)
      ? '<span class="shop-price__sale">Rs ' + fmt(p.price) + "</span>" +
        (off(p) > 0 ? '<s class="shop-price__mrp">Rs ' + fmt(p.mrp) + '</s><span class="shop-price__off">' + off(p) + "% OFF</span>" : "")
      : '<span class="shop-price__sale">' + PRICE_ON_REQUEST + "</span>";
    var hover = p.hoverImage ? '<img src="' + p.hoverImage + '" alt="" aria-hidden="true" width="640" height="640" loading="lazy" class="shop-card__img--hover">' : "";
    var badge = p.badge ? '<span class="shop-card__badge">' + esc(p.badge) + "</span>" : "";
    return '<article class="shop-card" data-product-id="' + p.id + '">' +
      '<div class="shop-card__media"><a class="shop-card__link" href="product-detail.html?id=' + p.id + '" aria-label="' + esc(p.name) + ' — view details">' +
      '<img src="' + p.image + '" alt="' + esc(p.name) + '" width="640" height="640"' + (idx === 0 ? ' fetchpriority="high"' : ' loading="lazy"') + ">" +
      hover + badge + "</a>" +
      '<button type="button" class="shop-card__quickadd">Add to Cart</button></div>' +
      '<div class="shop-card__body"><h3 class="shop-card__name"><a href="product-detail.html?id=' + p.id + '">' + esc(p.name) + "</a></h3>" +
      '<p class="shop-card__desc">' + esc(p.description) + "</p>" +
      '<p class="shop-card__price">' + price + "</p>" +
      '<div class="shop-card__actions"><div class="drawer-qty-stepper shop-qty" data-qty="1">' +
      '<button type="button" data-action="dec" aria-label="Decrease quantity">&minus;</button>' +
      '<span class="shop-qty__value">1</span>' +
      '<button type="button" data-action="inc" aria-label="Increase quantity">+</button></div>' +
      '<button type="button" class="shop-card__add"><i class="fa-solid fa-cart-plus" aria-hidden="true"></i> Add to Cart</button>' +
      "</div></div></article>";
  }

  function updateCartBadge() {
    var badge = el("cartBadge");
    if (!badge || !window.OrderService) return;
    var count = window.OrderService.getCartCount();
    badge.textContent = count;
    badge.style.display = count > 0 ? "flex" : "none";
    var counters = document.querySelectorAll(".cart-items-counter");
    for (var i = 0; i < counters.length; i++) counters[i].textContent = count;
    var btn = el("shopCartBtn"), label = el("cartCountLabel");
    if (btn) {
      if (count > 0) { btn.classList.add("has-items"); btn.setAttribute("aria-label", "View cart, " + count + (count === 1 ? " item" : " items")); }
      else { btn.classList.remove("has-items"); btn.setAttribute("aria-label", "View cart"); }
    }
    if (label) { label.textContent = count; label.style.display = count > 0 ? "inline-block" : "none"; }
  }

  function openDrawer() {
    var drawer = el("orderDrawer"), backdrop = el("orderDrawerBackdrop");
    if (!drawer) return;
    renderDrawer();
    drawer.classList.add("is-open"); drawer.inert = false; drawer.setAttribute("aria-hidden", "false");
    if (backdrop) { backdrop.classList.add("is-open"); backdrop.setAttribute("aria-hidden", "false"); }
    document.body.style.overflow = "hidden";
  }
  function closeDrawer() {
    var drawer = el("orderDrawer"), backdrop = el("orderDrawerBackdrop");
    if (!drawer) return;
    drawer.classList.remove("is-open"); drawer.inert = true; drawer.setAttribute("aria-hidden", "true");
    if (backdrop) { backdrop.classList.remove("is-open"); backdrop.setAttribute("aria-hidden", "true"); }
    document.body.style.overflow = "";
  }

  function renderDrawer() {
    var list = el("drawerItemsList");
    if (!list || !window.OrderService) return;
    var cart = window.OrderService.getCart(), footer = el("drawerOrderForm"), form = el("drawerOrderForm");
    var footerEl = el("orderDrawerFooter");
    if (!cart.length) {
      list.innerHTML = '<p class="drawer-empty">Your cart is empty.<br>Add a product from the Shop section to place an order.</p>';
      if (form) form.style.display = "none";
      if (footerEl) footerEl.style.display = "none";
      return;
    }
    if (form) form.style.display = "";
    if (footerEl) footerEl.style.display = "";
    list.innerHTML = cart.map(function (item) {
      var img = item.image ? '<img src="' + item.image + '" alt="" class="drawer-item-thumb">' : "";
      var line = typeof item.price !== "number" ? PRICE_ON_REQUEST
        : "Rs " + fmt(item.price) + " x " + item.quantity + " = Rs " + fmt(item.price * item.quantity);
      return '<div class="drawer-item-row" data-item-id="' + item.id + '">' + img +
        '<div class="drawer-item-details"><div class="drawer-item-title">' + esc(item.name) + "</div>" +
        '<div class="drawer-item-price">' + line + "</div></div>" +
        '<div class="drawer-qty-stepper"><button type="button" data-action="dec" aria-label="Decrease quantity">&minus;</button>' +
        "<span>" + item.quantity + '</span><button type="button" data-action="inc" aria-label="Increase quantity">+</button></div>' +
        '<button type="button" class="btn-remove-item" data-action="remove" aria-label="Remove item"><i class="fa-solid fa-trash" aria-hidden="true"></i></button></div>';
    }).join("");
    var total = cart.reduce(function (sum, item) { return sum + (typeof item.price === "number" ? item.price : 0) * item.quantity; }, 0);
    if (cart.every(function (item) { return typeof item.price === "number"; }) && total > 0) {
      list.innerHTML += '<div class="drawer-total"><span>Total</span><span>Rs ' + fmt(total) + "</span></div>";
    }
  }

  function markError(id, has) { var n = el(id); if (n) n.classList.toggle("has-error", !!has); }

  function submitOrder() {
    if (!window.OrderService) return;
    var data = {
      name: el("orderCustomerName") ? el("orderCustomerName").value : "",
      phone: el("orderCustomerPhone") ? el("orderCustomerPhone").value : "",
      city: el("orderCustomerCity") ? el("orderCustomerCity").value : "",
      address: el("orderCustomerAddress") ? el("orderCustomerAddress").value : "",
      dateRequired: el("orderCustomerDate") ? el("orderCustomerDate").value : "",
      notes: el("orderCustomerNotes") ? el("orderCustomerNotes").value : ""
    };
    var check = window.OrderService.validateOrder(data, window.OrderService.getCart());
    markError("orderCustomerName", check.errors.name);
    markError("orderCustomerPhone", check.errors.phone);
    markError("orderCustomerCity", check.errors.city);
    if (check.isValid) {
      var btn = el("btnSubmitOrder"), old = btn ? btn.innerHTML : "";
      if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> <span>Placing Order...</span>'; }
      window.OrderService.submitOrder(data, null, null).then(function (res) {
        var body = el("orderDrawerBody"), footer = el("orderDrawerFooter"), success = el("orderSuccessScreen");
        if (body) body.style.display = "none";
        if (footer) footer.style.display = "none";
        if (success) {
          success.style.display = "block";
          var ref = el("successOrderRefNumber"); if (ref) ref.textContent = res.order.orderRef;
          var wa = el("btnSendOrderWhatsApp"); if (wa) wa.href = res.whatsAppUrl;
          var track = el("btnTrackOrder"); if (track) track.href = "track-order.html?ref=" + encodeURIComponent(res.order.orderRef);
        }
        updateCartBadge();
      }).catch(function (err) {
        if (err && err.errors) {
          markError("orderCustomerName", err.errors.name);
          markError("orderCustomerPhone", err.errors.phone);
          markError("orderCustomerCity", err.errors.city);
        }
      }).finally(function () { if (btn) { btn.disabled = false; btn.innerHTML = old; } });
    } else {
      var focusEl = el("orderCustomerName") && check.errors.name ? el("orderCustomerName")
        : el("orderCustomerPhone") && check.errors.phone ? el("orderCustomerPhone") : el("orderCustomerCity");
      if (focusEl) focusEl.focus();
    }
  }

  function resetOrder() {
    var success = el("orderSuccessScreen"), body = el("orderDrawerBody"), form = el("drawerOrderForm");
    if (success) success.style.display = "none";
    if (body) body.style.display = "";
    if (form) form.reset();
    renderDrawer();
    closeDrawer();
  }

  function bindCart() {
    document.addEventListener("click", function (ev) {
      var step = ev.target.closest('[data-action="dec"], [data-action="inc"]');
      var card = ev.target.closest(".shop-card");
      if (step && card) {
        var qtyBox = step.closest(".shop-qty");
        if (qtyBox) {
          var val = qtyBox.querySelector(".shop-qty__value");
          var qty = parseInt(qtyBox.getAttribute("data-qty"), 10) || 1;
          qty = step.getAttribute("data-action") === "inc" ? qty + 1 : Math.max(1, qty - 1);
          qtyBox.setAttribute("data-qty", qty);
          if (val) val.textContent = qty;
          return;
        }
      }
      var addBtn = ev.target.closest(".shop-card__add, .shop-card__quickadd");
      if (addBtn && card && window.OrderService) {
        var product = findProduct(card.getAttribute("data-product-id"));
        if (!product) return;
        var box = card.querySelector(".shop-qty");
        var amount = (box && parseInt(box.getAttribute("data-qty"), 10)) || 1;
        window.OrderService.addItem({ id: product.id, name: product.name, price: product.price, mrp: product.mrp, image: product.image }, amount);
        var old = addBtn.innerHTML;
        addBtn.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i> Added';
        setTimeout(function () { addBtn.innerHTML = old; }, 1200);
        openDrawer();
        return;
      }
      var drawerBtn = ev.target.closest(".drawer-item-row [data-action]");
      if (drawerBtn && window.OrderService) {
        var row = drawerBtn.closest(".drawer-item-row");
        var id = row.getAttribute("data-item-id"), action = drawerBtn.getAttribute("data-action");
        if (action === "remove") window.OrderService.removeItem(id);
        else {
          var span = row.querySelector(".drawer-qty-stepper span");
          var cur = (span && parseInt(span.textContent, 10)) || 1;
          window.OrderService.updateItemQuantity(id, action === "inc" ? cur + 1 : cur - 1);
        }
        renderDrawer(); updateCartBadge();
      }
    });
    var cartBtn = el("shopCartBtn"); if (cartBtn) cartBtn.addEventListener("click", openDrawer);
    var closeBtn = el("orderDrawerCloseBtn"); if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
    var backdrop = el("orderDrawerBackdrop"); if (backdrop) backdrop.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") closeDrawer(); });
    var submit = el("btnSubmitOrder"); if (submit) submit.addEventListener("click", submitOrder);
    var again = el("btnStartNewOrder"); if (again) again.addEventListener("click", resetOrder);
    if (window.OrderService && window.OrderService.onCartChange) {
      window.OrderService.onCartChange(function () {
        updateCartBadge();
        var drawer = el("orderDrawer");
        if (drawer && drawer.classList.contains("is-open")) renderDrawer();
      });
    }
  }

  /* Shop All Products: category filter + search + load more */
  function initShopAll(grid) {
    var categories = ["All Products"];
    PRODUCTS.forEach(function (p) { if (categories.indexOf(p.category) === -1) categories.push(p.category); });
    var state = { category: "All Products", query: "", shown: PAGE_SIZE };

    var bar = document.createElement("div");
    bar.className = "shop-filter-bar";
    bar.innerHTML =
      '<div class="shop-filter-pills" role="tablist" aria-label="Product categories">' +
      categories.map(function (c) {
        var n = c === "All Products" ? PRODUCTS.length : PRODUCTS.filter(function (p) { return p.category === c; }).length;
        return '<button type="button" class="shop-filter-pill' + (c === state.category ? " is-active" : "") +
          '" data-category="' + esc(c) + '">' + esc(c) + ' <span>' + n + "</span></button>";
      }).join("") + "</div>" +
      '<div class="shop-filter-search"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>' +
      '<input type="search" id="shopSearchInput" placeholder="Search products..." aria-label="Search products"></div>' +
      '<p class="shop-filter-count" id="shopFilterCount" aria-live="polite"></p>';
    grid.parentNode.insertBefore(bar, grid);

    var moreWrap = document.createElement("div");
    moreWrap.className = "shop-load-more-wrap";
    moreWrap.innerHTML = '<button type="button" class="shop-load-more" id="shopLoadMore">Load More Products</button>';
    grid.parentNode.insertBefore(moreWrap, grid.nextSibling);

    function filtered() {
      var q = state.query.trim().toLowerCase();
      return PRODUCTS.filter(function (p) {
        if (state.category !== "All Products" && p.category !== state.category) return false;
        if (q && (p.name + " " + p.category + " " + p.description).toLowerCase().indexOf(q) === -1) return false;
        return true;
      });
    }
    function render() {
      var list = filtered();
      var visible = list.slice(0, state.shown);
      grid.innerHTML = visible.length
        ? visible.map(cardHTML).join("")
        : '<p class="shop-empty">No products found. Try another category or search.</p>';
      var count = el("shopFilterCount");
      if (count) count.textContent = "Showing " + visible.length + " of " + list.length + " products";
      var more = el("shopLoadMore");
      if (more) more.style.display = list.length > state.shown ? "" : "none";
    }
    bar.addEventListener("click", function (ev) {
      var pill = ev.target.closest(".shop-filter-pill");
      if (!pill) return;
      state.category = pill.getAttribute("data-category");
      state.shown = PAGE_SIZE;
      bar.querySelectorAll(".shop-filter-pill").forEach(function (b) { b.classList.toggle("is-active", b === pill); });
      render();
    });
    var input = el("shopSearchInput");
    if (input) input.addEventListener("input", function () { state.query = input.value; state.shown = PAGE_SIZE; render(); });
    var more = el("shopLoadMore");
    if (more) more.addEventListener("click", function () { state.shown += PAGE_SIZE; render(); });
    render();
  }

  function init() {
    var marquee = el("shopGrid");
    if (marquee) {
      var hot = PRODUCTS.slice(0, 26).map(cardHTML).join("");
      marquee.innerHTML = hot + hot;
    }
    var all = el("shopAllGrid");
    if (all) initShopAll(all);
    if (window.OrderService) { bindCart(); updateCartBadge(); }
    else console.error("Creative Roots Shop: OrderService (js/orders.js) is not loaded — cart is disabled.");
  }

  window.CR_SHOP_PRODUCTS = PRODUCTS;
  window.CR_SHOP_CARD_HTML = cardHTML;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
}();
