import { getJobs, getStudentApplications, getEmployerJobs } from '../lib/supabase.js';
import { screen, heading, icon, esc, jobRow, applicationRow, empty, categories, saved, bindSave } from './workspace.js';

export function renderBrowseJobs(el, params) {
  const savedOnly = location.hash === '#/saved';
  return screen(el, savedOnly ? 'saved' : 'jobs', async main => {
    const jobs = await getJobs();
    main.innerHTML = `
      ${heading(savedOnly ? 'Saved jobs' : 'Find jobs', savedOnly ? 'Your shortlist on this device.' : 'Search by role, company or location.')}
      <div class="search-tools">
        <input type="search" placeholder="Search jobs" aria-label="Search jobs" id="search-jobs">
        <select aria-label="Filter by shift"><option value="">All shifts</option>
          ${[...new Set(jobs.map(j => j.shift_type || 'Flexible'))].map(type => `<option>${esc(type)}</option>`).join('')}
        </select>
      </div>
      <div class="pills">${['All', ...categories].map(cat => `<button aria-pressed="${cat === 'All'}">${cat}</button>`).join('')}</div>
      <p class="result-count" aria-live="polite"></p>
      <div class="tiles"></div>`;
    const search = main.querySelector('input');
    const shift = main.querySelector('select');
    const results = main.querySelector('.tiles');
    const buttons = main.querySelectorAll('.pills button');
    if (params.term) search.value = decodeURIComponent(params.term);
    let category = 'All';
    function refresh() {
      const q = search.value.trim().toLowerCase();
      const ids = savedOnly ? saved() : [];
      const matches = jobs.filter(job => (!savedOnly || ids.includes(job.id)) &&
        (category === 'All' || job.category === category) &&
        (!shift.value || (job.shift_type || 'Flexible') === shift.value) &&
        [job.title, job.location || 'Remote', job.employer?.company_name].some(value => value?.toLowerCase().includes(q)));
      main.querySelector('.result-count').textContent = matches.length + (matches.length === 1 ? ' job' : ' jobs');
      results.innerHTML = matches.map(job => jobRow(job)).join('') ||
        empty(savedOnly && !ids.length ? 'Use the bookmark on a job to save it here.' : 'No matches. Try another shift or search term.');
      bindSave(results, savedOnly ? refresh : null);
    }
    search.oninput = shift.onchange = refresh;
    buttons.forEach(button => button.onclick = () => {
      category = button.textContent;
      buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
      refresh();
    });
    refresh();
  });
}

export function renderMyApplications(el) {
  return screen(el, 'apps', async (main, profile) => {
    const apps = await getStudentApplications(profile.id);
    main.innerHTML = heading('My applications', 'Follow each application from submission to decision.',
      `<a href="#/jobs" class="action">Find jobs ${icon('arrow_forward')}</a>`) +
      `<div class="tiles">${apps.map(applicationRow).join('') || empty('No applications yet.')}</div>`;
  });
}

export function renderEmployerJobs(el) {
  return screen(el, 'jobs', async (main, profile) => {
    const jobs = await getEmployerJobs(profile.id);
    main.innerHTML = heading('My jobs', 'Select a listing to review its applicants.',
      `<a href="#/post-job" class="action">${icon('add')}Post a job</a>`) +
      `<div class="tiles">${jobs.map(j => jobRow(j,true)).join('') || empty('No jobs posted yet.')}</div>`;
  });
}
