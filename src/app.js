import { demoRole, exitDemoUrl } from './lib/demo.js';
import Router from './router.js';
import AppState from './lib/state.js';
import { initAuth, waitForAuthReady } from './lib/auth.js';
import { getProfile } from './lib/supabase.js';
import { renderRoleSelection, renderEmployeeLogin, renderEmployerLogin, renderEmployeeOnboarding, renderEmployerOnboarding, renderVerification } from './screens/auth.js';
import { renderEmployeeDashboard, renderEmployerDashboard } from './screens/dashboard.js';
import { renderJobDetails, renderApplicationFlow, renderPostJob, renderApplicantManagement, renderProfile } from './screens/features.js';
import { renderBrowseJobs, renderMyApplications, renderEmployerJobs } from './screens/nav.js';

// Initialize Supabase Auth and load profile if returning user
async function bootstrap() {
  try {
    await initAuth();
    await waitForAuthReady();

    const user = AppState.get('user');
    if (user && !AppState.get('profile')) {
      try {
        const profile = await getProfile(user.uid);
        if (profile) {
          AppState.set({ profile, role: profile.role });
          // Resume an existing session on public entry screens.
          const hash = window.location.hash;
          if (!hash || hash === '#/' || hash.startsWith('#/login') || hash.startsWith('#/signup') || hash.startsWith('#/role')) {
            window.location.hash = profile.role === 'employer' ? '#/dashboard/employer' : '#/dashboard/employee';
          }
        } else {
          // User authenticated but no profile — send to onboarding
          const role = AppState.get('role') || 'student';
          const hash = window.location.hash;
          if (!hash || hash === '#/' || hash.startsWith('#/login')) {
            window.location.hash = role === 'employer' ? '#/onboarding/employer' : '#/onboarding/employee';
          }
        }
      } catch (e) {
        console.warn('Profile fetch failed:', e);
      }
    }
  } catch (e) {
    console.warn('Bootstrap error:', e);
  }
}

// Register all routes
Router.register('#/', renderRoleSelection);
Router.register('#/signup/employee', renderEmployeeLogin);
Router.register('#/signup/employer', renderEmployerLogin);
Router.register('#/role', renderRoleSelection);
Router.register('#/login/employee', renderEmployeeLogin);
Router.register('#/login/employer', renderEmployerLogin);
Router.register('#/onboarding/employee', renderEmployeeOnboarding);
Router.register('#/onboarding/employer', renderEmployerOnboarding);
Router.register('#/verify', renderVerification);
Router.register('#/dashboard/employee', renderEmployeeDashboard);
Router.register('#/dashboard/employer', renderEmployerDashboard);
Router.register('#/job/:id', renderJobDetails);
Router.register('#/apply/:id', renderApplicationFlow);
Router.register('#/post-job', renderPostJob);
Router.register('#/applicants/:id', renderApplicantManagement);
Router.register('#/jobs', renderBrowseJobs);
Router.register('#/search/:term', renderBrowseJobs);
Router.register('#/saved', renderBrowseJobs);
Router.register('#/applicants/:id/:status', renderApplicantManagement);
Router.register('#/my-applications', renderMyApplications);
Router.register('#/employer-jobs', renderEmployerJobs);
Router.register('#/profile', renderProfile);

if (demoRole) {
  const bar = document.createElement('aside');
  bar.className = 'demo-bar';
  bar.innerHTML = `<strong>Demo mode</strong> <span>Sample data</span><a href="${exitDemoUrl}">Exit demo</a>`;
  document.body.prepend(bar);
  Router.init();
} else {
  // Public entry screens can render while the session is restored.
  const publicRoute = ['', '#/', '#/role', '#/login/employee', '#/login/employer'].includes(location.hash);
  if (publicRoute) Router.init();
  bootstrap().then(() => {
    if (!publicRoute) Router.init();
  });
}

// Register Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
