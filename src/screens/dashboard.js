import { getJobs, getStudentApplications, getEmployerApplications, getEmployerJobs } from '../lib/supabase.js';
import { screen, icon, esc, jobRow, bindSave, applicants, empty, status } from './workspace.js';

function hero(profile, action) {
  const employer = profile.role === 'employer';
  const name = (profile.full_name || '').trim().split(' ')[0];
  return `<section class="hero">
    <div><p>${employer ? esc(profile.company_name || 'Hiring') : 'Welcome back' + (name ? ', ' + esc(name) : '')}</p>
    <h1>${employer ? 'Your hiring desk' : 'Find your next shift'}</h1>
    ${action}</div>
    <img src="icons/clock.svg" alt="">
  </section>
  ${!['verified','under_review'].includes(profile.verification_status) ?
    `<a href="#/verify" class="notice">${icon('verified_user')}Verify your identity ${icon('arrow_forward')}</a>` : ''}`;
}

function section(title, link, label = 'View all') {
  return `<div class="section-head"><h2>${title}</h2><a href="${link}">${label} ${icon('arrow_forward')}</a></div>`;
}

export function renderEmployeeDashboard(el) {
  return screen(el, 'home', async (main, profile) => {
    const [jobs, apps] = await Promise.all([getJobs({ limit: 5 }), getStudentApplications(profile.id)]);
    const shortlisted = apps.filter(a => a.status === 'shortlisted').length;
    main.innerHTML = `
      ${hero(profile, `<form class="quick-find"><input aria-label="Search jobs" placeholder="Job title, company or location"><button aria-label="Find jobs">${icon('arrow_forward')}</button></form>`)}
      <div class="columns">
        <section>${section('Latest jobs', '#/jobs', 'Browse all')}
          <div class="stack">${jobs.map(j => jobRow(j)).join('') || empty('No listings yet.')}</div>
        </section>
        <aside>${section('My applications', '#/my-applications')}
          <div class="panel">
            <div class="counts"><div><b>${apps.length}</b>Applied</div><div><b>${shortlisted}</b>Shortlisted</div></div>
            ${apps.slice(0,3).map(a => `<a class="update" href="#/my-applications"><b>${esc(a.job?.title)}</b><p>${esc(a.job?.employer?.company_name)}</p>${status(a.status)}</a>`).join('') ||
            '<p>Track your applications here after applying for a job.</p>'}
          </div>
          <a class="saved-link" href="#/saved">${icon('bookmark')} Saved jobs ${icon('chevron_right')}</a>
        </aside>
      </div>`;
    main.querySelector('form').onsubmit = event => {
      event.preventDefault();
      const term = main.querySelector('input').value.trim();
      location.hash = term ? '#/search/' + encodeURIComponent(term) : '#/jobs';
    };
    bindSave(main);
  });
}

export function renderEmployerDashboard(el) {
  return screen(el, 'home', async (main, profile) => {
    const [jobs, apps] = await Promise.all([getEmployerJobs(profile.id), getEmployerApplications(profile.id)]);
    const active = jobs.filter(j => j.status === 'active');
    main.innerHTML = `
      ${hero(profile, `<a class="action" href="#/post-job">${icon('add')}Post a job</a>`)}
      <div class="overview">
        ${[['Active jobs',active.length,'employer-jobs'],['Applicants',apps.length,'applicants/all'],
          ['To review',apps.filter(a => a.status === 'pending').length,'applicants/all/pending']].map(([label,count,path]) =>
          `<a class="panel" href="#/${path}"><span>${label}</span><b>${count}</b>${icon('arrow_forward')}</a>`).join('')}
      </div>
      <div class="columns">
        <section>${section('Recent applicants', '#/applicants/all')}<div class="stack"></div></section>
        <aside>${section('Active jobs', '#/employer-jobs')}
          <div class="panel">${active.map(j => `<a class="update" href="#/applicants/${esc(j.id)}"><b>${esc(j.title)}</b><p>${j.applications?.[0]?.count || 0} applicant${j.applications?.[0]?.count === 1 ? '' : 's'}</p></a>`).join('') || 'Post your first job to start hiring.'}</div>
        </aside>
      </div>`;
    applicants(main.querySelector('.stack'), apps.slice(0,5), () => renderEmployerDashboard(el));
  });
}
