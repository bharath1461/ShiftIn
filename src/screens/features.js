import { getJobById, createJob, createApplication, getEmployerApplications, uploadFile, getStudentApplications } from '../lib/supabase.js';
import { signOut } from '../lib/auth.js';
import { showToast, timeAgo } from '../lib/ui.js';
import { demoRole, demoUrl, exitDemoUrl } from '../lib/demo.js';
import { screen, icon, esc, pay, heading, companyMark, empty, saveButton, bindSave, applicants, avatar, status, categories } from './workspace.js';

const back = (url, label) => `<a class="back" href="${url}">${icon('arrow_back')}${label}</a>`;
const field = (label, input) => `<label class="field">${label}${input}</label>`;

export function renderJobDetails(el, { id }) {
  return screen(el, 'jobs', async (main, profile) => {
    const job = await getJobById(id);
    if (!job) { main.innerHTML = empty('Job not found.'); return; }
    const student = profile?.role === 'student';
    const applied = student && (await getStudentApplications(profile.id)).some(a => a.job_id === job.id);
    main.innerHTML = `
      ${profile ? back(student ? '#/jobs' : '#/employer-jobs','All jobs') : back('#/','ShiftIn')}
      <div class="columns detail">
        <article class="panel">
          ${companyMark(job)}
          ${heading(job.title,job.employer?.company_name)}
          <div class="skills"><span>${esc(job.category)}</span><span>${esc(job.shift_type || 'Flexible')}</span>${status(job.status)}</div>
          <h2>About this role</h2><p>${esc(job.description)}</p>
          ${job.requirements ? `<h2>Requirements</h2><p>${esc(job.requirements)}</p>` : ''}
        </article>
        <aside class="panel">
          <h2>${esc(pay(job))}</h2>
          <p>${icon('location_on')}${esc(job.location || 'Remote')}</p>
          <p>${icon('group')}${job.openings || 1} opening${(job.openings || 1) === 1 ? '' : 's'}</p>
          <p>${icon('schedule')}Posted ${timeAgo(job.created_at)}</p>
          ${student ? `<footer>${applied ? '<a class="action" href="#/my-applications">View application</a>' :
            `<a id="btn-apply-now" class="action" href="#/apply/${esc(job.id)}">Apply now ${icon('arrow_forward')}</a>`}
            ${saveButton(job)}</footer>` : ''}
        </aside>
      </div>`;
    if (student) bindSave(main);
  }, true);
}

export function renderApplicationFlow(el, { id }) {
  return screen(el, 'jobs', async (main, profile) => {
    const job = await getJobById(id);
    if (!job) { main.innerHTML = empty('Job not found.'); return; }
    main.innerHTML = `<div class="narrow">
      ${back('#/job/' + esc(job.id),'Job details')}
      ${heading('Apply for ' + job.title, job.employer?.company_name)}
      <form class="panel stack" id="apply-form">
        <div class="identity">${avatar(profile.full_name,profile.avatar_url)}<div><h3>${esc(profile.full_name)}</h3><p>${esc(profile.email)}</p></div></div>
        ${demoRole ? '<p>Demo applications stay in this tab. File uploads are disabled.</p>' :
          field('Résumé (optional)', '<input type="file" name="resume" accept=".pdf,.docx"><small>PDF or DOCX up to 5 MB</small>')}
        ${field('When can you start?', '<select name="availability"><option>I can start immediately</option><option>I have a 2-week notice period</option></select>')}
        ${field('Why are you a good fit?', '<textarea id="cover-letter" name="letter" placeholder="Share a relevant project or past experience."></textarea>')}
        <button id="btn-submit-app" class="action">${demoRole ? 'Submit demo application' : 'Submit application'} ${icon('send')}</button>
      </form></div>`;
    submit(main, async fields => {
      const file = fields.get('resume');
      if (file?.size > 5 * 1024 * 1024) throw new Error('Choose a file smaller than 5 MB.');
      const resume_url = file?.size ? await uploadFile('resumes', profile.id + '/' + Date.now() + '_' + file.name, file) : null;
      await createApplication({ job_id: job.id, student_id: profile.id, resume_url,
        cover_letter: fields.get('letter'), availability_note: fields.get('availability') });
      showToast(demoRole ? 'Demo application added' : 'Application submitted', 'success');
      location.hash = '#/my-applications';
    });
  });
}

function submit(main, action) {
  main.querySelector('form').onsubmit = async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('button');
    if (button.disabled) return;
    button.disabled = true;
    try { await action(new FormData(form)); }
    catch (error) { showToast(error.message, 'error'); }
    finally { button.disabled = false; }
  };
}

