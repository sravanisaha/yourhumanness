/* Sends a Formspree form in the background, then opens our own thank-you page.
   Use it by adding data-thanks="thank-you.html" to the <form> tag and
   <p class="form-error" role="alert" hidden></p> inside the form. */
(function () {
  if (!window.fetch || !window.FormData) return; // older browsers submit the normal way

  document.querySelectorAll('form[data-thanks]').forEach(function (form) {
    var button = form.querySelector('button[type="submit"]');
    var error = form.querySelector('.form-error');
    var label = button.textContent;

    function reset() {
      button.disabled = false;
      button.textContent = label;
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (button.disabled) return;
      error.hidden = true;
      button.disabled = true;
      button.textContent = 'Sending…';

      var data = new FormData(form);
      data.delete('_next'); // the redirect below replaces Formspree's

      fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (response) {
          if (response.ok) {
            window.location.href = form.getAttribute('data-thanks');
          } else if (response.status === 403) {
            form.submit(); // Formspree wants a captcha: let its own page handle it
          } else {
            throw new Error('Formspree returned ' + response.status);
          }
        })
        .catch(function () {
          reset();
          error.textContent = "Sorry, your message didn't go through. Your answers are still here, so please check your connection and try again.";
          error.hidden = false;
        });
    });

    // Re-enable the button if someone comes back with the browser's Back button
    window.addEventListener('pageshow', reset);
  });

  // Links like <a href="#request" data-session="Workshop"> choose that option in the form
  document.querySelectorAll('a[data-session]').forEach(function (link) {
    link.addEventListener('click', function () {
      var select = document.getElementById('rq-type');
      if (select) select.value = link.getAttribute('data-session');
    });
  });
})();
