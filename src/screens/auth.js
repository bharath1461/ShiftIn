import { esc } from './workspace.js';
import { demoUrl } from '../lib/demo.js';
import { resetPassword, signInWithEmail, signUpWithEmail } from '../lib/auth.js';
import { getProfile, createProfile } from '../lib/supabase.js';
import { showToast } from '../lib/ui.js';
import AppState from '../lib/state.js';

const icons = {
  student: 'M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7',
  employer: 'M4 7h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V9q0-2 2-2zM8 7V5q0-2 2-2h4q2 0 2 2v2M2 12q10 5 20 0M12 13v3',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  eye: 'M2 12Q12-4 22 12Q12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0'
};

function icon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
}

function welcome(content) {
  return `<main class="welcome">
    <section class="poster">
      <a class="top-bar-brand wordmark" href="#/">ShiftIn</a>
      <div class="pitch">Small shifts.<br>Big moves.</div>
      <img src="icons/pass.svg" alt="" class="pass">
    </section>
    <section class="entry"><div class="entry-inner animate-fade">${content}</div></section>
  </main>`;
}

export function renderRoleSelection(el) {
  const profile = AppState.get('profile');
  if (profile && AppState.get('user')) {
    location.hash = profile.role === 'employer' ? '#/dashboard/employer' : '#/dashboard/employee';
    return;
  }
  function pathCard(employer) {
    const role = employer ? 'employer' : 'student';
    const route = employer ? 'employer' : 'employee';
    return `<article class="path-card">
      <span class="path-icon">${icon(role)}</span>
      <div><h2>${employer ? 'Hire students' : 'Find a job'}</h2>
        <p>${employer ? 'Post shifts, review applicants and build your team.' : 'Find local shifts and internships that fit your timetable.'}</p>
      </div>
      <footer>
        <a href="#/signup/${route}" class="action" id="role-${role}">${employer ? 'Employer signup' : 'Student signup'} ${icon('arrow')}</a>
        <a href="${demoUrl(role)}" class="try-demo" aria-label="Try ${role} demo">Try demo</a>
      </footer>
    </article>`;
  }
  el.innerHTML = `<main class="landing animate-fade">
    <header><span class="wordmark">ShiftIn</span>
      <a href="#/login/employee" class="action subtle">Sign in ${icon('arrow')}</a>
    </header>
    <section class="cover-art">
      <div><h1>Small shifts.<br>Big moves.</h1>
        <p>Part-time work for students and the teams that hire them.</p></div>
      <img src="icons/pass.svg" alt="">
    </section>
    <section class="paths">${pathCard(false)}${pathCard(true)}</section>
  </main>`;
}

export function renderEmployeeLogin(el) { renderAuth(el, 'student'); }
export function renderEmployerLogin(el) { renderAuth(el, 'employer'); }

function renderAuth(el, role) {
  const employer = role === 'employer';
  const route = employer ? 'employer' : 'employee';
  const signup = location.hash.startsWith('#/signup/');
  const action = signup ? 'Create account' : 'Sign in';
  el.innerHTML = welcome(`
    <a href="#/role" class="change-role">${icon('arrow')} Change role</a>
    <h1>${signup ? 'Create your account' : 'Welcome back'}</h1>
    <p>${signup ? 'Join ShiftIn' : 'Sign in'} as ${employer ? 'an employer' : 'a student'}.</p>
    <form id="email-form">
      <label for="email-input" class="input-label">${employer ? 'Work email' : 'Email address'}</label>
      <input class="input-field" type="email" autocomplete="email" placeholder="${employer ? 'you@company.com' : 'you@university.edu'}" id="email-input" required>
      <label for="pass-input" class="input-label">Password</label>
      <div class="password">
        <input class="input-field" type="password" autocomplete="${signup ? 'new' : 'current'}-password" placeholder="Enter your password" id="pass-input" required>
        <button type="button" id="toggle-pass" aria-label="Show password">${icon('eye')}</button>
      </div>
      ${signup ? '' : '<button type="button" id="forgot-pass">Forgot password?</button>'}
      <button class="btn-primary" id="btn-signin">${action} ${icon('arrow')}</button>
    </form>
    <p class="entry-foot">${signup ? 'Already have an account?' : 'New to ShiftIn?'}
      <a href="#/${signup ? 'login' : 'signup'}/${route}">${signup ? 'Sign in' : 'Create an account'}</a>
    </p>
    <p class="entry-foot"><a href="#/login/${employer ? 'employee' : 'employer'}">Switch to ${employer ? 'student' : 'employer'} sign in</a></p>
  `);
  const email = el.querySelector('#email-input');
  const pass = el.querySelector('#pass-input');
  const toggle = el.querySelector('#toggle-pass');
  toggle.onclick = () => {
    const show = pass.type === 'password';
    pass.type = show ? 'text' : 'password';
    toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  };
  const forgot = el.querySelector('#forgot-pass');
  if (forgot) forgot.onclick = async () => {
    if (!email.reportValidity()) return;
    forgot.disabled = true;
    try {
      await resetPassword(email.value.trim());
      showToast('Check your inbox for a password reset link.', 'success');
    } catch (err) { showToast(err.message, 'error'); }
    finally { forgot.disabled = false; }
  };
  const form = el.querySelector('form');
  const button = el.querySelector('#btn-signin');
  form.onsubmit = async e => {
    e.preventDefault();
    if (button.disabled) return;
    const label = button.innerHTML;
    button.disabled = true;
    button.textContent = signup ? 'Creating account…' : 'Signing in…';
    try {
      const authenticate = signup ? signUpWithEmail : signInWithEmail;
      const user = await authenticate(email.value.trim(), pass.value);
      const profile = await getProfile(user.uid);
      if (!form.isConnected) return;
      AppState.set({ profile, role: profile?.role || role });
      location.hash = profile
        ? (profile.role === 'employer' ? '#/dashboard/employer' : '#/dashboard/employee')
        : '#/onboarding/' + route;
    } catch (err) { showToast(err.message, 'error'); }
    finally {
      button.disabled = false;
      button.innerHTML = label;
    }
  };
}

