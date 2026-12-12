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
  el.innerHTML = welcome(`
    <h1>Get started</h1>
    <p>Choose how you want to use ShiftIn.</p>
    <form id="roles">
      <label class="choice">
        <input type="radio" name="role" value="employee" id="role-student" checked>
        <span class="choice-icon">${icon('student')}</span>
        <span><strong>I'm a student</strong>Find part-time jobs and internships.</span>
      </label>
      <label class="choice">
        <input type="radio" name="role" value="employer" id="role-employer">
        <span class="choice-icon">${icon('employer')}</span>
        <span><strong>I'm an employer</strong>Post jobs and hire local students.</span>
      </label>
      <button class="btn-primary">Continue ${icon('arrow')}</button>
    </form>
    <p class="entry-foot">Already have an account? <a href="#/login/employee" id="login-link">Sign in</a></p>
  `);
  const form = el.querySelector('#roles');
  const login = el.querySelector('#login-link');
  form.onchange = () => { login.hash = '#/login/' + form.elements.role.value; };
  form.onsubmit = e => {
    e.preventDefault();
    location.hash = '#/signup/' + form.elements.role.value;
  };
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

export function renderEmployeeOnboarding(el) {
  const user = AppState.get('user') || {};
  el.innerHTML = `<header class="top-bar"><div class="flex items-center gap-sm"><a href="#/login/employee" class="back-btn"><span class="material-symbols-outlined">arrow_back</span></a><span class="top-bar-brand wordmark">ShiftIn</span></div></header><main class="page-content animate-fade"><div class="mb-lg"><h1 class="text-h1 mb-sm">Let's get you set up</h1><p class="text-body-md text-on-surface-variant">Complete your profile to start matching.</p></div><div class="progress-steps"><div class="progress-step active"></div><div class="progress-step active"></div><div class="progress-step"></div></div><form id="onboard-form" style="display:flex;flex-direction:column;gap:24px"><div class="card"><div class="flex flex-col gap-md"><div><label class="input-label">Full Name</label><input class="input-field" id="name" value="${user.displayName||''}" required></div><div class="grid-2"><div><label class="input-label">College / University</label><input class="input-field" id="college" required></div><div><label class="input-label">Course of Study</label><input class="input-field" id="course" required></div></div><div><label class="input-label">Current Semester</label><select class="input-field" id="semester"><option value="Sem 1">Sem 1</option><option value="Sem 2">Sem 2</option><option value="Sem 3">Sem 3</option><option value="Sem 4+">Sem 4+</option></select></div></div></div><div class="card"><h3 class="text-h3 mb-md">Experience & Preference</h3><div class="flex flex-col gap-md"><div><label class="input-label">Skills (comma separated)</label><input class="input-field" id="skills" placeholder="React, Python, Customer Service"></div><div><label class="input-label">Preferred Work Location</label><input class="input-field" id="location" placeholder="City or campus area"></div><div><label class="input-label">Availability</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><label style="display:flex;align-items:center;gap:8px;padding:16px;border-radius:12px;border:1px solid var(--outline-variant);cursor:pointer"><input type="checkbox" value="Weekday Mornings" class="avail-check" style="accent-color:var(--primary-container);width:18px;height:18px"><span class="text-label-md">Weekday Mornings</span></label><label style="display:flex;align-items:center;gap:8px;padding:16px;border-radius:12px;border:1px solid var(--outline-variant);cursor:pointer"><input type="checkbox" value="Weekday Evenings" class="avail-check" style="accent-color:var(--primary-container);width:18px;height:18px"><span class="text-label-md">Weekday Evenings</span></label><label style="display:flex;align-items:center;gap:8px;padding:16px;border-radius:12px;border:1px solid var(--outline-variant);cursor:pointer"><input type="checkbox" value="Weekends" class="avail-check" style="accent-color:var(--primary-container);width:18px;height:18px"><span class="text-label-md">Weekends Full</span></label><label style="display:flex;align-items:center;gap:8px;padding:16px;border-radius:12px;border:1px solid var(--outline-variant);cursor:pointer"><input type="checkbox" value="Flexible" class="avail-check" style="accent-color:var(--primary-container);width:18px;height:18px"><span class="text-label-md">Flexible / On-call</span></label></div></div></div></div><button class="btn-primary" type="submit">Proceed to Verification</button></form></main>`;
  document.getElementById('onboard-form').onsubmit = async (e) => {
    e.preventDefault();
    const user = AppState.get('user');
    if (!user) return showToast('Please sign in first', 'error');
    const skills = document.getElementById('skills').value.split(',').map(s=>s.trim()).filter(Boolean);
    const avail = [...document.querySelectorAll('.avail-check:checked')].map(c=>c.value);
    try {
      await createProfile({ auth_uid: user.uid, role: 'student', email: user.email, phone: user.phone, full_name: document.getElementById('name').value, avatar_url: user.photoURL, college: document.getElementById('college').value, course: document.getElementById('course').value, semester: document.getElementById('semester').value, skills, preferred_location: document.getElementById('location').value, availability: avail });
      showToast('Profile created!', 'success');
      location.hash = '#/verify';
    } catch (e) { showToast(e.message, 'error'); }
  };
}

