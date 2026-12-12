import { getJobs, getEmployerStats, getEmployerApplications, updateApplicationStatus } from '../lib/supabase.js';
import { showToast, showLoader, timeAgo, formatPay } from '../lib/ui.js';
import AppState from '../lib/state.js';

export function bottomNav(active, role) {
  const empItems=[{id:'home',icon:'home',label:'Home',hash:'#/dashboard/employee'},{id:'jobs',icon:'work',label:'Jobs',hash:'#/jobs'},{id:'apps',icon:'assignment_turned_in',label:'Applications',hash:'#/my-applications'},{id:'profile',icon:'person',label:'Profile',hash:'#/profile'}];
  const emplItems=[{id:'home',icon:'home',label:'Home',hash:'#/dashboard/employer'},{id:'applicants',icon:'assignment_turned_in',label:'Applicants',hash:'#/applicants/all'},{id:'jobs',icon:'work',label:'My Jobs',hash:'#/employer-jobs'},{id:'profile',icon:'person',label:'Profile',hash:'#/profile'}];
  const items = role === 'employer' ? emplItems : empItems;
  return `<nav class="bottom-nav">${items.map(i => `<a href="${i.hash}" class="nav-item ${i.id===active?'active':''}"><span class="material-symbols-outlined">${i.icon}</span><span>${i.label}</span></a>`).join('')}</nav>`;
}

export function filterJobs(jobs, term, category = 'All') {
  const search = term.trim().toLowerCase();
  return jobs.filter(job => (category === 'All' || job.category === category) &&
    [job.title, job.location, job.employer?.company_name].some(value => (value || '').toLowerCase().includes(search)));
}

export function jobCardHTML(job) {
  const company = job.employer?.company_name || 'Company';
  const verified = job.employer?.verification_status === 'verified';
  return `<a href="#/job/${job.id}" class="card" style="padding:20px;text-decoration:none;color:inherit;display:block"><div class="flex gap-md items-center"><div style="width:56px;height:56px;border-radius:16px;background:var(--surface-container-low);display:flex;align-items:center;justify-content:center;flex-shrink:0"><span class="material-symbols-outlined" style="font-size:28px;color:var(--primary-container)">apartment</span></div><div style="flex:1"><h4 class="text-h3" style="font-size:18px;margin-bottom:4px">${job.title}</h4><div class="flex items-center gap-sm"><span class="text-label-md text-outline">${company}</span>${verified?'<span class="chip chip-verified" style="font-size:10px;padding:2px 6px">VERIFIED</span>':''}</div></div><span class="material-symbols-outlined text-outline">chevron_right</span></div><div class="highlight-grid" style="margin-top:16px;padding-top:16px;border-top:1px solid rgba(224,229,218,0.5)"><div class="flex items-center gap-sm"><span class="material-symbols-outlined text-primary-container" style="font-size:20px">payments</span><div><p style="font-size:10px;font-weight:700;color:var(--outline);text-transform:uppercase">Pay</p><p class="text-label-md">${formatPay(job.pay_amount,job.pay_unit)}</p></div></div><div class="flex items-center gap-sm"><span class="material-symbols-outlined text-primary-container" style="font-size:20px">schedule</span><div><p style="font-size:10px;font-weight:700;color:var(--outline);text-transform:uppercase">Shift</p><p class="text-label-md">${job.shift_type||'Flexible'}</p></div></div><div class="flex items-center gap-sm"><span class="material-symbols-outlined text-primary-container" style="font-size:20px">location_on</span><div><p style="font-size:10px;font-weight:700;color:var(--outline);text-transform:uppercase">Location</p><p class="text-label-md">${job.location||'Remote'}</p></div></div><div class="flex items-center gap-sm"><span class="material-symbols-outlined text-primary-container" style="font-size:20px">work_history</span><div><p style="font-size:10px;font-weight:700;color:var(--outline);text-transform:uppercase">Posted</p><p class="text-label-md">${timeAgo(job.created_at)}</p></div></div></div></a>`;
}

function dashboardHeader(profile) {
  const avatar = profile.avatar_url || 'icons/pass.svg';
  return `<header class="top-bar">
    <span class="top-bar-brand wordmark">ShiftIn</span>
    <a href="#/profile" aria-label="My profile"><img class="top-bar-avatar" src="${avatar}" alt=""></a>
  </header>`;
}

function verificationLink(profile) {
  const verified = profile.verification_status === 'verified';
  const review = profile.verification_status === 'under_review';
  const label = verified ? 'Verified account' : review ? 'Verification in review' : 'Verify your identity';
  return `<a class="verification-link" href="${verified || review ? '#/profile' : '#/verify'}">
    <span class="material-symbols-outlined">${verified ? 'verified' : 'verified_user'}</span>${label}
  </a>`;
}