export function renderPostJob(el) {
  return screen(el, 'jobs', (main, profile) => {
    if (profile.role !== 'employer') { location.hash = '#/role'; return; }
    main.innerHTML = `${back('#/employer-jobs','My jobs')}
      ${heading('Post a job', profile.company_name)}
      <form id="post-form" class="columns">
        <section class="stack panel">
          <h2>Role details</h2>
          ${field('Job title','<input id="job-title" name="title" required placeholder="e.g. Weekend barista">')}
          ${field('Category', `<select name="category">${categories.map(c => `<option>${c}</option>`).join('')}</select>`)}
          ${field('Location','<input name="location" placeholder="Neighbourhood or Remote">')}
          ${field('Description','<textarea id="job-desc" name="description" required placeholder="What will a typical shift look like?"></textarea>')}
          ${field('Requirements','<textarea name="requirements" placeholder="Skills or experience needed"></textarea>')}
        </section>
        <aside class="stack panel">
          <h2>Pay and schedule</h2>
          ${field('Pay (₹)','<input id="pay-amount" name="pay_amount" required type="number" min="0.01" step="0.01">')}
          ${field('Pay period','<select name="pay_unit"><option value="hr">Per hour</option><option value="shift">Per shift</option><option value="month">Per month</option></select>')}
          ${field('Openings','<input name="openings" type="number" min="1" value="1" required>')}
          ${field('Shift type','<select name="shift_type"><option>Part-time</option><option>Full-time</option><option>Morning Shift</option><option>Evening Shift</option><option>Flexible</option></select>')}
          ${field('Start','<input type="datetime-local" name="shift_start">')}
          ${field('End','<input type="datetime-local" name="shift_end">')}
          <button class="action" id="btn-publish">${demoRole ? 'Add demo job' : 'Publish job'} ${icon('arrow_forward')}</button>
        </aside>
      </form>`;
    submit(main, async fields => {
      const data = Object.fromEntries(fields);
      if (data.shift_start && data.shift_end && data.shift_end <= data.shift_start) throw new Error('End time must be after the start.');
      await createJob({ ...data, employer_id: profile.id, pay_amount: Number(data.pay_amount),
        openings: Number(data.openings), shift_start: data.shift_start || null, shift_end: data.shift_end || null,
        is_verified: profile.verification_status === 'verified' });
      showToast(demoRole ? 'Demo job added' : 'Job published', 'success');
      location.hash = '#/employer-jobs';
    });
  });
}

export function renderApplicantManagement(el, params) {
  return screen(el, 'applicants', async (main, profile) => {
    const all = await getEmployerApplications(profile.id);
    const apps = params.id === 'all' ? all : all.filter(a => a.job_id === params.id);
    const tabs = ['all','pending','shortlisted','hired','rejected'];
    let selected = params.status || 'all';
    const filtered = tab => tab === 'all' ? apps : apps.filter(a => a.status === tab);
    main.innerHTML = heading('Applicants', params.id === 'all' ? 'Across all job posts' : apps[0]?.job?.title || 'Selected job',
      params.id !== 'all' ? '<a class="action" href="#/applicants/all">All jobs</a>' : '') +
      '<div class="pills"></div><div class="tiles"></div>';
    function render() {
      const controls = main.querySelector('.pills');
      controls.innerHTML = tabs.map(t => `<button data-tab="${t}" aria-pressed="${selected === t}">${t} (${filtered(t).length})</button>`).join('');
      controls.querySelectorAll('button').forEach(b => b.onclick = () => { selected = b.dataset.tab; render(); });
      applicants(main.querySelector('.tiles'), filtered(selected), () => renderApplicantManagement(el, { ...params, status: selected }));
    }
    render();
  });
}

export function renderProfile(el) {
  return screen(el, 'profile', (main, profile) => {
    const student = profile.role === 'student';
    const details = student ? [['College',profile.college],['Course',profile.course],['Semester',profile.semester],
      ['Skills',profile.skills?.join(', ')]] : [['Company',profile.company_name],['Industry',profile.business_type],['Location',profile.company_location]];
    const other = student ? 'employer' : 'student';
    main.innerHTML = `
      ${heading('Settings')}
      <div class="columns settings">
        <section class="panel">
          <div class="identity">${avatar(profile.full_name,profile.avatar_url)}
            <div><h2>${esc(profile.full_name)}</h2><p>${esc(profile.email)}</p></div></div>
          <dl>${details.map(([label,value]) => `<div><dt>${label}</dt><dd>${esc(value || 'Not set')}</dd></div>`).join('')}
            <div><dt>Verification</dt><dd>${status(profile.verification_status)}</dd></div>
          </dl>
          ${!demoRole ? '<button id="btn-signout" class="action subtle">Sign out</button>' : ''}
        </section>
        <aside class="panel demo-settings">
          <img src="icons/pass.svg" alt="">
          <h2>Demo mode</h2>
          <p>Explore sample jobs and applications. Changes reset when you reload, switch roles or exit.</p>
          <a class="action" id="btn-demo" href="${demoUrl(demoRole ? other : profile.role, !demoRole)}">
            ${demoRole ? 'Try ' + other + ' demo' : 'Try demo'} ${icon('arrow_forward')}</a>
          ${demoRole ? `<a class="action subtle" href="${exitDemoUrl}">Exit demo</a>` : ''}
        </aside>
      </div>`;
    if (!demoRole) main.querySelector('#btn-signout').onclick = async () => {
      await signOut();
      location.hash = '#/';
    };
  });
}
