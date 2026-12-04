const fs = require('fs');
const path = require('path');
const { injectDynamicNav } = require('./navHelper');
const { calendarService } = require('../services/calendar');
const { securityService } = require('../services/security');

const jobsTemplatePath = path.join(__dirname, 'jobs.html');
const jobDetailTemplatePath = path.join(__dirname, 'jobDetail.html');
const jobEditTemplatePath = path.join(__dirname, 'jobEdit.html');

/**
 * JobPostingView
 * Handles rendering HTML views for JobPosting resources (MVC View Layer).
 */
class JobPostingView {
  /**
   * Renders the Career Board & Job Postings management table and creation form.
   * @param {Array} jobs List of job postings
   * @param {Object} options Flash message or alertType
   * @returns {string} Fully rendered HTML string
   */
  static renderJobs(jobs = [], options = {}) {
    let template = fs.readFileSync(jobsTemplatePath, 'utf-8');
    const role = String(options.currentUser?.role || '').toLowerCase();
    const isAdmin = role === 'admin';
    const canPostJob = role === 'admin' || role === 'employer';

    const rows = (jobs || []).map(j => `
      <tr>
        <td>${j.id}</td>
        <td>
          <strong>${j.title}</strong>
          <div style="font-size:0.8rem; color:#64748b;">${j.company}</div>
        </td>
        <td><span class="location-badge">${j.location || 'Remote'}</span></td>
        <td><span class="type-badge type-${(j.jobType || '').replace(/[^a-zA-Z]/g, '')}">${j.jobType || 'Full-time'}</span></td>
        <td>${j.salary || 'Competitive'}</td>
        <td><span class="status-badge status-${j.status || 'Active'}">${j.status || 'Active'}</span></td>
        <td>
          <div class="actions-cell">
            <a href="/jobs/${j.id}" class="btn-sm btn-view">İncele</a>
            ${canPostJob ? `<a href="/jobs/${j.id}/applications" class="btn-sm btn-apps">Adaylar</a>` : ''}
            ${isAdmin ? `<a href="/jobs/${j.id}/edit" class="btn-sm btn-edit">Düzenle</a>
            <form action="/jobs/${j.id}/delete" method="POST" style="display:inline; margin:0;" onsubmit="return confirm('Bu iş ilanını silmek istediğinizden emin misiniz?');">
              <button type="submit" class="btn-sm btn-delete">Sil</button>
            </form>` : ''}
          </div>
        </td>
      </tr>
    `).join('');

    let messageHtml = '';
    if (options.message) {
      const alertClass = options.alertType ? `alert-${options.alertType}` : 'alert-success';
      messageHtml = `<div class="${alertClass}">${options.message}</div>`;
    }

    const postJobStyle = canPostJob ? '' : 'display:none;';

    const output = template
      .replace('{{JOB_ROWS}}', rows)
      .replace('{{MESSAGE}}', messageHtml)
      .replace(/\{\{POST_JOB_STYLE\}\}/g, postJobStyle);
    return injectDynamicNav(output, { currentUser: options.currentUser, activePage: 'jobs' });
  }

