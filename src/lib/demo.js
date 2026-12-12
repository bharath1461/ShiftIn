// A demo lives only in the current document. Reloading resets all sample edits.
const query = new URLSearchParams(location.search);
const role = query.get('demo');
export const demoRole = ['student', 'employer'].includes(role) ? role : null;
export const exitDemoUrl = location.pathname + (query.get('from') === 'profile' ? '#/profile' : '#/');

export function demoUrl(role, fromProfile = false) {
  const from = fromProfile || query.get('from') === 'profile' ? '&from=profile' : '';
  return '?demo=' + role + from + (role === 'student' ? '#/dashboard/employee' : '#/dashboard/employer');
}

const ago = hours => new Date(Date.now() - hours * 3600000).toISOString();

function sampleData() {
  const shared = { verification_status: 'verified', avatar_url: 'icons/icon-192.png' };
  const employer = { ...shared, id: 'studio', role: 'employer', full_name: 'Neha Rao',
    company_name: 'Fieldnote Studio', business_type: 'Design', email: 'neha@example.com' };
  const student = { ...shared, id: 'student', role: 'student', full_name: 'Asha Kumar',
    college: 'Lakeview College', course: 'BCA', semester: 'Semester 4',
    skills: ['Figma', 'HTML', 'CSS'], email: 'asha@example.com' };
  const listings = [
    ['Design intern', 'Technology', 220, 'Remote', 'Flexible', 'Design mobile screens and build a shared component library with our design team.'],
    ['Weekend barista', 'Hospitality', 150, 'Indiranagar', 'Morning', 'Prepare drinks and help customers during the weekend breakfast rush.', 'Bean Yard'],
    ['Social media assistant', 'Marketing', 180, 'Koramangala', 'Evening', 'Plan weekly posts, edit short videos and track audience engagement.'],
    ['Store associate', 'Retail', 160, 'Jayanagar', 'Evening', 'Help shoppers find books and organise new arrivals.', 'Paper Lane'],
    ['Web developer', 'Technology', 250, 'Remote', 'Flexible', 'Build accessible pages and test layouts across phones and laptops.']
  ];
  const jobs = listings.map(([title, category, pay_amount, location, shift_type, description, company], i) => ({
    id: 'job-' + i, title, category, pay_amount, pay_unit: 'hr', location, shift_type, description,
    status: 'active', created_at: ago(4 + i * 12), employer_id: company || employer.id,
    employer: company ? { ...shared, company_name: company } : employer
  }));
  const applications = [
    { student: { ...student, id: 'dev', full_name: 'Dev Shah' }, job: jobs[0], status: 'pending' },
    { student, job: jobs[2], status: 'pending' },
    { student, job: jobs[4], status: 'shortlisted' }
  ].map((a, i) => ({ ...a, id: 'app-' + i, student_id: a.student.id, job_id: a.job.id, created_at: ago(i * 6 + 1) }));

  const myJobs = () => jobs.filter(j => j.employer_id === employer.id);
  const applicants = () => applications.filter(a => a.job.employer_id === employer.id);
  const findJob = id => jobs.find(j => j.id === id);
  return {
    profile: demoRole === 'student' ? student : employer,
    getJobs: ({ limit } = {}) => jobs.slice(0, limit),
    getJobById: findJob,
    getStudentApplications: id => applications.filter(a => a.student_id === id),
    getEmployerApplications: applicants,
    getEmployerStats: () => ({ activeJobs: myJobs().length, totalApplicants: applicants().length }),
    getEmployerJobs: () => myJobs().map(job => ({
      ...job, applications: [{ count: applications.filter(a => a.job_id === job.id).length }]
    })),
    createJob(data) {
      jobs.unshift({ ...data, employer, id: 'job-' + jobs.length, status: 'active', created_at: ago(0) });
    },
    createApplication({ job_id }) {
      if (applications.some(a => a.student_id === student.id && a.job_id === job_id)) {
        throw new Error('You already applied for this job.');
      }
      applications.unshift({ id: 'app-' + applications.length, student, student_id: student.id,
        job_id, job: findJob(job_id), status: 'pending', created_at: ago(0) });
    },
    updateApplicationStatus(id, status) {
      applications.find(a => a.id === id).status = status;
    }
  };
}

export const demo = demoRole ? sampleData() : null;
