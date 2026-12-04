'use strict';
/* ====== DATA YANG PERLU ANDA SESUAIKAN ====== */
const CONFIG = {
  email: '[EMAIL]' // dipakai untuk membuka aplikasi email saat formulir dikirim
};
/* ============================================ */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) lucide.createIcons();
  $('#year').textContent = new Date().getFullYear();

  /* Navbar blur, progress scroll, tombol ke atas (di-throttle rAF) */
  const nav = $('#nav'), bar = $('#progress'), toTop = $('#toTop');
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('scrolled', y > 20);
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    toTop.classList.toggle('show', y > 600);
  };
  let busy = false;
  addEventListener('scroll', () => { if (!busy) { busy = true; requestAnimationFrame(() => { onScroll(); busy = false; }); } }, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  /* Menu mobile */
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = open => {
    menu.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  addEventListener('resize', () => { if (innerWidth > 960) setMenu(false); });

  /* Penanda menu aktif */
  const links = $$('#menu a:not(.btn)');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { const s = $(a.getAttribute('href')); if (s) spy.observe(s); });

  /* Sorotan cahaya mengikuti kursor pada kartu (hanya perangkat dengan kursor) */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('.card,.proj').forEach(c => c.addEventListener('mousemove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) / r.width * 100 + '%');
      c.style.setProperty('--my', (e.clientY - r.top) / r.height * 100 + '%');
    }, { passive: true }));
  }

  /* Modal detail proyek */
  const modal = $('#modal');
  $$('[data-detail]').forEach(b => b.addEventListener('click', () => {
    $('#mTitle').textContent = b.dataset.detail;
    $('#mDescription').textContent = b.dataset.description;
    modal.showModal ? modal.showModal() : modal.setAttribute('open', '');
  }));
  $('#mClose').addEventListener('click', () => modal.close());
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });

  /* Formulir kontak: validasi + mailto (tanpa klaim terkirim) */
  const form = $('#form'), status = $('#status');
  const rules = {
    nama: v => v.trim().length >= 2 || 'Nama minimal 2 karakter.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Masukkan alamat email yang valid.',
    subjek: v => v.trim().length >= 3 || 'Subjek minimal 3 karakter.',
    pesan: v => v.trim().length >= 10 || 'Pesan minimal 10 karakter.'
  };
  const check = f => {
    const r = rules[f.name](f.value), ok = r === true;
    f.classList.toggle('invalid', !ok);
    f.setAttribute('aria-invalid', !ok);
    f.parentElement.querySelector('.err').textContent = ok ? '' : r;
    return ok;
  };
  $$('input,textarea', form).forEach(f => f.addEventListener('blur', () => check(f)));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const valid = $$('input,textarea', form).map(check).every(Boolean);
    if (!valid) { status.textContent = 'Mohon periksa kembali kolom yang ditandai.'; status.style.color = '#b23b38'; return; }
    const d = Object.fromEntries(new FormData(form));
    const body = `${d.pesan}\n\nSalam,\n${d.nama} (${d.email})`;
    location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(d.subjek)}&body=${encodeURIComponent(body)}`;
    status.style.color = '#77716D';
    status.textContent = 'Aplikasi email Anda dibuka. Pesan baru terkirim setelah Anda menekan "Kirim" di aplikasi email tersebut.';
  });
});
