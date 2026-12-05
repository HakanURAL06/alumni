const User = require('../models/User');
const JobPosting = require('../models/JobPosting');
const Announcement = require('../models/Announcement');
const Application = require('../models/Application');
const AdminView = require('../views/AdminView');
const { sendServerError } = require('../middleware');
const { mailService } = require('../services/mail');
const { storageService } = require('../services/storage');
const { jobFeedService } = require('../services/jobFeed');

function wantsHtml(req) {
  return Boolean(
    req &&
    typeof req.accepts === 'function' &&
    req.accepts('html') &&
    !String(req.originalUrl || req.url || '').startsWith('/api/') &&
    !String(req.headers?.accept || '').includes('application/json')
  );
}

/**
 * AdminController
 * Central management and governance controller.
 * Guarded strictly by requireAuth and requireRole('admin').
 */
class AdminController {
  /**
   * READ ALL: GET /admin
   * Gathers system metrics and presents central administration dashboard.
   */
  static async getDashboard(req, res) {
    try {
      const [users, jobs, announcements, applications] = await Promise.all([
        User.findAll(),
        JobPosting.findAll(),
        Announcement.findAll(),
        Application.findAll()
      ]);

      const data = { users, jobs, announcements, applications };

      let message = null;
      let alertType = 'success';

      if (req.query?.approved) {
        message = `Üye #${req.query.userId || ''} başarıyla onaylandı! Artık sisteme giriş yapabilir.`;
      } else if (req.query?.rejected) {
        message = `Üye #${req.query.userId || ''} kayıt başvurusu reddedildi ve silindi.`;
        alertType = 'danger';
      } else if (req.query?.roleUpdated) {
        message = `Role updated successfully for User #${req.query.userId || ''}!`;
      } else if (req.query?.statusUpdated) {
        message = `Account status updated successfully for User #${req.query.userId || ''}!`;
      } else if (req.query?.userDeleted) {
        message = 'User record removed from database.';
        alertType = 'danger';
      } else if (req.query?.jobStatusUpdated) {
        message = 'Job posting status updated.';
      } else if (req.query?.jobDeleted) {
        message = 'Job posting permanently deleted.';
        alertType = 'danger';
      } else if (req.query?.announcementDeleted) {
        message = 'Announcement permanently deleted.';
        alertType = 'danger';
      } else if (req.query?.manipulated) {
        message = 'Data manipulation command executed and persisted successfully!';
      } else if (req.query?.mailSent) {
        const toAddr = req.query.mailTo || '';
        const msgId = req.query.mailMsgId ? ` (Mesaj ID: ${req.query.mailMsgId})` : '';
        const provider = req.query.mailProvider || 'mailtrap';
        message = `Test e-postası [${provider}] üzerinden "${toAddr}" adresine başarıyla gönderildi!${msgId}`;
      } else if (req.query?.storageUploaded) {
        const fileUrl = req.query.fileUrl || '';
        const provider = req.query.storageProvider || 'cloudinary';
        message = `Dosya [${provider}] üzerine başarıyla yüklendi! URL: ${fileUrl}`;
      } else if (req.query?.jobsSynced) {
        message = `Harici API (${req.query.feedProvider || 'remotive'}) üzerinden ${req.query.syncedCount || 0} güncel iş ilanı başarıyla sisteme aktarıldı!`;
      } else if (req.query?.error) {
        message = req.query.error;
        alertType = 'danger';
      }

      if (wantsHtml(req)) {
        if (typeof res.render === 'function') {
          return res.render('admin', {
            data,
            message,
            alertType,
            currentUser: req.user
          });
        }
        return res.status(200).send(
          AdminView.renderDashboard(data, {
            message,
            alertType,
            currentUser: req.user
          })
        );
      }

      return res.status(200).json({
        metrics: {
          usersCount: users.length,
          jobsCount: jobs.length,
          announcementsCount: announcements.length,
          applicationsCount: applications.length
        },
        users,
        jobs,
        announcements,
        applications
      });
    } catch (error) {
      return sendServerError(req, res, error, {
        operation: 'Admin Dashboard loading',
        backHref: '/users',
        backLabel: '← Back to Directory'
      });
    }
  }

