/**
 * Creative Roots AI — Personal AI assistant for creativeroots.pk
 * A friendly on-site chatbot that answers visitor questions about
 * Creative Roots (services, shop prices, ordering, tracking, contact).
 * Fully client-side: keyword matching against a real knowledge base.
 * No backend, no API key. Falls back to WhatsApp for anything it cannot answer.
 */
(function () {
  'use strict';

  var WHATSAPP = 'https://wa.me/923347009992';
  var AVATAR = 'images/ai-assistant.webp';

  /* ------------------------------------------------------------------ */
  /* Knowledge base — every answer uses real Creative Roots facts only. */
  /* ------------------------------------------------------------------ */
  var KB = [
    {
      keys: ['hello', 'hi', 'salam', 'assalam', 'hey', 'aoa', 'good morning', 'good afternoon', 'good evening'],
      answer: 'Hello! Welcome to Creative Roots. I am the Creative Roots AI assistant. Ask me about our services, shop prices, how to order, tracking your order, or contact details — or tap a suggestion below.'
    },
    {
      keys: ['service', 'services', 'what do you do', 'what you do', 'kya karte', 'kaam', 'offer'],
      answer: 'We offer 8 services: Corporate Giveaways, Digital Printing, Corporate Events, Offset Printing, Outdoor Branding, Panaflex Printing, Exhibition Stalls, and Solar Energy Solutions. Tap “Explore Our Services” on the homepage or open the Services page to see each one with real completed work.'
    },
    {
      keys: ['price', 'prices', 'rate', 'rates', 'cost', 'kitne', 'kitna', 'paisa', 'paise', 'charges', 'fee'],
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
      keys: ['order', 'how to order', 'buy', 'purchase', 'place order', 'order karo', 'order karna'],
      answer: 'Ordering is easy: 1) Open the Shop, 2) Add products to your cart, 3) Click “Place My Order” and fill in your name, WhatsApp number and city. Our support team will contact you on WhatsApp within 2–3 minutes to confirm your order and logo details. You can also track your order from the “Track My Order” page.'
    },
    {
      keys: ['track my order', 'track order', 'how do i track', 'how to track', 'track', 'tracking', 'order status', 'where is my order', 'mera order'],
      answer: 'You can track your order in 3 steps: 1) Open “Track My Order” from the top menu, 2) Enter your order reference — for example CR-2026-8610, 3) Click “Track Order”. You will see your order steps: Order Placed, Support Team Contact, Order Confirmed, Shipping, and Delivered — plus courier and parcel details once your order is shipped. If you do not have your reference, message us on WhatsApp at +92 334 7009992.'
    },
    {
      keys: ['contact', 'phone', 'whatsapp', 'number', 'call', 'email', 'address', 'location', 'kahan', 'rabta'],
      answer: 'You can reach us on WhatsApp at +92 334 7009992, or email creativeroots77@gmail.com. Our office is at Gohar Center, Muslim Town, Lahore. We are open 10:00 AM – 8:00 PM (Sunday closed).'
    },
    {
      keys: ['timing', 'hours', 'open', 'close', 'kab khulta', 'time'],
      answer: 'We are open 10:00 AM – 8:00 PM, Monday to Saturday. Sunday is closed. You can message us on WhatsApp anytime at +92 334 7009992.'
    },
    {
      keys: ['delivery', 'shipping', 'deliver', 'courier', 'kitne din', 'pahonch'],
      answer: 'We deliver nationwide across Pakistan. Final delivery time and charges are confirmed on WhatsApp before production. Orders over Rs 4,000 need a 20–50% advance before production starts.'
    },
    {
      keys: ['payment', 'advance', 'cod', 'cash on delivery', 'pay', 'paisay kaisay'],
      answer: 'Cash on Delivery is available. For orders over Rs 4,000, a 20–50% advance is needed before production. The exact advance and final price are confirmed with you on WhatsApp.'
    },
    {
      keys: ['logo', 'custom', 'customise', 'customize', 'branding', 'print my logo'],
      answer: 'Yes — everything is fully customised with your logo, name or photo. Just place your order, and our team will ask you for your logo file on WhatsApp within 2–3 minutes. We design, print and deliver it for you.'
    },
    {
      keys: ['corporate event', 'event', 'conference', 'launch', 'award night'],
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
      keys: ['printing', 'print'],
      answer: 'We do Digital Printing (HD short-run catalogues, labels, die-cut stickers) and Offset Printing (high-volume commercial printing and packaging). Open the Services page to see both.'
    },
    {
      keys: ['giveaway', 'gift', 'corporate gift'],
      answer: 'Our Corporate Giveaways service offers premium customised merchandise and corporate hampers — gift boxes, diaries, drinkware, pens and more, all branded with your logo. Open the Corporate Giveaways service page to see real work.'
    },
    {
      keys: ['about', 'who are you', 'company', 'creative roots kya hai'],
      answer: 'Creative Roots is a corporate branding and printing company in Lahore, Pakistan. We design, print and deliver corporate gifts, printing, outdoor branding, exhibition stalls, corporate events and solar solutions for businesses across Pakistan.'
    },
    {
      keys: ['thank', 'shukran', 'shukriya', 'thanks'],
      answer: 'You are welcome! If you need anything else, just ask — or message us on WhatsApp at +92 334 7009992.'
    },
    {
      keys: ['bye', 'allah hafiz', 'khuda hafiz'],
      answer: 'Allah Hafiz! Thank you for visiting Creative Roots. We look forward to working with you.'
    }
  ];

  var FALLBACK = 'I am not sure about that one yet. For a detailed answer, please message our team on WhatsApp at +92 334 7009992 — they reply within a few hours. Or ask me about services, shop prices, ordering, tracking or contact details.';

  var SUGGESTIONS = [
    'What services do you offer?',
    'What are the shop prices?',
    'How do I order?',
    'How do I track my order?',
    'Contact details'
  ];

  /* ------------------------------------------------------------------ */
  /* Matching */
  /* ------------------------------------------------------------------ */
  function normalise(s) {
    return (s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function findAnswer(text) {
    var q = normalise(text);
    if (!q) return null;
    var best = null, bestScore = 0;
    for (var i = 0; i < KB.length; i++) {
      var entry = KB[i];
      for (var j = 0; j < entry.keys.length; j++) {
        var key = entry.keys[j];
        if (q.indexOf(key) !== -1) {
          var score = key.length;
          if (score > bestScore) { bestScore = score; best = entry.answer; }
        }
      }
    }
    return best || FALLBACK;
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
    var fab = el('button', 'cr-ai-fab', '<img src="' + AVATAR + '" alt="Creative Roots AI"><span class="cr-ai-fab__dot"></span><span class="cr-ai-fab__label">Ask AI</span>');
    fab.id = 'crAiFab';
    fab.setAttribute('aria-label', 'Chat with Creative Roots AI');
    fab.type = 'button';

    /* Chat panel */
    var panel = el('div', 'cr-ai-panel');
    panel.id = 'crAiPanel';
    panel.setAttribute('aria-hidden', 'true');

    var head = el('div', 'cr-ai-panel__head',
      '<img class="cr-ai-panel__avatar" src="' + AVATAR + '" alt="Creative Roots AI">' +
      '<div class="cr-ai-panel__title"><strong>Creative Roots AI</strong><span><i class="cr-ai-panel__online"></i>Online — replies instantly</span></div>' +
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
        addMsg('bot', 'Hello! I am the Creative Roots AI assistant. Ask me anything about our services, shop prices, how to order, tracking, or contact details.');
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
        var reply = findAnswer(t);
        addMsg('bot', reply);
        if (reply === FALLBACK) {
          var wa = el('div', 'cr-ai-msg cr-ai-msg--bot');
          wa.innerHTML = '<img class="cr-ai-msg__avatar" src="' + AVATAR + '" alt=""><div class="cr-ai-msg__bubble"><a href="' + WHATSAPP + '?text=' + encodeURIComponent('Hello Creative Roots, I have a question: ' + t) + '" target="_blank" rel="noopener noreferrer" style="color:#fff;font-weight:700;">Chat on WhatsApp →</a></div>';
          body.appendChild(wa);
          body.scrollTop = body.scrollHeight;
        }
      }, 650);
    }

    fab.addEventListener('click', function () { toggle(); });
    head.querySelector('.cr-ai-panel__close').addEventListener('click', function () { toggle(false); });
    form.addEventListener('submit', function (e) { e.preventDefault(); send(input.value); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