export function renderEmployerOnboarding(el) {
  const user = AppState.get('user') || {};
  el.innerHTML = `<header class="top-bar"><span class="top-bar-brand wordmark">ShiftIn</span></header><main class="page-content animate-fade" style="padding-top:40px"><div class="mb-lg text-center"><h1 class="text-h1">Grow your team with <span class="text-primary-container">ShiftIn</span></h1></div><form id="onboard-form" class="card" style="display:flex;flex-direction:column;gap:24px;max-width:600px;margin:0 auto"><div><label class="input-label">Company Name</label><input class="input-field" id="company" required></div><div class="grid-2"><div><label class="input-label">Business Type</label><select class="input-field" id="biz-type"><option value="" disabled selected>Select</option><option>Technology</option><option>Finance</option><option>Healthcare</option><option>Retail</option><option>Other</option></select></div><div><label class="input-label">Location</label><input class="input-field" id="location" placeholder="City, Country"></div></div><div><label class="input-label">Contact Person</label><input class="input-field" id="contact" value="${user.displayName||''}"></div><button class="btn-primary" type="submit">Complete Onboarding</button></form></main>`;
  document.getElementById('onboard-form').onsubmit = async (e) => {
    e.preventDefault();
    const user = AppState.get('user');
    if (!user) return showToast('Please sign in first', 'error');
    try {
      await createProfile({ auth_uid: user.uid, role: 'employer', email: user.email, phone: user.phone, full_name: user.displayName || document.getElementById('contact').value, avatar_url: user.photoURL, company_name: document.getElementById('company').value, business_type: document.getElementById('biz-type').value, company_location: document.getElementById('location').value, contact_person: document.getElementById('contact').value });
      showToast('Company profile created!', 'success');
      location.hash = '#/verify';
    } catch (e) { showToast(e.message, 'error'); }
  };
}

