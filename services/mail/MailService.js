const fs = require('fs');
const path = require('path');
const { createMailProvider } = require('./providers');

const DEFAULT_FROM_NAME = 'İstanbul Üniversitesi Mezun Takip Sistemi';
const DEFAULT_FROM_EMAIL = 'hello@demomailtrap.co';
const MAIL_LOG_PATH = path.join(__dirname, '..', '..', 'logs', 'mail.logs');

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * MailService
 * Central Service Layer orchestrator for all outbound transactional and broadcast emails.
 * Decouples controllers and domain models from concrete third-party providers (e.g. Mailtrap).
 */
class MailService {
  /**
   * @param {Object} options
   * @param {Object} [options.provider] Concrete BaseMailProvider instance (defaults to createMailProvider())
   * @param {string} [options.fromName] Default sender display name
   * @param {string} [options.fromEmail] Default sender email address
   * @param {boolean} [options.enableAuditLog] Whether to append delivery logs to logs/mail.logs
   */
  constructor(options = {}) {
    this.provider = options.provider || createMailProvider(options);
    this.fromName = options.fromName || process.env.MAIL_FROM_NAME || DEFAULT_FROM_NAME;
    this.fromEmail = options.fromEmail || process.env.MAIL_FROM_ADDRESS || DEFAULT_FROM_EMAIL;
    this.enableAuditLog = options.enableAuditLog !== undefined
      ? Boolean(options.enableAuditLog)
      : process.env.NODE_ENV !== 'test';
  }

  /**
   * Dynamically swaps the active outbound provider at runtime.
   * @param {Object} provider
   */
  setProvider(provider) {
    if (!provider || typeof provider.send !== 'function') {
      throw new Error('MailService.setProvider requires a valid provider with a send() method.');
    }
    this.provider = provider;
  }

  getProvider() {
    return this.provider;
  }

