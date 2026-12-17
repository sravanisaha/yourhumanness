// Mobile nav toggle
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => links.classList.toggle('open'));
  }

  // Dropdown menu: the arrow opens it for keyboard and touch; hover is handled in CSS
  document.querySelectorAll('.has-sub').forEach(item => {
    const button = item.querySelector('.sub-toggle');
    const setOpen = open => {
      item.classList.toggle('is-open', open);
      button.setAttribute('aria-expanded', open);
    };
    button.addEventListener('click', () => setOpen(!item.classList.contains('is-open')));
    item.addEventListener('keydown', event => {
      if (event.key === 'Escape' && item.classList.contains('is-open')) { setOpen(false); button.focus(); }
    });
    item.addEventListener('focusout', event => { if (!item.contains(event.relatedTarget)) setOpen(false); });
    document.addEventListener('click', event => { if (!item.contains(event.target)) setOpen(false); });
  });

  // Active nav link highlighting
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });

  // Work With Us — show org field when team selected
  const reachingAs = document.getElementById('reaching-as');
  const orgField = document.getElementById('org-field');
  if (reachingAs && orgField) {
    const update = () => {
      orgField.style.display = reachingAs.value === 'A Team or Organisation' ? 'block' : 'none';
    };
    reachingAs.addEventListener('change', update);
    update();
  }
});