export function renderVerification(el) {
  el.innerHTML = `<header class="top-bar"><div class="flex items-center gap-sm"><a href="#/role" class="back-btn"><span class="material-symbols-outlined">arrow_back</span></a><span class="top-bar-brand">Verify your Identity</span></div></header><main class="page-content animate-fade"><div class="mb-lg"><h1 class="text-h1 mb-sm">Secure Verification</h1><p class="text-body-md text-on-surface-variant">Upload your ID document and take a selfie for AI verification.</p></div><div class="flex flex-col gap-md"><div class="card"><h3 class="text-h3 mb-md">Identity Document</h3><div style="display:grid;grid-template-columns:1fr 1fr;gap:16px"><label class="upload-zone" for="doc-front" id="front-zone"><span class="material-symbols-outlined text-on-surface-variant">add_a_photo</span><span class="text-label-sm text-on-surface-variant">Front Side</span><input type="file" id="doc-front" accept="image/*" style="display:none"></label><label class="upload-zone" for="doc-back" id="back-zone"><span class="material-symbols-outlined text-on-surface-variant">add_a_photo</span><span class="text-label-sm text-on-surface-variant">Back Side</span><input type="file" id="doc-back" accept="image/*" style="display:none"></label></div></div><div class="card"><h3 class="text-h3 mb-md">Selfie Verification</h3><label class="upload-zone" for="selfie-input" id="selfie-zone" style="aspect-ratio:auto;min-height:120px"><span class="material-symbols-outlined text-on-surface-variant">face</span><span class="text-label-sm text-on-surface-variant">Take a selfie or upload</span><input type="file" id="selfie-input" accept="image/*" capture="user" style="display:none"></label></div><div id="verify-result" style="display:none"></div><button class="btn-primary" id="btn-verify" disabled>Upload Documents First</button><button class="btn-outline mt-md" id="btn-skip" style="text-align:center;width:100%">Skip for now</button></div></main>`;
  let frontFile=null, backFile=null, selfieFile=null;
  const updateBtn = () => {
    const btn = document.getElementById('btn-verify');
    if (frontFile) { btn.disabled = false; btn.textContent = 'Verify with AI'; }
  };
  document.getElementById('doc-front').onchange = (e) => { frontFile=e.target.files[0]; if(frontFile){document.getElementById('front-zone').innerHTML=`<span class="material-symbols-outlined text-secondary">check_circle</span><span class="text-label-sm text-secondary">${frontFile.name}</span>`;updateBtn();} };
  document.getElementById('doc-back').onchange = (e) => { backFile=e.target.files[0]; if(backFile) document.getElementById('back-zone').innerHTML=`<span class="material-symbols-outlined text-secondary">check_circle</span><span class="text-label-sm text-secondary">${backFile.name}</span>`; };
  document.getElementById('selfie-input').onchange = (e) => { selfieFile=e.target.files[0]; if(selfieFile) document.getElementById('selfie-zone').innerHTML=`<span class="material-symbols-outlined text-secondary">check_circle</span><span class="text-label-sm text-secondary">${selfieFile.name}</span>`; };
  document.getElementById('btn-skip').onclick = () => {
    const profile = AppState.get('profile');
    const role = (profile && profile.role) || AppState.get('role') || localStorage.getItem('shiftin_role') || 'student';
    location.hash = role === 'employer' ? '#/dashboard/employer' : '#/dashboard/employee';
  };
  document.getElementById('btn-verify').onclick = async () => {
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
      resultDiv.innerHTML = `<div class="card" style="border:2px solid ${isVerified?'var(--secondary)':'var(--tertiary-container)'}"><div class="flex items-center gap-md mb-md"><span class="material-symbols-outlined icon-filled" style="font-size:32px;color:${isVerified?'var(--secondary)':'var(--tertiary-container)'}">${isVerified?'verified':'pending'}</span><div><h3 class="text-h3">${isVerified?'Verified!':'Under Review'}</h3><p class="text-body-sm text-on-surface-variant">${docResult.reason||'Processing complete'}</p></div></div><div class="flex flex-col gap-sm"><p class="text-body-sm"><strong>Document:</strong> ${docResult.document_type||'N/A'}</p><p class="text-body-sm"><strong>Name:</strong> ${docResult.extracted_name||'N/A'}</p><p class="text-body-sm"><strong>Confidence:</strong> ${Math.round((docResult.confidence_score||0)*100)}%</p></div></div>`;
      btn.textContent = 'Continue to Dashboard'; btn.disabled = false;
      btn.onclick = () => { location.hash = AppState.get('role') === 'employer' ? '#/dashboard/employer' : '#/dashboard/employee'; };
      showToast(isVerified ? 'Verification complete!' : 'Submitted for review', isVerified ? 'success' : 'info');
    } catch (e) { showToast(e.message, 'error'); btn.disabled = false; btn.textContent = 'Retry Verification'; }
  };
}
