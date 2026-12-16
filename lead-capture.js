/* Corner sign-up card: free Saturday Circle invite.
   Individuals go to Kit. Teams and organizations go to the Work With Us form on Formspree.
   To add it to a page, include this file before </body>. */
(function () {
  var KIT_URL = 'https://app.kit.com/forms/9457943/subscriptions';
  var TAG_CIRCLE = '23530652';
  var TAG_NEWSLETTER = '23530654';
  var TEAM_URL = 'https://formspree.io/f/xqejaegk';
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

  function track(type) {
    (window.dataLayer = window.dataLayer || []).push({ event: 'invite_signup', invite_type: type });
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
      '<fieldset><legend>This is for</legend>' +
        '<label><input type="radio" name="who" value="me" checked> Me</label>' +
        '<label><input type="radio" name="who" value="team"> My team or organization</label>' +
      '</fieldset>' +
      '<label class="invite-label" for="invite-email">Email</label>' +
      '<input type="email" id="invite-email" name="email" autocomplete="email" required>' +
      '<div class="invite-team" hidden>' +
        '<label class="invite-label" for="invite-org">Organization</label>' +
        '<input type="text" id="invite-org" name="organisation" autocomplete="organization">' +
      '</div>' +
      '<label class="invite-check"><input type="checkbox" name="newsletter"> <span>Also send me the Your Humanness newsletter</span></label>' +
      '<button class="btn" type="submit">Get my free invite</button>' +
      '<p class="invite-error" role="alert" hidden></p>' +
      '<p class="invite-small"></p>' +
    '</form>' +
    '<div class="invite-done" tabindex="-1" hidden></div>';

  var form = card.querySelector('form');
  var opener = card.querySelector('.invite-open');
  var submit = form.querySelector('button[type="submit"]');
  var error = card.querySelector('.invite-error');
  var small = card.querySelector('.invite-small');
  var done = card.querySelector('.invite-done');
  var teamField = card.querySelector('.invite-team');
  var newsletter = card.querySelector('.invite-check');
  var shown = false;

  function isTeam() { return form.elements.who.value === 'team'; }
  function label() { return isTeam() ? 'Get in touch with me' : 'Get my free invite'; }

  function update() {
    teamField.hidden = !isTeam();
    newsletter.hidden = isTeam();
    submit.textContent = label();
    small.innerHTML = isTeam()
      ? 'We\'ll email you about sessions for your team.'
      : 'You\'ll get Mindfulness Circle updates from Your Humanness. Unsubscribe anytime. <a href="contact.html">Contact us</a>.';
  }
  form.addEventListener('change', update);
  update();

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

  function finish(team) {
    remember(365);
    track(team ? 'team' : 'individual');
    form.hidden = true;
    card.querySelector('.invite-intro').hidden = true;
    card.querySelector('.invite-title').textContent = team ? 'Thank you' : 'You\'re invited';
    done.innerHTML = team
      ? '<p>We\'ll be in touch soon. In the meantime, your team is welcome at our free Saturday Circle.</p>'
      : '<p>One last step: choose any Saturday to get your Google Meet link. The same link works every week.</p>';
    done.innerHTML += '<a class="btn" href="' + REGISTER_URL + '" target="_blank" rel="noopener noreferrer">' + (team ? 'See the dates' : 'Choose my Saturday') + '</a>';
    done.hidden = false;
    done.focus();
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (submit.disabled) return;
    var team = isTeam();
    var data = new FormData();
    var url = team ? TEAM_URL : KIT_URL;
    if (team) {
      data.append('_subject', 'Team enquiry from the website invite card');
      data.append('email', form.elements.email.value);
      data.append('reaching_as', 'A Team or Organisation');
      data.append('organisation', form.elements.organisation.value);
      data.append('message', 'Asked about sessions for their team through the invite card.');
    } else {
      data.append('email_address', form.elements.email.value);
      data.append('tags[]', TAG_CIRCLE);
      if (form.elements.newsletter.checked) data.append('tags[]', TAG_NEWSLETTER);
    }
    error.hidden = true;
    submit.disabled = true;
    submit.textContent = 'Sending…';

    fetch(url, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (response) {
        return response.json().then(function (result) {
          if (!team && result.status === 'quarantined' && result.url) {
            location.href = result.url; // Kit wants to check this is a real person
            return;
          }
          if (!response.ok || (!team && result.status !== 'success')) throw new Error('Not accepted');
          finish(team);
        });
      })
      .catch(function () {
        submit.disabled = false;
        submit.textContent = label();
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