function setupPage(title, subtitle, body) {
  return `<main class="desk setup animate-fade">
    <a class="wordmark" href="#/">ShiftIn</a>
    <div class="columns">
      <aside><h1>${title}</h1><p>${subtitle}</p><img src="icons/pass.svg" alt=""></aside>
      <section>${body}</section>
    </div>
  </main>`;
}

function onboarding(el, employer) {
  const user = AppState.get('user');
  if (!user) { location.hash = employer ? '#/login/employer' : '#/login/employee'; return; }
  const input = (label, name, attrs = '') => `<label class="field">${label}<input name="${name}" ${attrs}></label>`;
  const select = (label, name, choices) => `<label class="field">${label}<select name="${name}">${choices.map(c => `<option>${c}</option>`).join('')}</select></label>`;
  const details = employer ? `
    ${input('Company name','company_name','required')}
    ${select('Business type','business_type',['Technology','Finance','Healthcare','Retail','Other'])}
    ${input('Company location','company_location')}` : `
    ${input('College or university','college','required')}
    ${input('Course of study','course','required')}
    ${select('Semester','semester',['Sem 1','Sem 2','Sem 3','Sem 4+'])}
    ${input('Skills, separated by commas','skills','placeholder="Design, writing, customer service"')}
    ${input('Preferred work location','preferred_location')}
    <fieldset><legend>Availability</legend>
      ${['Weekday Mornings','Weekday Evenings','Weekends','Flexible'].map(c =>
        `<label><input type="checkbox" name="availability" value="${c}"> ${c}</label>`).join('')}
    </fieldset>`;
  el.innerHTML = setupPage(employer ? 'Introduce your team' : 'Build your profile',
    employer ? 'Tell students who they’ll be working with.' : 'Tell employers what you study and when you can work.',
    `<form id="onboard-form" class="stack panel">
      ${input(employer ? 'Contact person' : 'Full name','full_name','required')}
      ${details}<button class="action">Continue to verification</button>
    </form>`);
  const form = el.querySelector('form');
  form.elements.full_name.value = user.displayName || '';
  form.onsubmit = async event => {
    event.preventDefault();
    const fields = new FormData(form);
    const profile = Object.fromEntries(fields);
    if (employer) profile.contact_person = profile.full_name;
    else {
      profile.availability = fields.getAll('availability');
      profile.skills = profile.skills.split(',').map(s => s.trim()).filter(Boolean);
    }
    const button = form.querySelector('button');
    button.disabled = true;
    try {
      await createProfile({ ...profile, auth_uid: user.uid, role: employer ? 'employer' : 'student',
        email: user.email, phone: user.phone, avatar_url: user.photoURL });
      location.hash = '#/verify';
    } catch (e) { showToast(e.message, 'error'); }
    finally { button.disabled = false; }
  };
}
export function renderEmployeeOnboarding(el) { onboarding(el, false); }
export function renderEmployerOnboarding(el) { onboarding(el, true); }