  /**
   * Renders single job posting detail view with inline application form.
   * @param {Object} job Job posting object
   * @param {Object} options Optional flash messages
   * @returns {string} Fully rendered HTML string
   */
  static renderJobDetail(job = {}, options = {}) {
    let template = fs.readFileSync(jobDetailTemplatePath, 'utf-8');
    const id = job.id != null ? job.id : '';
    const title = job.title || 'Career Opportunity';
    const company = job.company || '';
    const location = job.location || 'Remote';
    const jobType = job.jobType || 'Full-time';
    const salary = job.salary || 'Competitive';
    const contactEmail = job.contactEmail || '';
    const description = job.description || 'No description provided.';
    const requirements = job.requirements || 'No specific requirements listed.';
    const deadline = job.applicationDeadline || 'Open until filled';
    const status = job.status || 'Active';
    const postedBy = job.postedBy != null ? job.postedBy : 'Alumni';
    const posterName = job.user ? job.user.name : (job.postedByUser ? job.postedByUser.name : `Alumni #${postedBy}`);

    let messageHtml = '';
    if (options.message) {
      const alertClass = options.alertType ? `alert-${options.alertType}` : 'alert-success';
      messageHtml = `<div class="${alertClass}">${options.message}</div>`;
    }

    const calDate = job.applicationDeadline || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const googleCalendarUrl = calendarService.buildGoogleCalendarUrl({
      title: `Son Başvuru: ${title} (${company})`,
      details: `${company} — ${title} ilanı son başvuru tarihi. Lokasyon: ${location}`,
      location,
      startDate: calDate
    });
    const icsDownloadUrl = `/api/services/calendar/ics?title=${encodeURIComponent(`Son Başvuru: ${title} (${company})`)}&date=${encodeURIComponent(calDate)}&location=${encodeURIComponent(location)}&details=${encodeURIComponent(`${company} - ${title}`)}`;

    const role = String(options.currentUser?.role || '').toLowerCase();
    const isAdmin = role === 'admin';
    const canReviewCandidates = role === 'admin' || role === 'employer';
    const adminJobActions = [
      isAdmin ? `<a href="/jobs/${id}/edit" class="btn btn-outline">İlanı Düzenle</a>` : '',
      canReviewCandidates ? `<a href="/jobs/${id}/applications" class="btn btn-outline">Adayları Görüntüle (${id})</a>` : ''
    ].filter(Boolean).join('\n            ');

    const posterDisplay = isAdmin
      ? `<a href="/users/${postedBy}" style="color:var(--iu-primary); font-weight:700;">${posterName}</a>`
      : `<strong>${posterName}</strong>`;

    const output = template
      .replace(/{{ID}}/g, id)
      .replace(/{{TITLE}}/g, title)
      .replace(/{{COMPANY}}/g, company)
      .replace(/{{LOCATION}}/g, location)
      .replace(/{{JOB_TYPE}}/g, jobType)
      .replace(/{{SALARY}}/g, salary)
      .replace(/{{CONTACT_EMAIL}}/g, contactEmail)
      .replace(/{{DESCRIPTION}}/g, description)
      .replace(/{{REQUIREMENTS}}/g, requirements)
      .replace(/{{DEADLINE}}/g, deadline)
      .replace(/{{STATUS}}/g, status)
      .replace(/{{POSTED_BY}}/g, postedBy)
      .replace(/{{POSTER_NAME}}/g, posterName)
      .replace(/{{POSTER_DISPLAY}}/g, posterDisplay)
      .replace(/{{GOOGLE_CALENDAR_URL}}/g, googleCalendarUrl)
      .replace(/{{ICS_DOWNLOAD_URL}}/g, icsDownloadUrl)
      .replace(/{{TITLE_JSON}}/g, JSON.stringify(String(title)))
      .replace(/{{COMPANY_JSON}}/g, JSON.stringify(String(company)))
      .replace(/{{LOCATION_JSON}}/g, JSON.stringify(String(location)))
      .replace(/\{\{TURNSTILE_SITE_KEY\}\}/g, String(securityService.getSiteKey() || '').replace(/"/g, '&quot;'))
      .replace(/{{ADMIN_JOB_ACTIONS}}/g, adminJobActions)
      .replace(/{{MESSAGE}}/g, messageHtml);
    return injectDynamicNav(output, { currentUser: options.currentUser, activePage: 'jobdetail' });
  }

  /**
   * Renders edit job posting form view.
   * @param {Object} job Job posting object
   * @param {Object} options Optional context options
   * @returns {string} Fully rendered HTML string
   */
  static renderJobEdit(job = {}, options = {}) {
    let template = fs.readFileSync(jobEditTemplatePath, 'utf-8');
    const id = job.id != null ? job.id : '';
    const title = job.title || '';
    const company = job.company || '';
    const location = job.location || '';
    const jobType = job.jobType || 'Full-time';
    const salary = job.salary || '';
    const contactEmail = job.contactEmail || '';
    const description = job.description || '';
    const requirements = job.requirements || '';
    const deadline = job.applicationDeadline || '';
    const status = job.status || 'Active';
    const postedBy = job.postedBy != null ? job.postedBy : '1';

    const output = template
      .replace(/{{ID}}/g, id)
      .replace(/{{TITLE}}/g, title)
      .replace(/{{COMPANY}}/g, company)
      .replace(/{{LOCATION}}/g, location)
      .replace(/{{JOB_TYPE}}/g, jobType)
      .replace(/{{SALARY}}/g, salary)
      .replace(/{{CONTACT_EMAIL}}/g, contactEmail)
      .replace(/{{DESCRIPTION}}/g, description)
      .replace(/{{REQUIREMENTS}}/g, requirements)
      .replace(/{{DEADLINE}}/g, deadline)
      .replace(/{{STATUS}}/g, status)
      .replace(/{{POSTED_BY}}/g, postedBy);
    return injectDynamicNav(output, { currentUser: options.currentUser, activePage: 'jobedit' });
  }
}

module.exports = JobPostingView;
