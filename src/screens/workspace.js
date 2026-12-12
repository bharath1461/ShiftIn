import AppState from '../lib/state.js';
import { demoRole } from '../lib/demo.js';
import { formatPay, timeAgo, showToast } from '../lib/ui.js';
import { updateApplicationStatus } from '../lib/supabase.js';

export const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
export const icon = name => `<span aria-hidden="true" class="material-symbols-outlined">${name}</span>`;
export const pay = job => formatPay(job.pay_amount, job.pay_unit);
export const categories = ['Hospitality', 'Retail', 'Technology', 'Logistics', 'General Labor', 'Marketing'];
export const empty = message => `<p class="empty">${esc(message)}</p>`;
export const status = value => `<span class="status" data-status="${esc(value)}">${esc(value?.replaceAll('_',' ') || 'Pending')}</span>`;

export function avatar(name, url) {
  const initials = (name || 'S').trim().split(/\s+/).slice(0,2).map(word => word[0]).join('');
  const photo = url && url.startsWith('https://') ? `<img src="${esc(url)}" alt="">` : esc(initials);
  return `<span class="monogram">${photo}</span>`;
}

export function workspace(el, active) {
  const profile = AppState.get('profile');
  const employer = profile.role === 'employer';
  const home = employer ? '#/dashboard/employer' : '#/dashboard/employee';
  const items = employer ? [
    ['home','home','Home',home], ['jobs','work','My jobs','#/employer-jobs'],
    ['applicants','group','Applicants','#/applicants/all']
  ] : [
    ['home','home','Home',home], ['jobs','work','Find jobs','#/jobs'],
    ['saved','bookmark','Saved','#/saved'], ['apps','assignment_turned_in','Applications','#/my-applications']
  ];
  items.push(['profile','person','Settings','#/profile']);
  const account = `<a class="account" href="#/profile" aria-label="Profile settings">
    ${avatar(profile.full_name,profile.avatar_url)}
    <span><b>${esc(profile.full_name)}</b><small>${employer ? 'Employer' : 'Student'}</small></span>
  </a>`;
  el.innerHTML = `<div class="workspace">
    <aside class="rail">
      <a class="wordmark" href="${home}">ShiftIn</a>
      <nav aria-label="Main">${items.map(([key,symbol,label,url]) =>
        `<a href="${url}" ${active === key ? 'aria-current="page"' : ''}>${icon(symbol)}${label}</a>`).join('')}</nav>
      ${account}
    </aside>
    <main class="desk animate-fade"></main>
  </div>`;
  return el.querySelector('.desk');
}

export async function screen(el, active, render, publicView = false) {
  const profile = AppState.get('profile');
  if (!profile && !publicView) { location.hash = '#/role'; return; }
  if (!profile) el.innerHTML = '<main class="desk"></main>';
  const main = profile ? workspace(el, active) : el.querySelector('main');
  main.innerHTML = '<p role="status">Loading…</p>';
  try { await render(main, profile); }
  catch (error) {
    main.innerHTML = empty(error.message) + '<button class="action">Try again</button>';
    main.querySelector('button').onclick = () => screen(el, active, render, publicView);
  }
}

export function heading(title, subtitle = '', action = '') {
  return `<header class="heading"><div><h1>${esc(title)}</h1>${subtitle ? `<p>${esc(subtitle)}</p>` : ''}</div>${action}</header>`;
}

export function companyMark(job) {
  const i = categories.indexOf(job.category);
  const glyph = ['storefront','business','rocket_launch','work_history','work','star'][i] || 'apartment';
  return `<span class="company-mark tone-${i}">${icon(glyph)}</span>`;
}

let demoSaved = [];
function savedKey() { return 'shiftin_saved_' + AppState.get('profile').id; }
export function saved() {
  if (demoRole) return demoSaved;
  try { return JSON.parse(localStorage.getItem(savedKey())) || []; }
  catch { return []; }
}

export function saveButton(job) {
  return `<button class="save" data-save="${esc(job.id)}" aria-label="Save ${esc(job.title)}" aria-pressed="${saved().includes(job.id)}">${icon('bookmark')}</button>`;
}

export function bindSave(root, onChange) {
  root.querySelectorAll('[data-save]').forEach(button => {
    button.onclick = () => {
      const id = button.dataset.save;
      const ids = new Set(saved());
      if (ids.has(id)) ids.delete(id); else ids.add(id);
      try {
        if (demoRole) demoSaved = [...ids];
        else localStorage.setItem(savedKey(), JSON.stringify([...ids]));
      } catch { showToast('Could not save on this device.', 'error'); return; }
      button.setAttribute('aria-pressed', ids.has(id));
      showToast(ids.has(id) ? 'Saved to your list' : 'Removed from saved jobs', 'success');
      onChange?.();
    };
  });
}

export function jobRow(job, employer = false) {
  const company = job.employer?.company_name || 'Company';
  const count = job.applications?.[0]?.count || 0;
  const link = employer ? '#/applicants/' : '#/job/';
  return `<article class="job-row">
    <a href="${link}${esc(job.id)}">
      ${companyMark(job)}
      <div class="job-name"><h3>${esc(job.title)}</h3>
      <p>${employer ? esc(job.category) : esc(company)} ${job.employer?.verification_status === 'verified' ? icon('verified') : ''}</p></div>
      <div class="job-pay"><b>${esc(pay(job))}</b><small>${timeAgo(job.created_at)}</small></div>
      <div class="job-meta"><span>${icon('location_on')}${esc(job.location || 'Remote')}</span>
        <span>${icon('schedule')}${esc(job.shift_type || 'Flexible')}</span>
        ${employer ? `<span>${icon('group')}${count} applicant${count === 1 ? '' : 's'}</span>` : ''}
      </div>
    </a>
    ${employer ? status(job.status) : saveButton(job)}
  </article>`;
}

export function applicationRow(a) {
  const job = a.job || {};
  return `<article class="application-row">
    <div><h3>${esc(job.title || 'Job')}</h3><p>${esc(job.employer?.company_name)}</p></div>
    ${status(a.status)}
    <small>${esc(pay(job))} · ${esc(job.location || 'Remote')} · ${timeAgo(a.created_at)}</small>
  </article>`;
}

export function applicants(root, list, refresh) {
  root.innerHTML = list.map(a => {
    const s = a.student || {};
    return `<article class="candidate">
      ${avatar(s.full_name, s.avatar_url)}
      <div><h3>${esc(s.full_name)}</h3><p>${esc(a.job?.title)} · ${esc(s.college)}</p></div>
      ${status(a.status)}
      <div class="skills">${(s.skills || []).map(skill => `<span>${esc(skill)}</span>`).join('')}</div>
      ${a.cover_letter ? `<p>${esc(a.cover_letter)}</p>` : ''}
      ${a.status === 'pending' ? `<footer data-id="${esc(a.id)}">
        <button class="action subtle" data-action="rejected">Reject</button>
        <button class="action" data-action="shortlisted">${icon('star')}Shortlist</button>
      </footer>` : ''}
    </article>`;
  }).join('') || empty('No applicants here yet.');
  root.querySelectorAll('[data-action]').forEach(btn => {
    btn.onclick = async () => {
      const footer = btn.parentElement;
      const buttons = footer.querySelectorAll('button');
      buttons.forEach(b => b.disabled = true);
      try {
        await updateApplicationStatus(footer.dataset.id, btn.dataset.action);
        if (root.isConnected) refresh();
      } catch { showToast('Could not update this application.', 'error'); }
      finally { buttons.forEach(b => b.disabled = false); }
    };
  });
}
