const fs = require('fs');
const path = require('path');
const { injectDynamicNav } = require('./navHelper');
const { calendarService } = require('../services/calendar');

const announcementsTemplatePath = path.join(__dirname, 'announcements.html');
const announcementDetailTemplatePath = path.join(__dirname, 'announcementDetail.html');
const announcementEditTemplatePath = path.join(__dirname, 'announcementEdit.html');

/**
 * AnnouncementView
 * Handles rendering HTML views for Announcement resources (MVC View Layer).
 */
class AnnouncementView {
  /**
   * Renders the Announcements management table and creation form.
   * @param {Array} announcements List of announcements
   * @param {Object} options Flash message or alertType
   * @returns {string} Fully rendered HTML string
   */
  static renderAnnouncements(announcements = [], options = {}) {
    let template = fs.readFileSync(announcementsTemplatePath, 'utf-8');
    const isAdmin = String(options.currentUser?.role || '').toLowerCase() === 'admin';

    const rows = (announcements || []).map(a => `
      <tr>
        <td>${a.id}</td>
        <td><strong>${a.title}</strong></td>
        <td><span class="category-badge category-${a.category}">${a.category}</span></td>
        <td>${a.author}</td>
        <td>${a.date}</td>
        <td>
          <div class="actions-cell">
            <a href="/announcements/${a.id}" class="btn-sm btn-view">İncele</a>
            ${isAdmin ? `<a href="/announcements/${a.id}/edit" class="btn-sm btn-edit">Düzenle</a>
            <form action="/announcements/${a.id}/delete" method="POST" style="display:inline; margin:0;" onsubmit="return confirm('Bu duyuruyu silmek istediğinizden emin misiniz?');">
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

    const adminCreateStyle = isAdmin ? '' : 'display:none;';

    const output = template
      .replace('{{ANNOUNCEMENT_ROWS}}', rows)
      .replace('{{MESSAGE}}', messageHtml)
      .replace(/\{\{ADMIN_CREATE_STYLE\}\}/g, adminCreateStyle);
    return injectDynamicNav(output, { currentUser: options.currentUser, activePage: 'announcements' });
  }

  /**
   * Renders single announcement detail view.
   * @param {Object} announcement Announcement object
   * @param {Object} options Optional context options
   * @returns {string} Fully rendered HTML string
   */
  static renderAnnouncementDetail(announcement = {}, options = {}) {
    let template = fs.readFileSync(announcementDetailTemplatePath, 'utf-8');
    const id = announcement.id != null ? announcement.id : '';
    const title = announcement.title || 'Announcement';
    const category = announcement.category || 'General';
    const author = announcement.author || 'Alumni Office';
    const date = announcement.date || '';
    const content = announcement.content || '';

    const googleCalendarUrl = calendarService.buildGoogleCalendarUrl({
      title,
      details: content,
      location: 'İstanbul Üniversitesi Beyazıt Yerleşkesi',
      startDate: date || new Date().toISOString()
    });
    const icsDownloadUrl = `/api/services/calendar/ics?title=${encodeURIComponent(title)}&date=${encodeURIComponent(date || new Date().toISOString())}&location=${encodeURIComponent('İstanbul Üniversitesi Beyazıt Yerleşkesi')}&details=${encodeURIComponent(content.slice(0, 400))}`;

    const isAdmin = String(options.currentUser?.role || '').toLowerCase() === 'admin';
    const adminActions = isAdmin
      ? `<a href="/announcements/${id}/edit" class="btn btn-primary">Duyuruyu Düzenle</a>
              <form action="/announcements/${id}/delete" method="POST" style="margin: 0;" onsubmit="return confirm('Duyuruyu silmek istediğinizden emin misiniz?');">
                <button type="submit" class="btn btn-danger">Duyuruyu Sil</button>
              </form>`
      : '';

    const output = template
      .replace(/{{ID}}/g, id)
      .replace(/{{TITLE}}/g, title)
      .replace(/{{CATEGORY}}/g, category)
      .replace(/{{AUTHOR}}/g, author)
      .replace(/{{DATE}}/g, date)
      .replace(/{{CONTENT}}/g, content)
      .replace(/{{GOOGLE_CALENDAR_URL}}/g, googleCalendarUrl)
      .replace(/{{ICS_DOWNLOAD_URL}}/g, icsDownloadUrl)
      .replace(/{{ADMIN_ACTIONS}}/g, adminActions)
      .replace(/{{MESSAGE}}/g, '');
    return injectDynamicNav(output, { currentUser: options.currentUser, activePage: 'announcementdetail' });
  }

  /**
   * Renders edit announcement form view.
   * @param {Object} announcement Announcement object
   * @param {Object} options Optional context options
   * @returns {string} Fully rendered HTML string
   */
  static renderAnnouncementEdit(announcement = {}, options = {}) {
    let template = fs.readFileSync(announcementEditTemplatePath, 'utf-8');
    const id = announcement.id != null ? announcement.id : '';
    const title = announcement.title || '';
    const category = announcement.category || 'General';
    const author = announcement.author || '';
    const date = announcement.date || '';
    const content = announcement.content || '';

    const output = template
      .replace(/{{ID}}/g, id)
      .replace(/{{TITLE}}/g, title)
      .replace(/{{CATEGORY}}/g, category)
      .replace(/{{AUTHOR}}/g, author)
      .replace(/{{DATE}}/g, date)
      .replace(/{{CONTENT}}/g, content);
    return injectDynamicNav(output, { currentUser: options.currentUser, activePage: 'announcementedit' });
  }
}

module.exports = AnnouncementView;
