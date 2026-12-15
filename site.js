// "Tell me what you need": two small menus, each with an "Other" option you can type into.
// The finished sentence opens in WhatsApp, ready to send.
const NUMBER = '27823937747';
const form = document.getElementById('ask');

const picks = [...form.querySelectorAll('.pick')].map((root) => {
  const button = root.querySelector('button');
  const label = button.querySelector('span');
  const input = root.querySelector('input');
  const list = root.querySelector('ul');
  const options = [...list.children];
  const name = list.getAttribute('aria-label');

  const close = (refocus) => {
    if (list.hidden) return;
    list.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    if (refocus) button.focus();
  };

  const open = () => {
    picks.forEach((pick) => pick.close());
    list.hidden = false;
    list.classList.remove('up');
    list.style.left = '0px';
    button.setAttribute('aria-expanded', 'true');

    // Keep the menu on screen: open upwards if there's no room below, and never run off the side.
    const bar = document.querySelector('.bar').offsetHeight;
    const pill = root.getBoundingClientRect();
    const below = window.innerHeight - bar - pill.bottom;
    const above = pill.top - document.querySelector('.top').offsetHeight;
    list.style.maxHeight = `${Math.min(500, Math.max(below, above) - 16)}px`;
    list.classList.toggle('up', below < list.offsetHeight + 16 && above > below);
    const spill = pill.left + list.offsetWidth + 14 - document.documentElement.clientWidth;
    if (spill > 0) list.style.left = `${-spill}px`;

    (options.find((o) => o.getAttribute('aria-selected') === 'true') || options[0]).focus({ preventScroll: true });
  };

  const choose = (option) => {
    const other = 'other' in option.dataset;
    options.forEach((o) => o.setAttribute('aria-selected', String(o === option)));
    input.hidden = !other;
    label.hidden = other;
    if (!other) label.textContent = option.textContent;
    button.setAttribute('aria-label', other ? `${name}: choose from the list` : `${name}: ${option.textContent}`);
    close(!other);
    if (other) input.focus();
  };

  button.addEventListener('click', () => (list.hidden ? open() : close(true)));
  button.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      open();
    }
  });
  list.addEventListener('click', (event) => {
    const option = event.target.closest('li');
    if (option) choose(option);
  });
  list.addEventListener('keydown', (event) => {
    const at = options.indexOf(document.activeElement);
    const last = options.length - 1;
    const moves = { ArrowDown: Math.min(at + 1, last), ArrowUp: Math.max(at - 1, 0), Home: 0, End: last };
    if (event.key in moves) {
      event.preventDefault();
      options[moves[event.key]].focus();
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      choose(options[at]);
    } else if (event.key === 'Escape') {
      close(true);
    } else if (event.key === 'Tab') {
      close(true);
    }
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      input.blur();
    }
  });

  return {
    root,
    close,
    input,
    get value() {
      return input.hidden ? label.textContent : input.value.trim();
    },
  };
});

document.addEventListener('pointerdown', (event) => {
  picks.forEach((pick) => {
    if (!pick.root.contains(event.target)) pick.close();
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const empty = picks.find((pick) => !pick.value);
  if (empty) {
    empty.input.focus(); // "Other" was chosen but nothing typed yet
    return;
  }
  const [job, area] = picks.map((pick) => pick.value);
  const message = `Hi Darren, I need help with ${job} and I'm in ${area}.`;
  window.open(`https://wa.me/${NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
});