export function renderVerification(el) {
  if (!AppState.get('profile')) { location.hash = '#/role'; return; }
  el.innerHTML = setupPage('Verify your identity', 'Upload a photo of your ID for AI verification. You can skip this step and return later.',
    `<div class="stack panel">
      <label class="field">Front of ID<input type="file" id="doc-front" accept="image/*"></label>
      <label class="field">Back of ID (optional)<input type="file" id="doc-back" accept="image/*"></label>
      <label class="field">Selfie (optional)<input type="file" id="selfie-input" accept="image/*" capture="user"></label>
      <div id="verify-result" style="display:none"></div>
      <button class="action" id="btn-verify" disabled>Verify with AI</button>
      <button class="action subtle" id="btn-skip">Skip for now</button>
    </div>`);
  const front = el.querySelector('#doc-front');
  front.onchange = () => { el.querySelector('#btn-verify').disabled = !front.files.length; };
  document.getElementById('btn-skip').onclick = () => {
    const profile = AppState.get('profile');
    const role = (profile && profile.role) || AppState.get('role') || localStorage.getItem('shiftin_role') || 'student';
    location.hash = role === 'employer' ? '#/dashboard/employer' : '#/dashboard/employee';
  };
  document.getElementById('btn-verify').onclick = async () => {
    const frontFile = front.files[0];
    const backFile = el.querySelector('#doc-back').files[0];
    const selfieFile = el.querySelector('#selfie-input').files[0];
    if (!frontFile) return;
    const btn = document.getElementById('btn-verify');
    btn.disabled = true; btn.innerHTML = '<span style="display:inline-block;width:20px;height:20px;border:2px solid #fff;border-top-color:transparent;border-radius:50%;animation:spin 0.8s linear infinite"></span> Analyzing...';
    const resultDiv = document.getElementById('verify-result');
    try {
      const { analyzeDocument, verifySelfie } = await import('../lib/groq.js');
      const { createVerification, updateProfile, uploadFile } = await import('../lib/supabase.js');
      const profile = AppState.get('profile');
      // Upload files
      const frontUrl = await uploadFile('documents', `${profile.id}/front.jpg`, frontFile);
      let backUrl = null; if (backFile) backUrl = await uploadFile('documents', `${profile.id}/back.jpg`, backFile);
      let selfieUrl = null; if (selfieFile) selfieUrl = await uploadFile('documents', `${profile.id}/selfie.jpg`, selfieFile);
      // AI Analysis
      const docResult = await analyzeDocument(frontFile, backFile);
      let selfieResult = null;
      if (selfieFile && frontFile) selfieResult = await verifySelfie(selfieFile, frontFile);
      const status = docResult.verification_status === 'verified' ? 'verified' : 'under_review';
      // Save to DB
      await createVerification({ profile_id: profile.id, document_type: docResult.document_type || 'unknown', document_front_url: frontUrl, document_back_url: backUrl, selfie_url: selfieUrl, ai_result: { document: docResult, selfie: selfieResult }, status });
      await updateProfile(profile.id, { verification_status: status, verification_result: docResult });
      resultDiv.style.display = 'block';
      const isVerified = status === 'verified';
      resultDiv.innerHTML = `<div class="card" style="border:2px solid ${isVerified?'var(--secondary)':'var(--tertiary-container)'}"><div class="flex items-center gap-md mb-md"><span class="material-symbols-outlined icon-filled" style="font-size:32px;color:${isVerified?'var(--secondary)':'var(--tertiary-container)'}">${isVerified?'verified':'pending'}</span><div><h3 class="text-h3">${isVerified?'Verified!':'Under Review'}</h3><p class="text-body-sm text-on-surface-variant">${esc(docResult.reason||'Processing complete')}</p></div></div><div class="flex flex-col gap-sm"><p class="text-body-sm"><strong>Document:</strong> ${esc(docResult.document_type||'N/A')}</p><p class="text-body-sm"><strong>Name:</strong> ${esc(docResult.extracted_name||'N/A')}</p><p class="text-body-sm"><strong>Confidence:</strong> ${Math.round((docResult.confidence_score||0)*100)}%</p></div></div>`;
      btn.textContent = 'Continue to Dashboard'; btn.disabled = false;
      btn.onclick = () => { location.hash = AppState.get('role') === 'employer' ? '#/dashboard/employer' : '#/dashboard/employee'; };
      showToast(isVerified ? 'Verification complete!' : 'Submitted for review', isVerified ? 'success' : 'info');
    } catch (e) { showToast(e.message, 'error'); btn.disabled = false; btn.textContent = 'Retry Verification'; }
  };
}
