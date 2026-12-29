/* Corner sign-up card: free Saturday Circle invite.
   Sign-ups go to Kit with the Mindfulness Circle tag.
   To add it to a page, include this file before </body>. */
(function () {
  var KIT_URL = 'https://app.kit.com/forms/9457943/subscriptions';
  var TAG_CIRCLE = '23530652';
  var TAG_NEWSLETTER = '23530654';
  var REGISTER_URL = 'https://luma.com/sravani-all-events';
  var SHOW_AFTER_SECONDS = 20;
  var SHOW_AFTER_SCROLL = 0.4;  // 40% of the way down the page
  var HIDE_DAYS = 30;           // how long it stays away after someone closes it
  var KEY = 'yhInvite';

  if (!window.fetch || !window.FormData) return;

  // Add ?show-invite to the address to preview the card at any time
  var preview = /[?&]show-invite/.test(location.search);

  function remember(days) {
    try { localStorage.setItem(KEY, String(Date.now() + days * 86400000)); } catch (e) {}
  }
  function isHidden() {
    try { return Number(localStorage.getItem(KEY)) > Date.now(); } catch (e) { return false; }
  }
  if (isHidden() && !preview) return;

  function track() {
    (window.dataLayer = window.dataLayer || []).push({ event: 'invite_signup' });
  }

  var card = document.createElement('aside');
  card.className = 'invite';
  card.setAttribute('aria-labelledby', 'invite-title');
  card.innerHTML =
    '<button class="invite-close" type="button" aria-label="Close">×</button>' +
    '<h2 class="invite-title" id="invite-title">Take a pause with us this Saturday</h2>' +
    '<p class="invite-intro">A free, guided mindfulness session online, every Saturday, 10:00–10:45 am ET. Beginners welcome.</p>' +
    '<button class="btn invite-open" type="button" aria-expanded="false" aria-controls="invite-form">Get my free invite</button>' +
    '<form class="invite-form" id="invite-form">' +
      '<label class="invite-label" for="invite-email">Email</label>' +
      '<input type="email" id="invite-email" name="email" autocomplete="email" required>' +
      '<label class="invite-check"><input type="checkbox" name="newsletter"> <span>Also send me the Your Humanness newsletter</span></label>' +
      '<button class="btn" type="submit">Get my free invite</button>' +
      '<p class="invite-error" role="alert" hidden></p>' +
      '<p class="invite-small">You\'ll get Mindfulness Circle updates from Your Humanness. Unsubscribe anytime. <a href="contact.html">Contact us</a>.</p>' +
    '</form>' +
    '<div class="invite-done" tabindex="-1" hidden></div>';

  var form = card.querySelector('form');
  var opener = card.querySelector('.invite-open');
  var submit = form.querySelector('button[type="submit"]');
  var error = card.querySelector('.invite-error');
  var done = card.querySelector('.invite-done');
  var label = submit.textContent;
  var shown = false;

  function close() {
    card.classList.remove('is-visible');
    setTimeout(function () { card.remove(); }, 300);
    document.removeEventListener('keydown', onKey);
  }
  function dismiss() { if (done.hidden) remember(HIDE_DAYS); close(); }
  function onKey(event) { if (event.key === 'Escape') dismiss(); }
  card.querySelector('.invite-close').addEventListener('click', dismiss);

  // Phones show a short version first; this opens the form
  opener.addEventListener('click', function () {
    card.classList.add('is-open');
    opener.setAttribute('aria-expanded', 'true');
    form.elements.email.focus();
  });

  function finish() {
    remember(365);
    track();
    form.hidden = true;
    card.querySelector('.invite-intro').hidden = true;
    card.querySelector('.invite-title').textContent = 'You\'re invited';
    done.innerHTML = '<p>One last step: choose any Saturday to get your Google Meet link. The same link works every week.</p>' +
      '<a class="btn" href="' + REGISTER_URL + '" target="_blank" rel="noopener noreferrer">Choose my Saturday</a>';
    done.hidden = false;
    done.focus();
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (submit.disabled) return;
    var data = new FormData();
    data.append('email_address', form.elements.email.value);
    data.append('tags[]', TAG_CIRCLE);
    if (form.elements.newsletter.checked) data.append('tags[]', TAG_NEWSLETTER);
    error.hidden = true;
    submit.disabled = true;
    submit.textContent = 'Sending…';

    fetch(KIT_URL, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (response) {
        return response.json().then(function (result) {
          if (result.status === 'quarantined' && result.url) {
            location.href = result.url; // Kit wants to check this is a real person
            return;
          }
          if (!response.ok || result.status !== 'success') throw new Error('Not accepted');
          finish();
        });
      })
      .catch(function () {
        submit.disabled = false;
        submit.textContent = label;
        error.textContent = 'Sorry, that didn\'t go through. Please check your email address and try again.';
        error.hidden = false;
      });
  });

  function show() {
    if (shown) return;
    // Wait if someone is already typing in another form
    var active = document.activeElement;
    if (active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)) { setTimeout(show, 5000); return; }
    shown = true;
    window.removeEventListener('scroll', onScroll);
    document.body.appendChild(card);
    document.addEventListener('keydown', onKey);
    requestAnimationFrame(function () { requestAnimationFrame(function () { card.classList.add('is-visible'); }); });
  }
  function onScroll() {
    var page = document.documentElement.scrollHeight - window.innerHeight;
    if (page > 0 && window.scrollY / page >= SHOW_AFTER_SCROLL) show();
  }

  if (preview) { show(); return; }
  setTimeout(show, SHOW_AFTER_SECONDS * 1000);
  window.addEventListener('scroll', onScroll, { passive: true });
})();
