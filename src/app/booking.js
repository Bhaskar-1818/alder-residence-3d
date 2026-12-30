const CLOSE = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 3l10 10M13 3L3 13"/></svg>';

export function openBooking(ui, roomName = 'Residence No. 3 — private viewing') {
  const host = document.createElement('div');
  host.id = 'book';
  host.innerHTML = `
    <div class="panel" role="dialog" aria-modal="true" aria-label="Book a viewing">
      <button class="close-b" aria-label="Close">${CLOSE}</button>
      <div class="book-body">
        <h3>Book a private viewing</h3>
        <p class="lead">The Alder — Residence No. 3. Weekday evenings and Saturday mornings are shown in person, by appointment.</p>
        <form id="book-form">
          <label>Full name<input name="name" required placeholder="Your name"/></label>
          <label>Email<input name="email" type="email" required placeholder="you@email.com"/></label>
          <label>Preferred day
            <select name="day">
              <option>Thu 7 Jan</option><option>Fri 8 Jan</option><option>Sat 10 Jan</option><option>Sun 11 Jan</option>
            </select>
          </label>
          <label>Time
            <select name="time"><option>17:30 — golden hour</option><option>18:30 — sunset</option><option>10:00 — morning light</option><option>14:00 — afternoon</option></select>
          </label>
          <label class="full">Anything we should prepare?<textarea name="note" rows="2" placeholder="Optional — e.g. parking, accessibility, financing"></textarea></label>
          <div class="full actions"><small>No obligation · reply within one business day</small><button type="submit" class="cta">Request viewing</button></div>
        </form>
      </div>
    </div>`;
  document.body.appendChild(host);
  const prevFocus = document.activeElement;
  const close = () => { host.remove(); window.removeEventListener('keydown', onKey); if (prevFocus && prevFocus.focus) prevFocus.focus(); };
  const nameInput = host.querySelector('input[name="name"]');
  if (nameInput) nameInput.focus();
  host.querySelector('.close-b').addEventListener('click', close);
  host.addEventListener('click', (e) => { if (e.target === host) close(); });
  const onKey = (e) => { if (e.key === 'Escape') { close(); window.removeEventListener('keydown', onKey); } };
  window.addEventListener('keydown', onKey);
  host.querySelector('#book-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const first = String(f.get('name') || '').trim().split(' ')[0] || 'there';
    const ref = 'ALD-' + Math.floor(1000 + Math.random() * 9000);
    host.querySelector('.book-body').innerHTML = `
      <div class="done">
        <div class="ok">✓</div>
        <h4>Thank you, ${first.replace(/[<>&]/g, '')}.</h4>
        <p>Your viewing request for <b>${String(f.get('day'))}, ${String(f.get('time'))}</b> is noted under reference <b>${ref}</b>. We'll confirm by email within one business day.</p>
        <button class="cta" id="book-ok">Back to the residence</button>
      </div>`;
    host.querySelector('#book-ok').addEventListener('click', close);
    if (ui && ui.toast) ui.toast(`Viewing request ${ref} noted`);
  });
}
