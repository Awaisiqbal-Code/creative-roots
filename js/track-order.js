/**
 * Creative Roots — Track My Order (real orders only)
 * A reference is looked up in the order backend (Apps Script web app
 * connected to the "Creative Roots — Orders" Google Sheet). ONLY an order
 * that exists in the Sheet is shown, with exactly the details the Sheet
 * holds (items, total, status). A reference that is not in the Sheet shows
 * "Order not found" — no dummy or generic timeline is ever shown for an
 * unknown reference, and nothing is shown until the lookup answers.
 */
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }

  function show(el, on) { if (el) el.style.display = on ? 'block' : 'none'; }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // A done step shows a green TICK, not its original phone/truck icon.
  // The original icon is remembered so a "next" step keeps its own icon.
  function setStepIcon(stepEl, done) {
    var icon = stepEl.querySelector('.track-step__icon i');
    if (!icon) return;
    if (!icon.getAttribute('data-orig-icon')) {
      icon.setAttribute('data-orig-icon', icon.className);
    }
    icon.className = done ? 'fa-solid fa-check' : icon.getAttribute('data-orig-icon');
  }

  function setStepState(currentStep) {
    // currentStep: the step in progress (2 = support contact next,
    // 3 = production/delivery next). Steps before it are done (green tick).
    var steps = document.querySelectorAll('.track-step');
    for (var i = 0; i < steps.length; i++) {
      var n = parseInt(steps[i].getAttribute('data-step'), 10);
      steps[i].classList.remove('is-done', 'is-next');
      if (n < currentStep) { steps[i].classList.add('is-done'); setStepIcon(steps[i], true); }
      else if (n === currentStep) { steps[i].classList.add('is-next'); setStepIcon(steps[i], false); }
      else { setStepIcon(steps[i], false); }
    }
    // Step 1 (Order Placed) is always done once the order exists.
    var s1 = document.querySelector('.track-step[data-step="1"]');
    if (s1) { s1.classList.remove('is-next'); s1.classList.add('is-done'); setStepIcon(s1, true); }
  }

  function markAllDone() {
    var steps = document.querySelectorAll('.track-step');
    for (var i = 0; i < steps.length; i++) {
      steps[i].classList.remove('is-next');
      steps[i].classList.add('is-done');
      setStepIcon(steps[i], true);
    }
  }

  function sumRow(label, value, isStatus) {
    return '<div class="track-sum-row"><span>' + escapeHtml(label) + '</span><strong' +
      (isStatus ? ' class="track-status"' : '') + '>' + escapeHtml(value) + '</strong></div>';
  }

  function renderSummary(data) {
    var summary = $('trackOrderSummary');
    if (!summary) return;
    var rows = '';
    if (data.customer) rows += sumRow('Customer', data.customer);
    if (data.category) rows += sumRow('Category', data.category);
    if (data.items) rows += sumRow('Items', data.items);
    if (data.total != null && data.total !== '') rows += sumRow('Total', 'Rs ' + data.total);
    rows += sumRow('Status', data.status || 'pending', true);
    summary.innerHTML = rows;
    show(summary, true);
  }

  function showNotFound(ref, title, text) {
    show($('trackLoading'), false);
    show($('trackResult'), false);
    var nf = $('trackNotFound');
    var nfTitle = $('trackNotFoundTitle');
    var nfText = $('trackNotFoundText');
    var nfRef = $('trackNotFoundRef');
    if (nfTitle) nfTitle.textContent = title || 'Order not found';
    if (nfText) nfText.textContent = text || 'Please check the reference and try again.';
    if (nfRef) nfRef.textContent = ref || '';
    show(nf, true);
  }

  function lookupOrder(ref) {
    var api = (typeof window !== 'undefined' && window.CR_BACKEND_ORDER_API) ? window.CR_BACKEND_ORDER_API : null;
    show($('trackNotFound'), false);
    show($('trackResult'), false);
    show($('trackLoading'), true);
    if (!api) {
      showNotFound(ref, 'Tracking is unavailable right now',
        'Please message us on WhatsApp with your order reference and we will check it for you.');
      return;
    }
    var url = api + (api.indexOf('?') === -1 ? '?' : '&') + 'ref=' + encodeURIComponent(ref);
    fetch(url).then(function (res) { return res.json(); }).then(function (data) {
      show($('trackLoading'), false);
      if (!data || !data.ok) {
        // Not in the Sheet: no timeline, no dummy details — just "not found".
        showNotFound(ref, 'Order not found',
          'We could not find an order with this reference. Please check the reference and try again, or message us on WhatsApp with it.');
        return;
      }
      var shown = $('trackRefShown');
      if (shown) shown.textContent = data.orderRef || ref;
      renderSummary(data);
      // Parcel information (courier / tracking / expected delivery, written
      // by the team in the Sheet). Shown whenever the Sheet has it.
      var parcelEl = $('trackParcel');
      var parcelText = $('trackParcelText');
      if (parcelEl) {
        if (data.parcel) {
          if (parcelText) parcelText.textContent = data.parcel;
          show(parcelEl, true);
        } else {
          show(parcelEl, false);
        }
      }
      var st = String(data.status || 'pending').toLowerCase();
      var cancelledEl = $('trackCancelled');
      var stepsEl = document.querySelector('.track-steps');
      if (st === 'cancelled' || st === 'canceled') {
        if (stepsEl) stepsEl.style.display = 'none';
        if (cancelledEl) cancelledEl.hidden = false;
      } else {
        if (stepsEl) stepsEl.style.display = '';
        if (cancelledEl) cancelledEl.hidden = true;
        if (st === 'delivered') markAllDone(); // delivered: all 5 steps ticked
        else if (st === 'shipped') setStepState(5); // shipped: steps 1-4 done, delivery next
        else if (st === 'confirmed' || st === 'in production' || st === 'production') setStepState(4); // confirmed/in production: steps 1-3 done, shipping next
        else if (st === 'contacted') setStepState(3); // contacted: steps 1-2 done, confirmation next
        else setStepState(2); // pending: placed, support contact is next
      }
      var note = $('trackNote');
      if (note) note.textContent = 'Order found. If anything looks wrong, message us on WhatsApp with your order reference.';
      show($('trackResult'), true);
    }).catch(function () {
      showNotFound(ref, 'Could not reach the order system',
        'Please try again in a moment, or message us on WhatsApp with your order reference.');
    });
  }

  function init() {
    var form = $('trackForm');
    var input = $('trackRefInput');
    if (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var ref = input ? input.value.trim() : '';
        if (!ref) { if (input) input.focus(); return; }
        lookupOrder(ref);
      });
    }
    // Deep link: track-order.html?ref=CR-2026-0001 (from the success screen).
    var params = new URLSearchParams(window.location.search);
    var ref = params.get('ref');
    if (ref) {
      if (input) input.value = ref;
      lookupOrder(ref);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