  /**
   * APPROVE PENDING USER: POST /admin/users/:id/approve or POST /api/admin/users/:id/approve
   * Activates a pending_verification user so they can sign in and dispatches approval email.
   */
  static async approveUser(req, res) {
    try {
      const targetId = req.params.id;
      const updatedUser = await User.updateAccountStatus(targetId, 'active');
      if (!updatedUser) {
        if (wantsHtml(req)) {
          return res.redirect(`/admin?error=${encodeURIComponent('Onaylanacak kullanıcı bulunamadı.')}`);
        }
        return res.status(404).json({ error: 'User not found' });
      }

      const protocol = req.protocol || 'http';
      const host = (typeof req.get === 'function' && req.get('host')) || `localhost:${process.env.PORT || 3000}`;
      const loginUrl = `${protocol}://${host}/login`;
      await mailService.sendAccountStatusEmail(updatedUser, 'active', loginUrl).catch(() => {});

      if (wantsHtml(req)) {
        return res.redirect(`/admin?approved=1&userId=${updatedUser.id}`);
      }
      return res.status(200).json({
        message: 'User approved successfully',
        user: updatedUser
      });
    } catch (error) {
      return sendServerError(req, res, error, {
        operation: 'Admin user approval',
        backHref: '/admin',
        backLabel: '← Admin Paneline Dön'
      });
    }
  }

  /**
   * REJECT PENDING USER: POST /admin/users/:id/reject or POST /api/admin/users/:id/reject
   * Rejects and removes a pending registration request.
   */
  static async rejectUser(req, res) {
    try {
      const targetId = req.params.id;
      const deletedUser = await User.delete(targetId);
      if (!deletedUser) {
        if (wantsHtml(req)) {
          return res.redirect(`/admin?error=${encodeURIComponent('Reddedilecek kullanıcı bulunamadı.')}`);
        }
        return res.status(404).json({ error: 'User not found' });
      }

      if (wantsHtml(req)) {
        return res.redirect(`/admin?rejected=1&userId=${deletedUser.id}`);
      }
      return res.status(200).json({
        message: 'Pending registration rejected and removed',
        user: deletedUser
      });
    } catch (error) {
      return sendServerError(req, res, error, {
        operation: 'Admin user rejection',
        backHref: '/admin',
        backLabel: '← Admin Paneline Dön'
      });
    }
  }

  /**
   * ASSIGN ROLE: POST /admin/users/:id/role or PATCH /api/admin/users/:id/role
   */
  static async updateUserRole(req, res) {
    try {
      const targetId = req.params.id;
      const targetRole = req.body?.role;

      if (!targetRole || !User.VALID_USER_ROLES.includes(String(targetRole).toLowerCase())) {
        if (wantsHtml(req)) {
          return res.redirect(`/admin?error=${encodeURIComponent('Invalid role specified.')}`);
        }
        return res.status(400).json({ error: `Invalid role. Allowed: ${User.VALID_USER_ROLES.join(', ')}` });
      }

      const updatedUser = await User.assignRole(targetId, targetRole);
      if (!updatedUser) {
        if (wantsHtml(req)) {
          return res.redirect(`/admin?error=${encodeURIComponent('User not found.')}`);
        }
        return res.status(404).json({ error: 'User not found' });
      }

      if (wantsHtml(req)) {
        return res.redirect(`/admin?roleUpdated=1&userId=${targetId}`);
      }

      return res.status(200).json({
        message: 'User role updated successfully',
        user: updatedUser
      });
    } catch (error) {
      return sendServerError(req, res, error, {
        operation: 'Assigning user role',
        backHref: '/admin',
        backLabel: '← Back to Admin Panel'
      });
    }
  }

  /**
   * UPDATE STATUS: POST /admin/users/:id/status or PATCH /api/admin/users/:id/status
   */
  static async updateUserStatus(req, res) {
    try {
      const targetId = req.params.id;
      const targetStatus = req.body?.status || req.body?.accountStatus;

      if (!targetStatus || !User.VALID_ACCOUNT_STATUSES.includes(String(targetStatus).toLowerCase())) {
        if (wantsHtml(req)) {
          return res.redirect(`/admin?error=${encodeURIComponent('Invalid account status specified.')}`);
        }
        return res.status(400).json({ error: `Invalid status. Allowed: ${User.VALID_ACCOUNT_STATUSES.join(', ')}` });
      }

      const updatedUser = await User.updateAccountStatus(targetId, targetStatus);
      if (!updatedUser) {
        if (wantsHtml(req)) {
          return res.redirect(`/admin?error=${encodeURIComponent('User not found.')}`);
        }
        return res.status(404).json({ error: 'User not found' });
      }

      if (wantsHtml(req)) {
        return res.redirect(`/admin?statusUpdated=1&userId=${targetId}`);
      }

      return res.status(200).json({
        message: 'User account status updated successfully',
        user: updatedUser
      });
    } catch (error) {
      return sendServerError(req, res, error, {
        operation: 'Updating user account status',
        backHref: '/admin',
        backLabel: '← Back to Admin Panel'
      });
    }
  }

