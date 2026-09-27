const slides = [...document.querySelectorAll('.slide')];
const ui = {
  progress: document.querySelector('#progress'),
  chapter: document.querySelector('#chapter'),
  prev: document.querySelector('#prev'),
  next: document.querySelector('#next'),
  menu: document.querySelector('#menuPanel'),
  menuNav: document.querySelector('#slideMenu'),
  notes: document.querySelector('#notesPanel'),
  notesTitle: document.querySelector('#notesTitle'),
  notesContent: document.querySelector('#notesContent'),
  slideTiming: document.querySelector('#slideTiming')
};

let current = 0;
let touchStartX = 0;

function pad(value) { return String(value).padStart(2, '0'); }

function updateNotes() {
  const slide = slides[current];
  const note = slide.querySelector('.notes');
  ui.notesTitle.textContent = slide.dataset.title;
  ui.notesContent.innerHTML = note ? note.innerHTML : '<p>Sem notas para esta tela.</p>';
  ui.slideTiming.textContent = slide.dataset.minutes || '—';
}

function show(index, pushHash = true) {
  current = Math.max(0, Math.min(slides.length - 1, index));
  slides.forEach((slide, i) => slide.classList.toggle('active', i === current));
  ui.progress.style.width = `${((current + 1) / slides.length) * 100}%`;
  ui.chapter.textContent = slides[current].dataset.chapter || 'Reprodução humana';
  ui.prev.disabled = current === 0;
  ui.next.disabled = current === slides.length - 1;
  [...ui.menuNav.children].forEach((button, i) => button.classList.toggle('active', i === current));
  document.title = `${slides[current].dataset.title} • Reprodução Humana`;
  updateNotes();
  if (pushHash) history.replaceState(null, '', `#${current + 1}`);
}

function move(step) { show(current + step); }

function toggleNotes(force) {
  const open = typeof force === 'boolean' ? force : !ui.notes.classList.contains('open');
  ui.notes.classList.toggle('open', open);
}

function toggleFullscreen() {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
  else document.exitFullscreen?.();
}

slides.forEach((slide, index) => {
  const button = document.createElement('button');
  button.innerHTML = `<span>${pad(index + 1)}</span><b>${slide.dataset.title}</b><small>${slide.dataset.minutes || ''}</small>`;
  button.addEventListener('click', () => { show(index); ui.menu.close(); });
  ui.menuNav.append(button);
});

document.querySelectorAll('.question-image-placeholder img').forEach((image) => {
  const box = image.parentElement;
  if (image.complete && image.naturalWidth) box.classList.add('has-image');
  image.addEventListener('load', () => box.classList.add('has-image'));
  image.addEventListener('error', () => image.remove());
});

ui.prev.addEventListener('click', () => move(-1));
ui.next.addEventListener('click', () => move(1));
document.querySelector('#menuButton').addEventListener('click', () => ui.menu.showModal());
document.querySelector('[data-close="menuPanel"]').addEventListener('click', () => ui.menu.close());
document.querySelector('#notesButton').addEventListener('click', () => toggleNotes());
document.querySelector('#closeNotes').addEventListener('click', () => toggleNotes(false));
document.querySelector('#fullscreenButton').addEventListener('click', toggleFullscreen);
document.querySelector('#printButton')?.addEventListener('click', () => window.print());

document.addEventListener('keydown', (event) => {
  if (event.target.matches('a, button')) return;
  if (['ArrowRight', 'PageDown', ' '].includes(event.key)) { event.preventDefault(); move(1); }
  if (['ArrowLeft', 'PageUp'].includes(event.key)) { event.preventDefault(); move(-1); }
  if (event.key === 'Home') show(0);
  if (event.key === 'End') show(slides.length - 1);
  if (event.key.toLowerCase() === 'n') toggleNotes();
  if (event.key.toLowerCase() === 'f') toggleFullscreen();
  if (event.key.toLowerCase() === 'm') ui.menu.showModal();
  if (event.key === 'Escape') toggleNotes(false);
});

document.addEventListener('touchstart', (event) => {
  touchStartX = event.changedTouches[0].screenX;
}, { passive: true });

document.addEventListener('touchend', (event) => {
  const delta = event.changedTouches[0].screenX - touchStartX;
  if (Math.abs(delta) > 65) move(delta < 0 ? 1 : -1);
}, { passive: true });

const hashIndex = Number(location.hash.slice(1)) - 1;
show(Number.isFinite(hashIndex) && hashIndex >= 0 ? hashIndex : 0, false);