  /**
   * Wraps email content in an official İstanbul Üniversitesi (AKSİS / ÖYS) HTML layout.
   * Zero informal emojis; formal state university typography.
   */
  renderInstitutionalLayout({ title, bodyHtml, actionLabel, actionUrl }) {
    const safeTitle = escapeHtml(title);
    const actionBlock = (actionLabel && actionUrl)
      ? `<div style="margin: 24px 0;">
           <a href="${escapeHtml(actionUrl)}" style="display:inline-block; background:#1D8CF8; color:#FFFFFF; text-decoration:none; font-weight:700; padding:11px 22px; border-radius:6px; font-size:14px;">${escapeHtml(actionLabel)}</a>
         </div>`
      : '';

    return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <title>${safeTitle}</title>
</head>
<body style="margin:0; padding:24px; background:#F4F6F9; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color:#1E293B;">
  <div style="max-width:600px; margin:0 auto; background:#FFFFFF; border:1px solid #E5E7EB; border-top:4px solid #F5B800; border-radius:10px; overflow:hidden;">
    <div style="padding:20px 28px; border-bottom:1px solid #E5E7EB; background:#FFFFFF;">
      <div style="font-size:12px; font-weight:700; color:#B45309; letter-spacing:0.04em;">T.C. İSTANBUL ÜNİVERSİTESİ &bull; 1453</div>
      <div style="font-size:18px; font-weight:800; color:#1E293B; margin-top:4px;">Mezun Takip Sistemi</div>
    </div>
    <div style="padding:28px; font-size:14px; line-height:1.65; color:#334155;">
      <h2 style="margin:0 0 14px; font-size:18px; color:#1E293B;">${safeTitle}</h2>
      ${bodyHtml}
      ${actionBlock}
    </div>
    <div style="padding:16px 28px; background:#F8FAFC; border-top:1px solid #E5E7EB; font-size:12px; color:#64748B;">
      Bu e-posta İstanbul Üniversitesi Mezun Takip Sistemi tarafından otomatik olarak gönderilmiştir. Lütfen bu iletiyi yanıtlamayınız.
    </div>
  </div>
</body>
</html>`;
  }

  /**
   * Appends a single-line delivery audit record to logs/mail.logs without ever throwing.
   */
  recordAuditLog(entry) {
    if (!this.enableAuditLog) return;
    try {
      const logDir = path.dirname(MAIL_LOG_PATH);
      if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
      }
      const line = `[${new Date().toISOString()}] provider=${entry.provider} | status=${entry.success ? 'SENT' : 'FAILED'} | category=${entry.category || 'general'} | to=${entry.to} | subject="${entry.subject}"${entry.error ? ` | error="${entry.error}"` : ''}\n`;
      fs.appendFileSync(MAIL_LOG_PATH, line, 'utf8');
    } catch {
      // Never block or crash callers if audit logging fails
    }
  }

  /**
   * Core dispatch method delegating to the configured outbound provider.
   * Never throws on provider failure; returns a structured result object.
   *
   * @param {Object} mailOptions
   * @returns {Promise<{ success: boolean, provider: string, messageIds?: Array<string>, error?: string, raw?: any }>}
   */
  async sendMail(mailOptions = {}) {
    const payload = {
      from: mailOptions.from || {
        email: this.fromEmail,
        name: this.fromName
      },
      to: mailOptions.to,
      cc: mailOptions.cc,
      bcc: mailOptions.bcc,
      subject: mailOptions.subject || 'İstanbul Üniversitesi Mezun Takip Sistemi Bildirimi',
      text: mailOptions.text || '',
      html: mailOptions.html || '',
      category: mailOptions.category || 'general'
    };

    try {
      const result = await this.provider.send(payload);
      const recipientsSummary = Array.isArray(payload.to)
        ? payload.to.map((r) => (typeof r === 'string' ? r : r.email)).join(',')
        : (typeof payload.to === 'string' ? payload.to : payload.to?.email || '');

      this.recordAuditLog({
        provider: result.provider || this.provider.name,
        success: Boolean(result.success),
        category: payload.category,
        to: recipientsSummary,
        subject: payload.subject,
        error: result.error
      });

      return result;
    } catch (err) {
      const failure = {
        success: false,
        provider: this.provider?.name || 'unknown',
        error: err.message
      };
      this.recordAuditLog({
        provider: failure.provider,
        success: false,
        category: payload.category,
        to: String(payload.to || ''),
        subject: payload.subject,
        error: failure.error
      });
      return failure;
    }
  }

  // ==========================================================
  // Institutional Domain Mail Helpers
  // ==========================================================

  async sendWelcomeEmail(user = {}, portalUrl = `${(process.env.APP_URL || 'http://localhost:3000').replace(/\/+$/, '')}/login`) {
    const name = user.name || 'Üyemiz';
    const isPending = String(user.accountStatus || '').toLowerCase() === 'pending_verification';
    const subject = isPending
      ? 'İstanbul Üniversitesi Mezun Takip Sistemi — Kayıt Başvurunuz Alındı'
      : 'İstanbul Üniversitesi Mezun Takip Sistemi — Kaydınız Oluşturuldu';
    const text = isPending
      ? `Sayın ${name},\n\nİstanbul Üniversitesi Mezun Takip Sistemi üyelik başvurunuz alınmıştır. Hesabınız Admin tarafından onaylandıktan sonra ${portalUrl} adresinden giriş yapabilirsiniz.`
      : `Sayın ${name},\n\nİstanbul Üniversitesi Mezun Takip Sistemi üyelik kaydınız başarıyla oluşturulmuştur. Sisteme giriş yapmak için ${portalUrl} adresini ziyaret edebilirsiniz.`;
    const bodyHtml = isPending
      ? `<p>Sayın <strong>${escapeHtml(name)}</strong>,</p>
        <p>İstanbul Üniversitesi Mezun Takip Sistemi üyelik başvurunuz başarıyla alınmıştır. Seçilen rol: <strong>${escapeHtml(user.role || 'alumni')}</strong>.</p>
        <p>Güvenlik politikamız gereği yeni üyelikler <strong>Admin onayına</strong> tabidir. Başvurunuz onaylandığında bilgilendirme e-postası alacak ve aşağıdaki bağlantıdan giriş yapabileceksiniz.</p>`
      : `<p>Sayın <strong>${escapeHtml(name)}</strong>,</p>
        <p>İstanbul Üniversitesi Mezun Takip Sistemi üyelik kaydınız başarıyla tamamlanmıştır. Hesap rolünüz: <strong>${escapeHtml(user.role || 'alumni')}</strong>.</p>
        <p>Kişisel profil alanınıza erişmek ve kariyer fırsatlarını incelemek için aşağıdaki bağlantıdan giriş yapabilirsiniz.</p>`;
    const html = this.renderInstitutionalLayout({
      title: 'Üyelik Kaydınız Oluşturuldu',
      bodyHtml,
      actionLabel: 'Giriş Sayfasına Git',
      actionUrl: portalUrl
    });

    return this.sendMail({
      to: { email: user.email, name },
      subject,
      text,
      html,
      category: 'welcome'
    });
  }

  async sendPasswordChangedEmail(user = {}) {
    const name = user.name || 'Üyemiz';
    const subject = 'Güvenlik Bildirimi — Hesap Parolanız Güncellendi';
    const text = `Sayın ${name},\n\nİstanbul Üniversitesi Mezun Takip Sistemi hesabınızın parolası güncellenmiştir. Bu işlem sizin bilginiz dışında gerçekleştiyse lütfen sistem yöneticisi ile iletişime geçiniz.`;
    const html = this.renderInstitutionalLayout({
      title: 'Hesap Parolanız Güncellendi',
      bodyHtml: `<p>Sayın <strong>${escapeHtml(name)}</strong>,</p>
        <p>Hesabınızın parolası başarıyla değiştirilmiştir.</p>
        <p>Bu değişiklik sizin tarafınızdan yapılmadıysa lütfen en kısa sürede sistem yöneticisi ile iletişime geçiniz.</p>`
    });

    return this.sendMail({
      to: { email: user.email, name },
      subject,
      text,
      html,
      category: 'security_password_changed'
    });
  }

  async sendPasswordResetEmail(user = {}, resetUrl = `${(process.env.APP_URL || 'http://localhost:3000').replace(/\/+$/, '')}/reset-password`) {
    const name = user.name || 'Üyemiz';
    const subject = 'İstanbul Üniversitesi Mezun Takip Sistemi — Parola Sıfırlama Talebi';
    const text = `Sayın ${name},\n\nHesabınız için bir parola sıfırlama talebi alınmıştır. Yeni parolanızı belirlemek için 15 dakika içinde aşağıdaki bağlantıyı kullanabilirsiniz:\n${resetUrl}\n\nBu talebi siz oluşturmadıysanız bu e-postayı dikkate almayınız.`;
    const html = this.renderInstitutionalLayout({
      title: 'Parola Sıfırlama Talebi',
      bodyHtml: `<p>Sayın <strong>${escapeHtml(name)}</strong>,</p>
        <p>İstanbul Üniversitesi Mezun Takip Sistemi hesabınız için bir parola sıfırlama talebi alınmıştır.</p>
        <p>Aşağıdaki bağlantıya tıklayarak yeni parolanızı oluşturabilirsiniz. Güvenliğiniz için bu bağlantı <strong>15 dakika</strong> boyunca geçerlidir.</p>
        <p style="font-size:12px; color:#64748B;">Eğer bu talebi siz oluşturmadıysanız hesabınız güvendedir; bu iletiyi dikkate almayabilirsiniz.</p>`,
      actionLabel: 'Parolamı Sıfırla',
      actionUrl: resetUrl
    });

    return this.sendMail({
      to: { email: user.email, name },
      subject,
      text,
      html,
      category: 'security_password_reset'
    });
  }

  async sendAccountStatusEmail(user = {}, newStatus = 'active', portalUrl = `${(process.env.APP_URL || 'http://localhost:3000').replace(/\/+$/, '')}/login`) {
    const name = user.name || 'Üyemiz';
    const statusLabels = {
      active: 'Aktif (Onaylandı)',
      pending_verification: 'Onay Bekliyor',
      suspended: 'Askıya Alındı',
      archived: 'Arşivlendi'
    };
    const statusTr = statusLabels[newStatus] || newStatus;
    const isApproved = newStatus === 'active';
    const subject = isApproved
      ? 'İstanbul Üniversitesi Mezun Takip Sistemi — Üyeliğiniz Onaylandı'
      : `Hesap Durumu Güncellemesi — ${statusTr}`;
    const text = isApproved
      ? `Sayın ${name},\n\nİstanbul Üniversitesi Mezun Takip Sistemi üyeliğiniz Admin tarafından onaylanmıştır. Artık ${portalUrl} adresinden giriş yapabilirsiniz.`
      : `Sayın ${name},\n\nİstanbul Üniversitesi Mezun Takip Sistemi hesap durumunuz "${statusTr}" olarak güncellenmiştir.`;
    const html = this.renderInstitutionalLayout({
      title: isApproved ? 'Üyeliğiniz Onaylandı' : 'Hesap Durumunuz Güncellendi',
      bodyHtml: isApproved
        ? `<p>Sayın <strong>${escapeHtml(name)}</strong>,</p>
          <p>İstanbul Üniversitesi Mezun Takip Sistemi üyelik başvurunuz <strong>Admin</strong> tarafından onaylanmıştır.</p>
          <p>Aşağıdaki bağlantıya tıklayarak hesabınıza giriş yapabilirsiniz.</p>`
        : `<p>Sayın <strong>${escapeHtml(name)}</strong>,</p>
          <p>Sistem yöneticisi tarafından hesap durumunuz <strong>${escapeHtml(statusTr)}</strong> olarak güncellenmiştir.</p>`,
      actionLabel: isApproved ? 'Sisteme Giriş Yap' : undefined,
      actionUrl: isApproved ? portalUrl : undefined
    });

    return this.sendMail({
      to: { email: user.email, name },
      subject,
      text,
      html,
      category: 'account_status'
    });
  }

  async sendApplicationReceivedEmail({ candidate = {}, job = {} }) {
    const name = candidate.name || 'Aday';
    const jobTitle = job.title || 'Pozisyon';
    const company = job.company || 'Kurum';
    const subject = `Başvurunuz Alındı — ${jobTitle} (${company})`;
    const text = `Sayın ${name},\n\n${company} bünyesindeki "${jobTitle}" pozisyonu için başvurunuz başarıyla alınmıştır.`;
    const html = this.renderInstitutionalLayout({
      title: 'Kariyer Başvurunuz Alındı',
      bodyHtml: `<p>Sayın <strong>${escapeHtml(name)}</strong>,</p>
        <p><strong>${escapeHtml(company)}</strong> bünyesindeki <strong>${escapeHtml(jobTitle)}</strong> ilanına yaptığınız başvuru sistemimize kaydedilmiştir.</p>
        <p>Başvuru durumunuzu profilinizdeki "Başvurularım" sekmesinden takip edebilirsiniz.</p>`
    });

    return this.sendMail({
      to: { email: candidate.email, name },
      subject,
      text,
      html,
      category: 'application_received'
    });
  }

  async sendApplicationStatusEmail({ candidate = {}, job = {}, status = 'Under Review' }) {
    const name = candidate.name || 'Aday';
    const jobTitle = job.title || 'Pozisyon';
    const company = job.company || 'Kurum';
    const subject = `Başvuru Durumu Güncellendi — ${jobTitle}`;
    const text = `Sayın ${name},\n\n${company} — ${jobTitle} başvurunuzun güncel durumu: ${status}.`;
    const html = this.renderInstitutionalLayout({
      title: 'Başvuru Değerlendirme Güncellemesi',
      bodyHtml: `<p>Sayın <strong>${escapeHtml(name)}</strong>,</p>
        <p><strong>${escapeHtml(company)}</strong> bünyesindeki <strong>${escapeHtml(jobTitle)}</strong> başvurunuzun güncel değerlendirme durumu: <strong>${escapeHtml(status)}</strong>.</p>`
    });

    return this.sendMail({
      to: { email: candidate.email, name },
      subject,
      text,
      html,
      category: 'application_status'
    });
  }

  async sendAnnouncementEmail({ recipients = [], announcement = {} }) {
    const title = announcement.title || 'Kurumsal Duyuru';
    const content = announcement.content || '';
    const subject = `İstanbul Üniversitesi Duyuru — ${title}`;
    const text = `${title}\n\n${content}`;
    const html = this.renderInstitutionalLayout({
      title,
      bodyHtml: `<p>${escapeHtml(content).replace(/\n/g, '<br>')}</p>`
    });

    return this.sendMail({
      to: recipients,
      subject,
      text,
      html,
      category: 'announcement'
    });
  }
}

// Default shared singleton instance configured from environment variables
const mailService = new MailService();

module.exports = mailService;
module.exports.MailService = MailService;