  /**
   * DELETE USER: POST /admin/users/:id/delete or DELETE /api/admin/users/:id
   */
  static async deleteUser(req, res) {
    try {
      const deletedUser = await User.delete(req.params.id);
      if (!deletedUser) {
        if (wantsHtml(req)) {
          return res.redirect(`/admin?error=${encodeURIComponent('User not found.')}`);
        }
        return res.status(404).json({ error: 'User not found' });
      }

      if (wantsHtml(req)) {
        return res.redirect('/admin?userDeleted=1');
      }

      return res.status(200).json({
        message: 'User permanently deleted',
        deletedUser
      });
    } catch (error) {
      return sendServerError(req, res, error, {
        operation: 'Deleting user record',
        backHref: '/admin',
        backLabel: '← Back to Admin Panel'
      });
    }
  }

  /**
   * UPDATE JOB STATUS: POST /admin/jobs/:id/status
   */
  static async updateJobStatus(req, res) {
    try {
      const targetStatus = req.body?.status || 'Active';
      const updatedJob = await JobPosting.update(req.params.id, { status: targetStatus });
      if (!updatedJob) {
        if (wantsHtml(req)) {
          return res.redirect(`/admin?error=${encodeURIComponent('Job posting not found.')}`);
        }
        return res.status(404).json({ error: 'Job posting not found' });
      }

      if (wantsHtml(req)) {
        return res.redirect('/admin?jobStatusUpdated=1');
      }

      return res.status(200).json({
        message: 'Job status updated',
        job: updatedJob
      });
    } catch (error) {
      return sendServerError(req, res, error, {
        operation: 'Updating job status',
        backHref: '/admin',
        backLabel: '← Back to Admin Panel'
      });
    }
  }

  /**
   * DELETE JOB: POST /admin/jobs/:id/delete
   */
  static async deleteJob(req, res) {
    try {
      const deletedJob = await JobPosting.delete(req.params.id);
      if (!deletedJob) {
        if (wantsHtml(req)) {
          return res.redirect(`/admin?error=${encodeURIComponent('Job posting not found.')}`);
        }
        return res.status(404).json({ error: 'Job posting not found' });
      }

      if (wantsHtml(req)) {
        return res.redirect('/admin?jobDeleted=1');
      }

      return res.status(200).json({
        message: 'Job posting deleted',
        deletedJob
      });
    } catch (error) {
      return sendServerError(req, res, error, {
        operation: 'Deleting job posting',
        backHref: '/admin',
        backLabel: '← Back to Admin Panel'
      });
    }
  }

  /**
   * DELETE ANNOUNCEMENT: POST /admin/announcements/:id/delete
   */
  static async deleteAnnouncement(req, res) {
    try {
      const deleted = await Announcement.delete(req.params.id);
      if (!deleted) {
        if (wantsHtml(req)) {
          return res.redirect(`/admin?error=${encodeURIComponent('Announcement not found.')}`);
        }
        return res.status(404).json({ error: 'Announcement not found' });
      }

      if (wantsHtml(req)) {
        return res.redirect('/admin?announcementDeleted=1');
      }

      return res.status(200).json({
        message: 'Announcement deleted',
        deleted
      });
    } catch (error) {
      return sendServerError(req, res, error, {
        operation: 'Deleting announcement',
        backHref: '/admin',
        backLabel: '← Back to Admin Panel'
      });
    }
  }

