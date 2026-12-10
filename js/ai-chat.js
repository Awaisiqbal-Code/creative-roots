/**
 * Creative Roots — Chat with Us (on-site chat widget)
 * A friendly chat box that feels like Creative Roots' own team member.
 * It answers visitors from a knowledge base built from the business's
 * real facts (services, shop prices, ordering, tracking, contact) and
 * saves every conversation to the Google Sheet (Chats tab) so the team
 * can see what visitors ask and follow up on anything it could not answer.
 * Fully client-side; no visitor data leaves the site except to the team's
 * own Apps Script backend (the same one that saves orders).
 */
(function () {
  'use strict';

  var WHATSAPP = 'https://wa.me/923347009992';
  var AVATAR = 'images/ai-assistant.webp?v=20261210'; // the assistant's own cute face (Jolly)
  var BACKEND = (typeof window !== 'undefined' && window.CR_BACKEND_ORDER_API) ? window.CR_BACKEND_ORDER_API : '';

  /* ------------------------------------------------------------------ */
  /* Knowledge base — every answer uses real Creative Roots facts only. */
  /* Do not invent prices, MOQs, delivery days or policies. When a fact  */
  /* is unconfirmed, the answer says the team confirms it on WhatsApp.   */
  /* ------------------------------------------------------------------ */
  var KB = [
    {
      keys: ['hello', 'hi', 'salam', 'assalam', 'hey', 'aoa', 'good morning', 'good afternoon', 'good evening', 'salaam'],
      answer: 'Hello! Welcome to Creative Roots. How can I help you today? You can ask me about our services, shop prices, how to order, tracking your order, or our contact details.'
    },
    {
      keys: ['service', 'services', 'what do you do', 'what you do', 'kya karte', 'kaam', 'offer', 'kya bechte'],
      answer: 'We offer 8 services: Corporate Giveaways, Digital Printing, Corporate Events, Offset Printing, Outdoor Branding, Panaflex Printing, Exhibition Stalls, and Solar Energy Solutions. Open the Services page to see each one with real completed work.'
    },
    {
      keys: ['price', 'prices', 'rate', 'rates', 'cost', 'kitne', 'kitna', 'paisa', 'paise', 'charges', 'fee', 'price list'],
      answer: 'Our shop prices (per piece): Mug Rs 449, Diary Rs 649, Insulated Bottle Rs 1,049, Executive Pen Rs 149, Keychain Rs 249, T-Shirt Rs 1,349, Cap Rs 349, Tote Bag Rs 999, Cushion Rs 1,999, Shawl Rs 2,499, 2027 Calendar Rs 499, Gift Box Rs 3,800. Open the Shop to see them all and order.'
    },
    {
      keys: ['mug'],
      answer: 'Customised Mug — Rs 449 per piece. Ceramic, white, with your logo printed on it. Add it to cart from the Shop and place your order.'
    },
    {
      keys: ['diary'],
      answer: 'Customised Diary — Rs 649 per piece. Hardbound diary with your logo printed on the cover. Add it to cart from the Shop and place your order.'
    },
    {
      keys: ['bottle'],
      answer: 'Insulated Bottle — Rs 1,049 per piece. Stainless steel, keeps drinks hot or cold, with your logo printed on it. Add it to cart from the Shop.'
    },
    {
      keys: ['pen'],
      answer: 'Executive Pen — Rs 149 per piece. Metal pen, black with gold trim, your logo printed on the barrel. Add it to cart from the Shop.'
    },
    {
      keys: ['gift box', 'giftbox'],
      answer: 'Customised Gift Box — Rs 3,800 per piece (MRP Rs 4,000). Rigid gift box, dark green, with your logo printed on the lid. Add it to cart from the Shop.'
    },
    {
      keys: ['keychain', 'key chain'],
      answer: 'Customised Keychain — Rs 249 per piece. Metal, black, with your logo printed on it. Add it to cart from the Shop.'
    },
    {
      keys: ['tshirt', 't-shirt', 't shirt', 'shirt'],
      answer: 'Customised T-Shirt — Rs 1,349 per piece. Polo T-shirt, black, with your logo printed on it. Add it to cart from the Shop.'
    },
    {
      keys: ['cap'],
      answer: 'Customised Cap — Rs 349 per piece. Baseball cap, black, with your logo printed on it. Add it to cart from the Shop.'
    },
    {
      keys: ['tote', 'bag'],
      answer: 'Customised Tote Bag — Rs 999 per piece. Canvas, cream with black handles, your logo printed on it. Add it to cart from the Shop.'
    },
    {
      keys: ['cushion'],
      answer: 'Customised Cushion — Rs 1,999 per piece. Personalised with your photo, name or logo printed on it. Add it to cart from the Shop.'
    },
    {
      keys: ['shawl'],
      answer: 'Personalised Shawl — Rs 2,499 per piece. Black shawl with gold print, your photo and name printed on it. Add it to cart from the Shop.'
    },
    {
      keys: ['calendar'],
      answer: 'Customised 2027 Calendar — Rs 499 per piece. Wall, desk & pocket calendars with your logo printed on them. Add it to cart from the Shop.'
    },
    {
      keys: ['order', 'how to order', 'how do i order', 'buy', 'purchase', 'place order', 'order karo', 'order karna', 'kharidna'],
      answer: 'Ordering is easy: 1) Open the Shop, 2) Add products to your cart, 3) Click “Place My Order” and fill in your name, WhatsApp number and city. Our support team will contact you on WhatsApp within 2–3 minutes to confirm your order and logo details. You can also track your order from the “Track My Order” page.'
    },
    {
      keys: ['track my order', 'track order', 'how do i track', 'how to track', 'track', 'tracking', 'order status', 'where is my order', 'mera order', 'order kahan'],
      answer: 'You can track your order in 3 steps: 1) Open “Track My Order” from the top menu, 2) Enter your order reference — for example CR-2026-8610, 3) Click “Track Order”. You will see your order steps: Order Placed, Support Team Contact, Order Confirmed, Shipping, and Delivered — plus courier and parcel details once your order is shipped. If you do not have your reference, message us on WhatsApp at +92 334 7009992.'
    },
    {
      keys: ['contact', 'phone', 'whatsapp', 'number', 'call', 'email', 'address', 'location', 'kahan', 'rabta', 'contact number'],
      answer: 'You can reach us on WhatsApp at +92 334 7009992, or email creativeroots77@gmail.com. Our office is at Gohar Center, Muslim Town, Lahore. We are open 10:00 AM – 8:00 PM (Sunday closed).'
    },
    {
      keys: ['timing', 'hours', 'open', 'close', 'kab khulta', 'time', 'working hours', 'sunday', 'deliver on sunday', 'delivery on sunday', 'open on sunday'],
      answer: 'We are open 10:00 AM – 8:00 PM, Monday to Saturday. Sunday is closed. You can message us on WhatsApp anytime at +92 334 7009992.'
    },
    {
      keys: ['delivery', 'shipping', 'deliver', 'courier', 'kitne din', 'pahonch', 'delivery time', 'kab milega'],
      answer: 'We deliver nationwide across Pakistan. The exact delivery time and charges are confirmed with you on WhatsApp before production. Orders over Rs 4,000 need a 20–50% advance before production starts.'
    },
    {
      keys: ['payment', 'advance', 'cod', 'cash on delivery', 'pay', 'paisay kaisay', 'payment method', 'jazzcash', 'easypaisa', 'bank'],
      answer: 'Cash on Delivery is available. For orders over Rs 4,000, a 20–50% advance is needed before production. The exact advance and final price are confirmed with you on WhatsApp.'
    },
    {
      keys: ['logo', 'custom', 'customise', 'customize', 'branding', 'print my logo', 'apna logo'],
      answer: 'Yes — everything is fully customised with your logo, name or photo. Just place your order, and our team will ask you for your logo file on WhatsApp within 2–3 minutes. We design, print and deliver it for you.'
    },
    {
      keys: ['logo file', 'logo kaise', 'logo format', 'send logo', 'logo bhejna'],
      answer: 'After you place your order, our team will ask for your logo file on WhatsApp. You can send it as a PNG, JPG or PDF — any clear file works. If you do not have a logo file, tell us your business name and we will help with the design.'
    },
    {
      keys: ['design', 'design help', 'design consultation', 'free design'],
      answer: 'Yes, we offer free design consultation. Tell us your idea on WhatsApp at +92 334 7009992 and our team will help you design it before printing.'
    },
    {
      keys: ['minimum order', 'moq', 'minimum quantity', 'kitne piece', 'minimum'],
      answer: 'We accept small quantities too — there is no strict minimum on most items. Share the quantity you need on WhatsApp and we will confirm the price for you.'
    },
    {
      keys: ['bulk', 'bulk order', 'bulk discount', 'wholesale', 'large quantity', 'zyada quantity'],
      answer: 'Yes, we offer bulk discounts on large orders. Share your product and quantity on WhatsApp at +92 334 7009992 and we will give you the best price.'
    },
    {
      keys: ['sample', 'sample piece', 'sample dekhna'],
      answer: 'For samples, please message us on WhatsApp at +92 334 7009992 with the product you want to see — our team will guide you.'
    },
    {
      keys: ['catalogue', 'catalog', 'catalog pdf', 'price list pdf', 'brochure'],
      answer: 'To receive our PDF catalogue, message us on WhatsApp at +92 334 7009992 or email creativeroots77@gmail.com and we will send it to you.'
    },
    {
      keys: ['corporate event', 'event', 'conference', 'launch', 'award night', 'seminar'],
      answer: 'Our Corporate Events service covers complete event branding: stage backdrops, entry arches, step-and-repeat media walls, registration desks, banners, delegate badges and lanyards, award-night setups and product-launch displays. Open the Corporate Events service page to see real completed work.'
    },
    {
      keys: ['solar'],
      answer: 'Our Solar Energy Solutions service covers residential, commercial and industrial hybrid solar systems — Tier-1 panels, smart hybrid inverters, lithium battery storage, and turnkey installation. Open the Solar service page to see our work.'
    },
    {
      keys: ['exhibition', 'stall', 'expo', 'booth'],
      answer: 'Our Exhibition Stalls service builds turnkey 3D expo booths, kiosks and event setups. Open the Exhibition Stalls service page to see real completed work.'
    },
    {
      keys: ['printing', 'print', 'offset', 'digital printing'],
      answer: 'We do Digital Printing (HD short-run catalogues, labels, die-cut stickers) and Offset Printing (high-volume commercial printing and packaging). Open the Services page to see both.'
    },
    {
      keys: ['giveaway', 'gift', 'corporate gift'],
      answer: 'Our Corporate Giveaways service offers premium customised merchandise and corporate hampers — gift boxes, diaries, drinkware, pens and more, all branded with your logo. Open the Corporate Giveaways service page to see real work.'
    },
    {
      keys: ['outdoor', 'signage', 'panaflex', 'billboard', 'banner', 'flex'],
      answer: 'We do Outdoor Branding (3D signage, LED fascias and shop-front branding) and Panaflex Printing (large-format billboards, banners and standees). Open the Services page to see both.'
    },
    {
      keys: ['owner', 'who owns', 'who runs', 'boss', 'malik'],
      answer: 'Creative Roots is run by our team in Lahore, Pakistan. You can reach us on WhatsApp at +92 334 7009992 or email creativeroots77@gmail.com.'
    },
    {
      keys: ['about', 'who are you', 'creative roots kya hai', 'about creative roots'],
      answer: 'Creative Roots is a corporate branding and printing company in Lahore, Pakistan. We design, print and deliver corporate gifts, printing, outdoor branding, exhibition stalls, corporate events and solar solutions for businesses across Pakistan.'
    },
    {
      keys: ['your name', 'what is your name', 'who are you', 'tumhara naam', 'apka naam', 'tum kaun ho', 'tum kon ho', 'aap kaun hain', 'aap kon hain'],
      answer: "This is the Creative Roots help chat. I can help you with our services, shop prices, orders and tracking — just ask me anything about Creative Roots!"
    },
    {
      keys: ['robot', 'are you ai', 'are you a robot', 'are you real', 'human or robot', 'ai ho'],
      answer: "I'm the Creative Roots help chat — I answer from our team's real information about services, prices, orders and tracking. For anything I can't answer, our team replies on WhatsApp at +92 334 7009992."
    },
    {
      keys: ['how are you', 'how are u', 'kaise ho', 'kya haal'],
      answer: "I'm doing great, thank you! How can I help you today? Ask me about our services, shop prices, how to order, or tracking your order."
    },
    {
      keys: ['urdu', 'do you speak urdu', 'urdu mein', 'urdu samajhte'],
      answer: 'Yes, I understand Urdu! Aap Urdu mein bhi pooch sakte hain. How can I help you today?'
    },
    {
      keys: ['order is late', 'my order is late', 'order late', 'order delayed', 'delayed', 'not arrived', 'not received', 'order nahi aya', 'order nahi mila'],
      answer: 'I\'m sorry your order is late. Please message us on WhatsApp at +92 334 7009992 with your order reference (for example CR-2026-8610) and our team will check it right away.'
    },
    {
      keys: ['lost my order', 'forgot my order', 'order number', 'order reference', 'no order number', 'order number bhool'],
      answer: 'No problem! Message us on WhatsApp at +92 334 7009992 with your name and phone number, and our team will find your order for you.'
    },
    {
      keys: ['discount', 'any discount', 'offer', 'sale', 'promo', 'sasta'],
      answer: 'Yes, we offer bulk discounts on large orders. Share your product and quantity on WhatsApp at +92 334 7009992 and we will give you the best price.'
    },
    {
      keys: ['wedding card', 'wedding', 'invitation card', 'shadi card', 'shadi', 'shaadi'],
      answer: 'Yes, we print custom cards including wedding and invitation cards. Message us on WhatsApp at +92 334 7009992 with your design and quantity and we will confirm the price for you.'
    },
    {
      keys: ['favourite colour', 'favorite color', 'favourite color', 'pasandeeda rang'],
      answer: 'Our brand colours are dark green and orange. What would you like to know about Creative Roots?'
    },
    {
      keys: ['karachi', 'islamabad', 'lahore', 'deliver to'],
      answer: 'Yes, we deliver nationwide — Lahore, Karachi, Islamabad and all across Pakistan. Share your city when you order and we will confirm delivery with you on WhatsApp.'
    },
    {
      keys: ['thank', 'shukran', 'shukriya', 'thanks'],
      answer: 'You are welcome! If you need anything else, just ask — or message us on WhatsApp at +92 334 7009992.'
    },
    {
      keys: ['bye', 'allah hafiz', 'khuda hafiz'],
      answer: 'Allah Hafiz! Thank you for visiting Creative Roots. We look forward to working with you.'
    },
    {
      keys: ['human', 'real person', 'insaan', 'agent', 'representative', 'baat karni hai'],
      answer: 'Of course — our team is happy to talk to you directly. Message us on WhatsApp at +92 334 7009992 and a real team member will reply, usually within a few hours.'
    }
  ];

  var FALLBACK = 'Hmm, I\'m not sure about that one — I know our services, shop prices, ordering, tracking and contact details best. Let me pass your question to our team: please message us on WhatsApp at +92 334 7009992 and we will reply, usually within a few hours.';

  var SUGGESTIONS = [
    'What services do you offer?',
    'What are the shop prices?',
    'How do I order?',
    'How do I track my order?',
    'Contact details'
  ];

  /* ------------------------------------------------------------------ */
  /* Matching — word-based scoring: an entry wins when the question     */
  /* shares the most words with its key phrases. Longer, more specific */
  /* phrases count more, so "track my order" beats a bare "order".     */
  /* ------------------------------------------------------------------ */
  function normalise(s) {
    return (s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  // Common words that must never count as a match on their own.
  var STOP = { what: 1, when: 1, where: 1, which: 1, your: 1, does: 1, this: 1, that: 1, with: 1, from: 1, about: 1, there: 1, here: 1, want: 1, need: 1, tell: 1, give: 1, have: 1, will: 1, would: 1, should: 1, could: 1, their: 1, them: 1, then: 1, than: 1, into: 1, over: 1, under: 1, after: 1, before: 1, while: 1, being: 1, also: 1, just: 1, like: 1, know: 1 };

  function findAnswer(text) {
    var q = normalise(text);
    if (!q) return { answer: null, known: false };
    var qWords = q.split(' ');
    var best = null, bestScore = 0;
    for (var i = 0; i < KB.length; i++) {
      var entry = KB[i];
      var score = 0;
      for (var j = 0; j < entry.keys.length; j++) {
        var key = entry.keys[j];
        if ((' ' + q + ' ').indexOf(' ' + key + ' ') !== -1) {
          // longer, more specific phrases count more
          score += key.split(' ').length * 2 + key.length * 0.1;
        } else {
          // partial word overlap only for meaningful words (5+ letters, not a stopword)
          var kw = key.split(' ');
          for (var k = 0; k < kw.length; k++) {
            if (kw[k].length > 4 && !STOP[kw[k]] && qWords.indexOf(kw[k]) !== -1) score += 0.5;
          }
        }
      }
      if (score > bestScore) { bestScore = score; best = entry.answer; }
    }
    if (best && bestScore >= 2) return { answer: best, known: true };
    return { answer: FALLBACK, known: false };
  }

  /* ------------------------------------------------------------------ */
  /* Save the conversation to the team's Google Sheet (Chats tab).      */
  /* Fire-and-forget: the chat never waits on it and never shows an     */
  /* error to the visitor.                                              */
  /* ------------------------------------------------------------------ */
  /* Log a chat exchange to the Sheet (Chats tab) so the team can see what
     visitors ask. Status: 'new' = answered from the knowledge base,
     'ai' = answered by Gemini, 'unanswered' = no answer (team follow-up). */
  function logChat(question, answer, status) {
    if (!BACKEND) return;
    try {
      fetch(BACKEND, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({
          type: 'chat',
          question: question,
          answer: answer,
          page: window.location.pathname || '',
          status: status || 'new',
          createdAt: new Date().toISOString()
        })
      }).catch(function () { /* silent */ });
    } catch (e) { /* silent */ }
  }

  /* Ask Gemini (via the Apps Script proxy — the key never leaves the server)
     for a question the knowledge base cannot answer. Returns a Promise that
     resolves to the answer text, or null when Gemini cannot answer. */
  function askGemini(question) {
    if (!BACKEND) return Promise.resolve(null);
    return fetch(BACKEND, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ type: 'gemini', question: question })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        return (d && d.ok && d.answer) ? String(d.answer) : null;
      })
      .catch(function () { return null; });
  }

  /* ------------------------------------------------------------------ */
  /* Widget */
  /* ------------------------------------------------------------------ */
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function build() {
    if (document.getElementById('crAiFab')) return;

    /* Floating button */
    var fab = el('button', 'cr-ai-fab', '<img src="' + AVATAR + '" alt="Creative Roots"><span class="cr-ai-fab__dot"></span><span class="cr-ai-fab__label">Chat with Us</span>');
    fab.id = 'crAiFab';
    fab.setAttribute('aria-label', 'Chat with Creative Roots');
    fab.type = 'button';

    /* Chat panel */
    var panel = el('div', 'cr-ai-panel');
    panel.id = 'crAiPanel';
    panel.setAttribute('aria-hidden', 'true');

    var head = el('div', 'cr-ai-panel__head',
      '<img class="cr-ai-panel__avatar" src="' + AVATAR + '" alt="Creative Roots">' +
      '<div class="cr-ai-panel__title"><strong>Creative Roots</strong><span><i class="cr-ai-panel__online"></i>Online — our team replies instantly</span></div>' +
      '<button type="button" class="cr-ai-panel__close" aria-label="Close chat">&times;</button>');

    var body = el('div', 'cr-ai-panel__body');
    body.id = 'crAiBody';

    var sugg = el('div', 'cr-ai-panel__sugg');
    SUGGESTIONS.forEach(function (s) {
      var b = el('button', 'cr-ai-chip', s);
      b.type = 'button';
      b.addEventListener('click', function () { send(s); });
      sugg.appendChild(b);
    });

    var form = el('form', 'cr-ai-panel__form');
    var input = el('input', 'cr-ai-panel__input');
    input.type = 'text';
    input.placeholder = 'Ask about services, prices, orders…';
    input.setAttribute('aria-label', 'Type your message');
    input.autocomplete = 'off';
    var sendBtn = el('button', 'cr-ai-panel__send', '<i class="fa-solid fa-paper-plane"></i>');
    sendBtn.type = 'submit';
    sendBtn.setAttribute('aria-label', 'Send message');
    form.appendChild(input);
    form.appendChild(sendBtn);

    panel.appendChild(head);
    panel.appendChild(body);
    panel.appendChild(sugg);
    panel.appendChild(form);

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    var open = false;
    function toggle(force) {
      open = (typeof force === 'boolean') ? force : !open;
      panel.classList.toggle('cr-ai-panel--open', open);
      panel.setAttribute('aria-hidden', open ? 'false' : 'true');
      fab.classList.toggle('cr-ai-fab--open', open);
      if (open && !body.dataset.greeted) {
        body.dataset.greeted = '1';
        addMsg('bot', 'Hello! Welcome to Creative Roots. How can I help you today? Ask me about our services, shop prices, how to order, tracking, or contact details.');
        input.focus();
      } else if (open) {
        input.focus();
      }
    }

    function addMsg(who, text) {
      var row = el('div', 'cr-ai-msg cr-ai-msg--' + who);
      if (who === 'bot') {
        row.innerHTML = '<img class="cr-ai-msg__avatar" src="' + AVATAR + '" alt=""><div class="cr-ai-msg__bubble"></div>';
        row.querySelector('.cr-ai-msg__bubble').textContent = text;
      } else {
        row.innerHTML = '<div class="cr-ai-msg__bubble"></div>';
        row.querySelector('.cr-ai-msg__bubble').textContent = text;
      }
      body.appendChild(row);
      body.scrollTop = body.scrollHeight;
      return row;
    }

    function send(text) {
      var t = (text || '').trim();
      if (!t) return;
      addMsg('user', t);
      input.value = '';
      var typing = el('div', 'cr-ai-msg cr-ai-msg--bot cr-ai-typing');
      typing.innerHTML = '<img class="cr-ai-msg__avatar" src="' + AVATAR + '" alt=""><div class="cr-ai-msg__bubble"><span></span><span></span><span></span></div>';
      body.appendChild(typing);
      body.scrollTop = body.scrollHeight;
      setTimeout(function () {
        if (typing.parentNode) typing.parentNode.removeChild(typing);
        var res = findAnswer(t);
        if (res.known) {
          addMsg('bot', res.answer);
          logChat(t, res.answer, 'new');
          return;
        }
        /* Not in the knowledge base — ask Gemini (server-side, key is safe).
           Keep the typing dots up while Gemini answers. */
        var typing2 = el('div', 'cr-ai-msg cr-ai-msg--bot cr-ai-typing');
        typing2.innerHTML = '<img class="cr-ai-msg__avatar" src="' + AVATAR + '" alt=""><div class="cr-ai-msg__bubble"><span></span><span></span><span></span></div>';
        body.appendChild(typing2);
        body.scrollTop = body.scrollHeight;
        askGemini(t).then(function (aiAnswer) {
          if (typing2.parentNode) typing2.parentNode.removeChild(typing2);
          if (aiAnswer) {
            addMsg('bot', aiAnswer);
            logChat(t, aiAnswer, 'ai');
          } else {
            addMsg('bot', res.answer);
            logChat(t, res.answer, 'unanswered');
            var wa = el('div', 'cr-ai-msg cr-ai-msg--bot');
            wa.innerHTML = '<img class="cr-ai-msg__avatar" src="' + AVATAR + '" alt=""><div class="cr-ai-msg__bubble"><a href="' + WHATSAPP + '?text=' + encodeURIComponent('Hello Creative Roots, I have a question: ' + t) + '" target="_blank" rel="noopener noreferrer" style="display:inline-block;background:#16a34a;color:#fff;font-weight:700;padding:8px 14px;border-radius:999px;text-decoration:none;">Chat on WhatsApp →</a></div>';
            body.appendChild(wa);
            body.scrollTop = body.scrollHeight;
          }
        });
      }, 650);
    }

    /* ---- The chat button is draggable: the visitor can move it anywhere
       on the screen, and it stays where they put it (saved on the device). */
    var lastDragEnd = 0;
    try {
      var savedPos = JSON.parse(localStorage.getItem('crAiFabPos') || 'null');
      if (savedPos && typeof savedPos.left === 'number' && typeof savedPos.top === 'number') {
        fab.style.left = savedPos.left + 'px';
        fab.style.top = savedPos.top + 'px';
        fab.style.right = 'auto';
        fab.style.bottom = 'auto';
      }
    } catch (e) {}
    var dragging = false, moved = false, startX = 0, startY = 0, origLeft = 0, origTop = 0;
    fab.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      dragging = true; moved = false;
      startX = e.clientX; startY = e.clientY;
      var r = fab.getBoundingClientRect();
      origLeft = r.left; origTop = r.top;
      try { fab.setPointerCapture(e.pointerId); } catch (err) {}
      fab.classList.add('cr-ai-fab--dragging');
    });
    fab.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX, dy = e.clientY - startY;
      if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      if (!moved) return;
      var left = Math.min(Math.max(8, origLeft + dx), window.innerWidth - fab.offsetWidth - 8);
      var top = Math.min(Math.max(8, origTop + dy), window.innerHeight - fab.offsetHeight - 8);
      fab.style.left = left + 'px';
      fab.style.top = top + 'px';
      fab.style.right = 'auto';
      fab.style.bottom = 'auto';
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      fab.classList.remove('cr-ai-fab--dragging');
      if (moved) {
        lastDragEnd = Date.now();
        try {
          var r = fab.getBoundingClientRect();
          localStorage.setItem('crAiFabPos', JSON.stringify({ left: Math.round(r.left), top: Math.round(r.top) }));
        } catch (err) {}
      }
    }
    fab.addEventListener('pointerup', endDrag);
    fab.addEventListener('pointercancel', endDrag);

    /* ---- Cute greeting bubble after a few seconds. ---- */
    var greet = el('div', 'cr-ai-greet', '<span>Hi! Need help?</span><button type="button" class="cr-ai-greet__close" aria-label="Dismiss">&times;</button>');
    document.body.appendChild(greet);
    function positionGreet() {
      var r = fab.getBoundingClientRect();
      greet.style.display = 'flex';
      var gw = greet.offsetWidth, gh = greet.offsetHeight;
      /* Align the bubble's right edge with the button's right edge, directly
         above it — so on a narrow phone it sits above the button, never
         pushed over to the left side above the WhatsApp icon. */
      var left = Math.min(Math.max(12, r.right - gw), window.innerWidth - gw - 12);
      var top = Math.max(12, r.top - gh - 12);
      greet.style.left = left + 'px';
      greet.style.top = top + 'px';
      greet.style.right = 'auto';
      greet.style.bottom = 'auto';
    }
    setTimeout(function () {
      if (!open && !greet.dataset.dismissed) {
        positionGreet();
        greet.style.display = 'flex';
        setTimeout(function () { greet.style.display = 'none'; }, 12000);
      }
    }, 5000);
    greet.querySelector('.cr-ai-greet__close').addEventListener('click', function (e) {
      e.stopPropagation();
      greet.style.display = 'none';
      greet.dataset.dismissed = '1';
    });
    greet.addEventListener('click', function () {
      greet.style.display = 'none';
      toggle(true);
    });

    /* ---- WhatsApp button: make it lively — the "Need Help?" bubble pops
       in after a few seconds so visitors notice it, then hides again. ---- */
    var wa = document.querySelector('.floating-whatsapp-widget');
    if (wa) {
      wa.classList.add('cr-wa-bounce');
      setTimeout(function () {
        wa.classList.add('cr-wa-show-bubble');
        setTimeout(function () { wa.classList.remove('cr-wa-show-bubble'); }, 9000);
      }, 4000);
    }

    fab.addEventListener('click', function () {
      if (Date.now() - lastDragEnd < 200) return; // a drag just ended — not a tap
      toggle();
    });
    head.querySelector('.cr-ai-panel__close').addEventListener('click', function () { toggle(false); });
    form.addEventListener('submit', function (e) { e.preventDefault(); send(input.value); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