export async function renderEmployeeDashboard(el) {
  const profile = AppState.get('profile');
  if (!profile) { location.hash = '#/login/employee'; return; }
  showLoader(el, 'Loading dashboard...');
  try {
    const jobs = await getJobs({ limit: 5 });
    el.innerHTML = `
    ${dashboardHeader(profile)}
    <main class="page-content student-home animate-fade">
      <section class="banner-primary mb-lg">
        <div>
          <h1 class="text-h2 mb-sm">Find your next shift</h1>
          ${verificationLink(profile)}
        </div>
        <img src="icons/pass.svg" alt="">
      </section>
      <div class="flex justify-between items-center mb-md">
        <h2 class="text-h2">Latest jobs</h2>
        <a href="#/jobs" class="text-label-md text-primary-container">Browse all →</a>
      </div>
      <div class="flex flex-col gap-md" id="jobs-list">
        ${jobs.map(jobCardHTML).join('') || '<p class="text-outline">No jobs yet. Check back soon!</p>'}
      </div>
    </main>${bottomNav('home','employee')}`;
  } catch (e) { el.innerHTML = `<div class="page-content"><p class="text-error">Error: ${e.message}</p><button class="btn-primary mt-md" onclick="location.reload()">Retry</button></div>`; }
}

export async function renderEmployerDashboard(el) {
  const profile = AppState.get('profile');
  if (!profile) { location.hash = '#/login/employer'; return; }
  showLoader(el, 'Loading dashboard...');
  try {
    const [stats, apps] = await Promise.all([getEmployerStats(profile.id), getEmployerApplications(profile.id)]);
    const recentApps = apps.slice(0, 5);
    el.innerHTML = `
    ${dashboardHeader(profile)}
    <main class="page-content-wide animate-fade">
      <section class="banner-primary mb-lg">
        <div>
          <h1 class="text-h2 mb-sm">Hiring dashboard</h1>
          ${verificationLink(profile)}
        </div>
        <img src="icons/pass.svg" alt="">
      </section>
      <section class="metrics mb-lg">
        <a href="#/employer-jobs" class="metric-card">
          <p class="text-label-md text-on-surface-variant mb-sm">Active jobs</p>
          <strong class="text-h1">${stats.activeJobs}</strong>
        </a>
        <a href="#/applicants/all" class="metric-card">
          <p class="text-label-md text-on-surface-variant mb-sm">Applicants</p>
          <strong class="text-h1">${stats.totalApplicants}</strong>
        </a>
        <a href="#/post-job" class="btn-primary"><span class="material-symbols-outlined">add</span>Post a job</a>
      </section>
    <section class="mb-lg"><div class="flex justify-between items-center mb-md"><h2 class="text-h2">Recent applicants</h2></div><div class="flex flex-col gap-md" id="apps-list">${recentApps.length ? recentApps.map(a => appCardHTML(a)).join('') : '<p class="text-body-md text-outline">Applications will appear here when students apply.</p>'}</div></section>
    </main>
    ${bottomNav('home','employer')}`;
    el.querySelectorAll('[data-action]').forEach(btn => {
      btn.onclick = async () => {
        const id = btn.dataset.appId, action = btn.dataset.action;
        try { await updateApplicationStatus(id, action); showToast(`Application ${action}`, 'success'); renderEmployerDashboard(el); } catch(e) { showToast(e.message, 'error'); }
      };
    });
  } catch (e) { el.innerHTML = `<div class="page-content"><p class="text-error">Error: ${e.message}</p><button class="btn-primary mt-md" onclick="location.reload()">Retry</button></div>`; }
}

function appCardHTML(a) {
  const student = a.student || {};
  const name = student.full_name || 'Unknown';
  const avatar = student.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=e6ebdf&color=171a14&size=112`;
  const skills = (student.skills || []).join(', ');
  return `<div class="applicant-card"><div class="flex items-center gap-md"><img src="${avatar}" alt="${name}" style="width:56px;height:56px;border-radius:12px;object-fit:cover"><div><h4 class="text-h3">${name}</h4><p class="text-body-sm text-on-surface-variant">Applied for: <span style="font-weight:600;color:var(--primary)">${a.job?.title||'Job'}</span></p><div class="flex gap-sm" style="margin-top:4px">${student.college?`<span style="background:var(--surface-container-low);font-size:11px;padding:2px 8px;border-radius:var(--radius-full)">${student.college}</span>`:''}<span style="background:var(--surface-container-low);font-size:11px;padding:2px 8px;border-radius:var(--radius-full)">${skills||'N/A'}</span></div></div></div><div class="flex items-center gap-sm">${a.status==='pending'?`<button class="btn-outline" data-action="rejected" data-app-id="${a.id}">Reject</button><button class="btn-tonal" data-action="shortlisted" data-app-id="${a.id}"><span class="material-symbols-outlined" style="font-size:18px">star</span>Shortlist</button>`:`<span class="chip ${a.status==='shortlisted'?'chip-verified':'chip-review'}">${a.status}</span>`}</div></div>`;
}