  /**
   * DIRECT DATA MANIPULATION: POST /admin/manipulate or POST /api/admin/manipulate
   * Fast administration endpoint allowing direct property mutations across entities.
   */
  static async manipulate(req, res) {
    try {
      const entity = String(req.body?.entity || 'user').toLowerCase();
      const id = req.body?.id;
      const field = String(req.body?.field || '').trim();
      const rawValue = req.body?.value;

      if (!id || !field) {
        const errorMsg = 'Target ID and Field name are required for data manipulation.';
        if (wantsHtml(req)) {
          return res.redirect(`/admin?error=${encodeURIComponent(errorMsg)}`);
        }
        return res.status(400).json({ error: errorMsg });
      }

      let mutatedResult = null;

      if (entity === 'user') {
        if (field === 'role') {
          mutatedResult = await User.assignRole(id, rawValue);
        } else if (field === 'status' || field === 'accountStatus') {
          mutatedResult = await User.updateAccountStatus(id, rawValue);
        } else {
          mutatedResult = await User.update(id, { [field]: rawValue });
        }
      } else if (entity === 'job') {
        mutatedResult = await JobPosting.update(id, { [field]: rawValue });
      } else if (entity === 'announcement') {
        mutatedResult = await Announcement.update(id, { [field]: rawValue });
      } else {
        const errorMsg = `Unknown entity '${entity}'. Supported: user, job, announcement.`;
        if (wantsHtml(req)) {
          return res.redirect(`/admin?error=${encodeURIComponent(errorMsg)}`);
        }
        return res.status(400).json({ error: errorMsg });
      }

      if (!mutatedResult) {
        const notFoundMsg = `Record #${id} of type '${entity}' could not be found to manipulate.`;
        if (wantsHtml(req)) {
          return res.redirect(`/admin?error=${encodeURIComponent(notFoundMsg)}`);
        }
        return res.status(404).json({ error: notFoundMsg });
      }

      if (wantsHtml(req)) {
        return res.redirect('/admin?manipulated=1');
      }

      return res.status(200).json({
        message: 'Data manipulation completed successfully',
        entity,
        id,
        field,
        value: rawValue,
        result: mutatedResult
      });
    } catch (error) {
      return sendServerError(req, res, error, {
        operation: 'Admin direct data manipulation',
        backHref: '/admin',
        backLabel: '← Back to Admin Panel'
      });
    }
  }

  /**
   * SEND TEST EMAIL: POST /admin/mail/test or POST /api/admin/mail/test
   * Dispatches a live test email through MailService (MailtrapProvider / MockMailProvider)
   * directly from the Administration Console for verification.
   */
  static async sendTestMail(req, res) {
    try {
      const to = String(req.body?.to || '').trim();
      const templateType = String(req.body?.templateType || 'welcome').trim().toLowerCase();
      const subject = String(req.body?.subject || '').trim();
      const customMessage = String(req.body?.message || '').trim();

      if (!to || !to.includes('@')) {
        const errMsg = 'Lütfen geçerli bir alıcı e-posta adresi giriniz.';
        if (wantsHtml(req)) {
          return res.redirect(`/admin?error=${encodeURIComponent(errMsg)}`);
        }
        return res.status(400).json({ error: errMsg });
      }

      let result;
      if (templateType === 'welcome') {
        result = await mailService.sendWelcomeEmail({
          name: req.body?.recipientName || req.user?.name || 'İstanbul Üniversitesi Üyesi',
          email: to,
          role: req.user?.role || 'admin'
        });
      } else {
        const finalSubject = subject || 'İstanbul Üniversitesi Mezun Takip Sistemi — Admin Panel Test E-postası';
        const finalText = customMessage || 'Bu e-posta İstanbul Üniversitesi Mezun Takip Sistemi Admin Paneli üzerinden Mailtrap entegrasyon testi amacıyla gönderilmiştir.';
        const html = mailService.renderInstitutionalLayout({
          title: finalSubject,
          bodyHtml: `<p>${finalText.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>')}</p>`
        });
        result = await mailService.sendMail({
          to,
          subject: finalSubject,
          text: finalText,
          html,
          category: 'admin_test'
        });
      }

      if (!result.success) {
        const errMsg = result.error || 'E-posta gönderimi başarısız oldu.';
        if (wantsHtml(req)) {
          return res.redirect(`/admin?error=${encodeURIComponent(errMsg)}`);
        }
        return res.status(502).json({ error: errMsg, details: result });
      }

      const msgId = Array.isArray(result.messageIds) && result.messageIds.length > 0 ? result.messageIds[0] : '';
      const providerLabel = result.mode ? `${result.provider} (${result.mode})` : result.provider;

      if (wantsHtml(req)) {
        return res.redirect(
          `/admin?mailSent=1&mailTo=${encodeURIComponent(to)}&mailMsgId=${encodeURIComponent(msgId)}&mailProvider=${encodeURIComponent(providerLabel)}`
        );
      }

      return res.status(200).json({
        message: 'Test email dispatched successfully',
        result
      });
    } catch (error) {
      return sendServerError(req, res, error, {
        operation: 'Admin mail test dispatch',
        backHref: '/admin',
        backLabel: '← Back to Admin Panel'
      });
    }
  }

  /**
   * TEST STORAGE UPLOAD: POST /admin/storage/test or POST /api/admin/storage/test
   * Uploads a test image/PDF (Data URI or remote URL) via StorageService (Cloudinary / Mock).
   */
  static async testStorageUpload(req, res) {
    try {
      const filePayload = String(req.body?.fileData || req.body?.fileUrl || req.body?.file || '').trim();
      const folder = String(req.body?.folder || 'alumni-portal/admin-test').trim();

      if (!filePayload) {
        const errMsg = 'Lütfen yüklenecek bir dosya seçiniz veya geçerli bir görsel URL giriniz.';
        if (wantsHtml(req)) {
          return res.redirect(`/admin?error=${encodeURIComponent(errMsg)}`);
        }
        return res.status(400).json({ error: errMsg });
      }

      const result = await storageService.uploadFile({
        file: filePayload,
        folder,
        resourceType: 'auto'
      });

      if (!result.success) {
        const errMsg = result.error || 'Dosya yükleme başarısız oldu.';
        if (wantsHtml(req)) {
          return res.redirect(`/admin?error=${encodeURIComponent(errMsg)}`);
        }
        return res.status(502).json({ error: errMsg, details: result });
      }

      if (wantsHtml(req)) {
        return res.redirect(
          `/admin?storageUploaded=1&fileUrl=${encodeURIComponent(result.url || '')}&storageProvider=${encodeURIComponent(result.provider || 'cloudinary')}`
        );
      }

      return res.status(200).json({
        message: 'Test file uploaded successfully',
        result
      });
    } catch (error) {
      return sendServerError(req, res, error, {
        operation: 'Admin storage test upload',
        backHref: '/admin',
        backLabel: '← Back to Admin Panel'
      });
    }
  }

  /**
   * SYNC EXTERNAL JOBS: POST /admin/jobs/sync or POST /api/admin/jobs/sync
   * Fetches live external job postings from Remotive/Arbeitnow via JobFeedService
   * and imports them into the local JobPosting model.
   */
  static async syncExternalJobs(req, res) {
    try {
      const search = String(req.body?.search || '').trim();
      const limit = Math.min(Math.max(Number(req.body?.limit) || 3, 1), 10);
      const feedResult = await jobFeedService.getLiveJobs({ search, limit, bypassCache: true });

      if (!feedResult.success || !Array.isArray(feedResult.jobs) || feedResult.jobs.length === 0) {
        const errMsg = feedResult.error || 'Harici iş ilanı kaynağından kayıt alınamadı.';
        if (wantsHtml(req)) {
          return res.redirect(`/admin?error=${encodeURIComponent(errMsg)}`);
        }
        return res.status(502).json({ error: errMsg });
      }

      const imported = [];
      const posterId = req.user?.id || req.user?.userId || 1;
      for (const extJob of feedResult.jobs) {
        const created = await JobPosting.create({
          title: extJob.title,
          company: extJob.company,
          location: extJob.location,
          jobType: ['Full-time', 'Part-time', 'Remote', 'Internship', 'Contract'].includes(extJob.jobType)
            ? extJob.jobType
            : 'Remote',
          description: `${extJob.description || extJob.title}\n\nKaynak Bağlantısı: ${extJob.url}`,
          requirements: `Harici İlan Kaynağı: ${extJob.source} | Başvuru URL: ${extJob.url}`,
          salary: extJob.salary || 'Competitive',
          contactEmail: 'kariyer@istanbul.edu.tr',
          postedBy: posterId,
          status: 'Active'
        });
        imported.push(created);
      }

      if (wantsHtml(req)) {
        return res.redirect(
          `/admin?jobsSynced=1&syncedCount=${imported.length}&feedProvider=${encodeURIComponent(feedResult.provider)}`
        );
      }

      return res.status(201).json({
        message: 'External jobs synchronized successfully',
        provider: feedResult.provider,
        count: imported.length,
        jobs: imported
      });
    } catch (error) {
      return sendServerError(req, res, error, {
        operation: 'Admin external jobs sync',
        backHref: '/admin',
        backLabel: '← Back to Admin Panel'
      });
    }
  }
}

module.exports = AdminController;
