/**
 * portal.js
 * Istanbul University Alumni Information System (İÜ Mezun Bilgi Sistemi)
 * Central Client-Side Engine for Theme (Dark/Light) and Language (TR/EN) Internationalization.
 */

(function () {
  'use strict';

  // =========================================================================
  // 1. I18N TRANSLATION DICTIONARY (TURKISH <-> ENGLISH)
  // =========================================================================
  const i18n = {
    tr: {
      // General & Brand
      'brand.university': 'T.C. İSTANBUL ÜNİVERSİTESİ',
      'brand.system': 'Mezun Takip ve İletişim Sistemi',
      'brand.sub': 'Öğrenci ve Mezun Bilgi İşlem Daire Başkanlığı',
      'status.active': 'Sistem Aktif',
      'status.welcome': 'Hoş geldiniz,',
      'btn.signout': 'Oturumu Kapat',
      'btn.signin': 'Giriş Yap',
      'btn.register': 'Kayıt Ol',
      'btn.save': 'Kaydet',
      'btn.update': 'Güncelle',
      'btn.cancel': 'İptal / Vazgeç',
      'btn.back': 'Geri Dön',
      'btn.edit': 'Düzenle',
      'btn.delete': 'Sil',
      'btn.apply': 'Başvuruda Bulun',
      'btn.quickapply': 'Hızlı Başvuru Yap',
      'btn.filter': 'Filtrele',
      'btn.reset': 'Sıfırla',
      'btn.search': 'Sorgula',
      'btn.details': 'Detayları İncele',
      'btn.close': 'Kapat',

      // Navigation
      'nav.home': 'Ana Sayfa',
      'nav.directory': 'Mezun Rehberi',
      'nav.jobs': 'Kariyer Olanakları',
      'nav.applications': 'Başvuru Süreçleri',
      'nav.announcements': 'Duyurular',
      'nav.profile': 'Profil ve Çalışma Alanı',
      'nav.admin': 'Yönetim Paneli',
      'nav.about': 'Hakkında ve Mevzuat',
      'nav.my_jobs': 'Yayınlanan İlanlarım',
      'nav.my_apps': 'Başvurularım',
      'nav.post_job': 'Yeni İlan Bildirimi',
      'nav.talent_pool': 'Mezun Yetenek Havuzu',
      'nav.mentors': 'Rehber ve Akademik Mentorlar',

      // Roles
      'role.admin': 'Sistem Yöneticisi',
      'role.moderator': 'Denetmen / Moderatör',
      'role.employer': 'Kurum / İşveren Temsilcisi',
      'role.student': 'Öğrenci',
      'role.alumni': 'Mezun',
      'role.verified_mentor': 'Doğrulanmış Mentor',

      // Form Labels & Inputs
      'form.fullname': 'Adı ve Soyadı',
      'form.email': 'Kurumsal / Kişisel E-posta Adresi',
      'form.password': 'Sistem Şifresi',
      'form.confirm_password': 'Şifre Doğrulama',
      'form.current_password': 'Mevcut Şifre',
      'form.new_password': 'Yeni Şifre',
      'form.department': 'Fakülte / Bölüm',
      'form.graduation_year': 'Mezuniyet Yılı',
      'form.student_number': 'Öğrenci / Sicil Numarası',
      'form.title': 'Unvan / Görev Pozisyonu',
      'form.company': 'Kurum / Kuruluş Adı',
      'form.linkedin': 'LinkedIn / Özgeçmiş Bağlantısı',
      'form.is_mentor': 'Gönüllü Mentorluk Programına Katılmak İstiyorum',
      'form.job_title': 'İstihdam / Pozisyon Başlığı',
      'form.job_location': 'Çalışma Lokasyonu (İl / İlçe veya Uzaktan)',
      'form.job_type': 'Çalışma Esası',
      'form.job_salary': 'Öngörülen Ücret / Maaş Aralığı',
      'form.job_deadline': 'Son Başvuru Tarihi',
      'form.contact_email': 'Yetkili İletişim E-postası',
      'form.job_description': 'Görev Tanımı ve Pozisyon Detayları',
      'form.job_requirements': 'Aranan Asgari Nitelik ve Yeterlilikler',
      'form.job_status': 'İlan Yayım Durumu',
      'form.ann_title': 'Duyuru ve Bildiri Başlığı',
      'form.ann_category': 'Duyuru Kategorisi',
      'form.ann_author': 'Yayımlayan Birim / Yetkili',
      'form.ann_content': 'Duyuru Resmi Metni',
      'form.app_resume': 'Özgeçmiş Belgesi Bağlantısı (PDF / URL)',
      'form.app_note': 'Aday Başvuru Notu / Ön Yazı',
      'form.app_status': 'Aday Başvuru Değerlendirme Durumu',
      'form.remember_me': 'Oturumumu bu cihazda 30 gün boyunca hatırla',

      // Placeholders
      'ph.search_general': 'İsim, fakülte, bölüm, mezuniyet yılı veya anahtar kelime ile sorgulayınız...',
      'ph.search_jobs': 'Pozisyon unvanı, kurum adı veya lokasyon ile filtreleyiniz...',
      'ph.search_announcements': 'Duyuru başlığı, yayımlayan birim veya metin içeriği ile sorgulayınız...',
      'ph.search_applications': 'Aday adı, pozisyon başlığı veya kurum bilgisi ile arayınız...',
      'ph.fullname': 'Örn: Prof. Dr. Ahmet Yılmaz veya Ayşe Demir',
      'ph.email': 'ad.soyad@istanbul.edu.tr veya ornek@alumni.edu',
      'ph.password': 'Asgari 8 karakterli güvenli şifre',
      'ph.student_number': 'Örn: 040120001',
      'ph.title': 'Örn: Kıdemli Yazılım Mühendisi / Hukuk Müşaviri',
      'ph.company': 'Örn: Türkiye Bilimsel ve Teknolojik Araştırma Kurumu',
      'ph.linkedin': 'https://linkedin.com/in/profil-baglantisi',
      'ph.job_title': 'Örn: Sistem Güvenlik Uzmanı',
      'ph.job_location': 'Örn: İstanbul (Hibrit) veya Uzaktan (Remote)',
      'ph.job_salary': 'Örn: ₺85.000 / Ay',
      'ph.job_description': 'İlgili pozisyonun kurumsal gereksinimleri ve iş tanımı...',
      'ph.job_requirements': 'Adayda aranan tecrübe, teknik yetkinlik ve yabancı dil koşulları...',
      'ph.ann_title': 'Örn: 2026 Yılı Akademik Mezunlar Buluşması ve Sempozyumu',
      'ph.ann_author': 'Örn: Rektörlük Mezunlar Ofisi Koordinatörlüğü',
      'ph.ann_content': 'Duyuruya ilişkin resmi bilgilendirme metnini giriniz...',
      'ph.app_resume': 'https://ornek.com/ozgecmis.pdf',
      'ph.app_note': 'Pozisyona yönelik akademik ve mesleki motivasyonunuzu açıklayınız...',

      // Table Headers
      'th.id': 'Sıra No',
      'th.name': 'Adı Soyadı',
      'th.department': 'Fakülte / Bölüm',
      'th.cohort': 'Mezuniyet Yılı',
      'th.email': 'İletişim Adresi',
      'th.role': 'Kullanıcı Rolü',
      'th.status': 'Durum',
      'th.actions': 'İşlemler',
      'th.company': 'Kurum',
      'th.location': 'Lokasyon',
      'th.job_type': 'Çalışma Türü',
      'th.salary': 'Maaş Bilgisi',
      'th.deadline': 'Son Tarih',
      'th.category': 'Kategori',
      'th.author': 'Birim / Yetkili',
      'th.date': 'Yayım Tarihi',
      'th.candidate': 'Aday Adı',
      'th.position': 'Başvurulan Pozisyon',
      'th.applied_at': 'Başvuru Tarihi',

      // Dashboard & Metric Cards
      'card.total_alumni': 'Kayıtlı Mezun Sayısı',
      'card.active_jobs': 'Aktif İstihdam Olanakları',
      'card.announcements': 'Kurumsal Duyurular',
      'card.total_applications': 'Toplam Başvuru Dosyaları',
      'card.submitted_apps': 'Yeni İletilen Başvurular',
      'card.reviewing_apps': 'Değerlendirme Aşamasında',
      'card.interview_apps': 'Mülakat Sürecinde',
      'card.accepted_apps': 'Kabul Edilen Başvurular',

      // Theme Tooltips
      'tool.theme_dark': 'Koyu Temaya Geç',
      'tool.theme_light': 'Aydınlık Temaya Geç',
      'tool.lang_switch': 'Switch to English'
    },
    en: {
      // General & Brand
      'brand.university': 'REPUBLIC OF TÜRKİYE ISTANBUL UNIVERSITY',
      'brand.system': 'Alumni Tracking & Information System',
      'brand.sub': 'Department of Student & Alumni Information Technologies',
      'status.active': 'System Active',
      'status.welcome': 'Welcome,',
      'btn.signout': 'Sign Out',
      'btn.signin': 'Sign In',
      'btn.register': 'Register',
      'btn.save': 'Save',
      'btn.update': 'Update',
      'btn.cancel': 'Cancel',
      'btn.back': 'Go Back',
      'btn.edit': 'Edit',
      'btn.delete': 'Delete',
      'btn.apply': 'Submit Application',
      'btn.quickapply': 'Quick Apply',
      'btn.filter': 'Filter',
      'btn.reset': 'Reset',
      'btn.search': 'Query / Search',
      'btn.details': 'View Details',
      'btn.close': 'Close',

      // Navigation
      'nav.home': 'Home',
      'nav.directory': 'Alumni Directory',
      'nav.jobs': 'Career Opportunities',
      'nav.applications': 'Applications',
      'nav.announcements': 'Announcements',
      'nav.profile': 'Profile & Workspace',
      'nav.admin': 'Administration Panel',
      'nav.about': 'About & Governance',
      'nav.my_jobs': 'Published Listings',
      'nav.my_apps': 'My Applications',
      'nav.post_job': 'Post New Job',
      'nav.talent_pool': 'Alumni Talent Pool',
      'nav.mentors': 'Academic Mentors Directory',

      // Roles
      'role.admin': 'System Administrator',
      'role.moderator': 'Compliance Moderator',
      'role.employer': 'Institutional Employer',
      'role.student': 'Student',
      'role.alumni': 'Alumni',
      'role.verified_mentor': 'Verified Mentor',

      // Form Labels & Inputs
      'form.fullname': 'Full Name',
      'form.email': 'Official / Personal Email Address',
      'form.password': 'System Password',
      'form.confirm_password': 'Confirm Password',
      'form.current_password': 'Current Password',
      'form.new_password': 'New Password',
      'form.department': 'Faculty / Department',
      'form.graduation_year': 'Graduation Year',
      'form.student_number': 'Student / Registry ID',
      'form.title': 'Professional Title / Role',
      'form.company': 'Company / Institution',
      'form.linkedin': 'LinkedIn / Portfolio URL',
      'form.is_mentor': 'I wish to participate in the voluntary mentorship program',
      'form.job_title': 'Position Title',
      'form.job_location': 'Workplace Location (City or Remote)',
      'form.job_type': 'Employment Type',
      'form.job_salary': 'Compensation / Salary Range',
      'form.job_deadline': 'Application Deadline',
      'form.contact_email': 'Authorized Contact Email',
      'form.job_description': 'Role Description & Responsibilities',
      'form.job_requirements': 'Minimum Required Qualifications',
      'form.job_status': 'Listing Publication Status',
      'form.ann_title': 'Announcement Title',
      'form.ann_category': 'Announcement Category',
      'form.ann_author': 'Publishing Unit / Author',
      'form.ann_content': 'Official Bulletin Content',
      'form.app_resume': 'Resume Document Link (PDF / URL)',
      'form.app_note': 'Candidate Pitch / Cover Note',
      'form.app_status': 'Candidate Review Status',
      'form.remember_me': 'Remember my session on this device for 30 days',

      // Placeholders
      'ph.search_general': 'Search by name, faculty, department, graduation year, or keyword...',
      'ph.search_jobs': 'Filter by position title, company name, or location...',
      'ph.search_announcements': 'Query by announcement title, department, or content...',
      'ph.search_applications': 'Search by candidate name, target role, or company...',
      'ph.fullname': 'e.g. Prof. Dr. Ahmet Yilmaz or Ayse Demir',
      'ph.email': 'name.surname@istanbul.edu.tr or user@alumni.edu',
      'ph.password': 'Minimum 8-character secure password',
      'ph.student_number': 'e.g. 040120001',
      'ph.title': 'e.g. Senior Software Engineer / Legal Counsel',
      'ph.company': 'e.g. Scientific and Technological Research Council',
      'ph.linkedin': 'https://linkedin.com/in/profile-url',
      'ph.job_title': 'e.g. Security Systems Specialist',
      'ph.job_location': 'e.g. Istanbul (Hybrid) or Remote',
      'ph.job_salary': 'e.g. ₺85,000 / Month',
      'ph.job_description': 'Official role description and institutional requirements...',
      'ph.job_requirements': 'Required experience, technological stack, and language proficiencies...',
      'ph.ann_title': 'e.g. 2026 Academic Homecoming Gala and Symposium',
      'ph.ann_author': 'e.g. Rectorate Alumni Office Directorate',
      'ph.ann_content': 'Enter the official bulletin text and details...',
      'ph.app_resume': 'https://example.com/resume.pdf',
      'ph.app_note': 'Detail your academic and professional motivation for this role...',

      // Table Headers
      'th.id': 'Record ID',
      'th.name': 'Full Name',
      'th.department': 'Faculty / Department',
      'th.cohort': 'Cohort Year',
      'th.email': 'Email Address',
      'th.role': 'System Role',
      'th.status': 'Account Status',
      'th.actions': 'Actions',
      'th.company': 'Institution',
      'th.location': 'Location',
      'th.job_type': 'Work Type',
      'th.salary': 'Salary',
      'th.deadline': 'Deadline',
      'th.category': 'Category',
      'th.author': 'Department',
      'th.date': 'Publish Date',
      'th.candidate': 'Candidate Name',
      'th.position': 'Target Role',
      'th.applied_at': 'Submission Date',

      // Dashboard & Metric Cards
      'card.total_alumni': 'Registered Alumni Roster',
      'card.active_jobs': 'Active Employment Postings',
      'card.announcements': 'Institutional Bulletins',
      'card.total_applications': 'Total Application Dossiers',
      'card.submitted_apps': 'Newly Submitted Applications',
      'card.reviewing_apps': 'Under Committee Review',
      'card.interview_apps': 'Interview Stage',
      'card.accepted_apps': 'Accepted Applications',

      // Theme Tooltips
      'tool.theme_dark': 'Switch to Dark Mode',
      'tool.theme_light': 'Switch to Light Mode',
      'tool.lang_switch': 'Türkçe Dil Seçeneğine Geç'
    }
  };

  // Bidirectional fallback mapping for common text fragments
  const phraseMapTrToEn = [
    [/^Ana Sayfa$/i, 'Home'],
    [/^Mezun Rehberi$/i, 'Alumni Directory'],
    [/^Kariyer Olanakları$/i, 'Career Opportunities'],
    [/^Kariyer Kapısı$/i, 'Job Board'],
    [/^Duyurular$/i, 'Announcements'],
    [/^Başvurular$/i, 'Applications'],
    [/^Başvuru Süreçleri$/i, 'Applications'],
    [/^Profilim$/i, 'My Profile'],
    [/^Profil ve Çalışma Alanı$/i, 'Profile & Workspace'],
    [/^Yönetim Paneli$/i, 'Administration Panel'],
    [/^Admin Paneli$/i, 'Admin Panel'],
    [/^Giriş Yap$/i, 'Sign In'],
    [/^Kayıt Ol$/i, 'Register'],
    [/^Oturumu Kapat$/i, 'Sign Out'],
    [/^Çıkış Yap$/i, 'Sign Out'],
    [/^Hakkında$/i, 'About This Project'],
    [/^Kaydet$/i, 'Save'],
    [/^Güncelle$/i, 'Update'],
    [/^İptal$/i, 'Cancel'],
    [/^Geri Dön$/i, 'Go Back'],
    [/^Filtrele$/i, 'Filter'],
    [/^Sıfırla$/i, 'Reset'],
    [/^Düzenle$/i, 'Edit'],
    [/^Sil$/i, 'Delete'],
    [/^İncele$/i, 'Review'],
    [/^Detay$/i, 'Detail'],
    [/^Adaylar & Başvurular$/i, 'Candidates & Applications'],
    [/^İlan Ver$/i, 'Post Opportunity'],
    [/^İlanlarım$/i, 'My Job Postings'],
    [/^Başvurularım$/i, 'My Applications'],
    [/^Rehber & Mentorlar$/i, 'Mentors Directory'],
    [/^Yetenek Havuzu \(Alumni\)$/i, 'Talent Pool (Alumni)'],
    [/^Sistem Aktif$/i, 'System Active'],
    [/^Hoş geldiniz/i, 'Welcome'],
    [/^Mezun ve Akademik Ağ Listesi/i, 'Alumni Directory & Academic Network'],
    [/^Doğrulanmış Mezun Kayıt Formu/i, 'Alumni Enrollment Form'],
    [/^Açık Pozisyonlar ve Kariyer Kapısı/i, 'Job Postings & Career Opportunities'],
    [/^Yeni Kariyer İlanı Yayınla/i, 'Publish New Career Opportunity'],
    [/^Kampüs ve Mezuniyet Duyuruları/i, 'Announcements Management'],
    [/^Yeni Duyuru Yayınla/i, 'Publish New Announcement'],
    [/^Aday ve İş Başvuru Takip Sistemi/i, 'Job Applications & Candidate Submissions'],
    [/^Doğrudan Başvuru Formu/i, 'Candidate Direct Application Form'],
    [/^Hızlı Doğrudan Veri Manipülasyon Aracı/i, 'Fast Direct Data Manipulation'],
    [/^Üye Giriş Portalı/i, 'Member Portal Login'],
    [/^Hızlı Demo Girişi/i, 'Quick Demo Sign-In'],
    [/^İstanbul Üniversitesi Akademik Ağına Katılın/i, 'Register for the Istanbul University Network'],
    [/^Doğrulanmış Mentor/i, 'Verified Mentor']
  ];

  const phraseMapEnToTr = phraseMapTrToEn.map(([regex, enStr]) => {
    // Reverse matching
    const trStr = regex.source.replace(/^\^|\$$/g, '').replace(/\\/g, '');
    return [new RegExp(`^${enStr}$`, 'i'), trStr];
  });

  // =========================================================================
  // 2. THEME CONTROLLER (DARK / LIGHT)
  // =========================================================================
  function getPreferredTheme() {
    const saved = localStorage.getItem('alumni_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('alumni_theme', theme);

    const moonIcon = document.getElementById('themeIconMoon');
    const sunIcon = document.getElementById('themeIconSun');
    const themeBtn = document.getElementById('themeToggleBtn');

    if (moonIcon && sunIcon) {
      if (theme === 'dark') {
        moonIcon.style.display = 'none';
        sunIcon.style.display = 'inline-block';
      } else {
        moonIcon.style.display = 'inline-block';
        sunIcon.style.display = 'none';
      }
    }

    if (themeBtn) {
      const currentLang = getPreferredLanguage();
      const titleText = theme === 'dark' ? i18n[currentLang]['tool.theme_light'] : i18n[currentLang]['tool.theme_dark'];
      themeBtn.setAttribute('title', titleText);
      themeBtn.setAttribute('aria-label', titleText);
    }
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  }

  // =========================================================================
  // 3. LANGUAGE CONTROLLER (TR / EN)
  // =========================================================================
  function getPreferredLanguage() {
    const saved = localStorage.getItem('alumni_lang');
    if (saved === 'tr' || saved === 'en') return saved;
    const navLang = (navigator.language || navigator.userLanguage || '').toLowerCase();
    return navLang.startsWith('tr') ? 'tr' : 'en';
  }

  function applyLanguage(lang) {
    document.documentElement.setAttribute('lang', lang);
    localStorage.setItem('alumni_lang', lang);

    const langBadge = document.getElementById('langIndicator');
    const langBtn = document.getElementById('langToggleBtn');

    if (langBadge) {
      // Shows the alternate language option or current
      langBadge.textContent = lang === 'tr' ? 'EN' : 'TR';
    }

    if (langBtn) {
      const titleText = lang === 'tr' ? 'Switch to English' : 'Türkçe Dil Seçeneğine Geç';
      langBtn.setAttribute('title', titleText);
      langBtn.setAttribute('aria-label', titleText);
    }

    // 1. Explicit data-i18n attributes
    const elementsWithI18n = document.querySelectorAll('[data-i18n]');
    elementsWithI18n.forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (key && i18n[lang] && i18n[lang][key]) {
        el.textContent = i18n[lang][key];
      }
    });

    // 2. Explicit data-i18n-placeholder attributes
    const inputsWithI18n = document.querySelectorAll('[data-i18n-placeholder]');
    inputsWithI18n.forEach(input => {
      const key = input.getAttribute('data-i18n-placeholder');
      if (key && i18n[lang] && i18n[lang][key]) {
        input.setAttribute('placeholder', i18n[lang][key]);
      }
    });

    // 3. Explicit data-i18n-title attributes
    const titlesWithI18n = document.querySelectorAll('[data-i18n-title]');
    titlesWithI18n.forEach(el => {
      const key = el.getAttribute('data-i18n-title');
      if (key && i18n[lang] && i18n[lang][key]) {
        el.setAttribute('title', i18n[lang][key]);
      }
    });

    // 4. Translate standard input fields based on input name/id/type
    translateInputPlaceholders(lang);

    // 5. Text node fallback translation for clean user experience
    translateKnownPhrases(lang);
  }

  function translateInputPlaceholders(lang) {
    const dict = i18n[lang];
    if (!dict) return;

    // Search input fields
    const searchInputs = document.querySelectorAll('input[type="text"][id*="search"], input[type="search"]');
    searchInputs.forEach(input => {
      if (input.id.includes('directory')) input.placeholder = dict['ph.search_general'];
      else if (input.id.includes('job')) input.placeholder = dict['ph.search_jobs'];
      else if (input.id.includes('ann')) input.placeholder = dict['ph.search_announcements'];
      else if (input.id.includes('app')) input.placeholder = dict['ph.search_applications'];
      else if (!input.placeholder || input.placeholder.length > 10) input.placeholder = dict['ph.search_general'];
    });

    // Standard named inputs
    const nameMap = {
      name: 'ph.fullname',
      email: 'ph.email',
      password: 'ph.password',
      confirmPassword: 'ph.password',
      currentPassword: 'ph.password',
      newPassword: 'ph.password',
      studentNumber: 'ph.student_number',
      title: 'ph.title',
      company: 'ph.company',
      linkedinUrl: 'ph.linkedin',
      portfolioUrl: 'ph.linkedin',
      location: 'ph.job_location',
      salary: 'ph.job_salary',
      contactEmail: 'ph.email',
      resumeUrl: 'ph.app_resume'
    };

    Object.entries(nameMap).forEach(([inputName, dictKey]) => {
      const inputs = document.querySelectorAll(`input[name="${inputName}"]`);
      inputs.forEach(input => {
        if (dict[dictKey]) input.placeholder = dict[dictKey];
      });
    });

    // Textareas
    const textareas = document.querySelectorAll('textarea');
    textareas.forEach(ta => {
      const n = (ta.getAttribute('name') || '').toLowerCase();
      if (n.includes('desc')) ta.placeholder = dict['ph.job_description'];
      else if (n.includes('req')) ta.placeholder = dict['ph.job_requirements'];
      else if (n.includes('content')) ta.placeholder = dict['ph.ann_content'];
      else if (n.includes('note') || n.includes('pitch')) ta.placeholder = dict['ph.app_note'];
    });
  }

  function translateKnownPhrases(lang) {
    const map = lang === 'en' ? phraseMapTrToEn : phraseMapEnToTr;

    // Target elements: buttons, links, labels, table headers, card titles
    const candidateNodes = document.querySelectorAll(
      '.nav-link, .btn, .card-title, .portal-action-title, .portal-action-desc, thead th, label, .tab-btn, .badge, .status-pill'
    );

    candidateNodes.forEach(node => {
      // Don't translate elements with specific IDs or sensitive test tokens
      if (node.children.length > 2) return;
      const original = (node.textContent || '').trim();
      for (const [pattern, replacement] of map) {
        if (pattern.test(original)) {
          // If node has child icons, replace only text
          if (node.children.length === 0) {
            node.textContent = replacement;
          } else {
            // Traverse child text nodes
            for (let i = 0; i < node.childNodes.length; i++) {
              const child = node.childNodes[i];
              if (child.nodeType === Node.TEXT_NODE && child.textContent.trim()) {
                child.textContent = ' ' + replacement;
                break;
              }
            }
          }
          break;
        }
      }
    });
  }

  function toggleLanguage() {
    const current = document.documentElement.getAttribute('lang') || 'tr';
    const next = current === 'tr' ? 'en' : 'tr';
    applyLanguage(next);
  }

  // =========================================================================
  // 4. ATTACH LISTENERS & INITIALIZE
  // =========================================================================
  function initHeaderControls() {
    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) {
      themeBtn.removeEventListener('click', toggleTheme);
      themeBtn.addEventListener('click', toggleTheme);
    }

    const langBtn = document.getElementById('langToggleBtn');
    if (langBtn) {
      langBtn.removeEventListener('click', toggleLanguage);
      langBtn.addEventListener('click', toggleLanguage);
    }

    // Sidebar Mobile Toggle
    const sidebarToggle = document.getElementById('sidebarToggleBtn');
    const sidebar = document.getElementById('appSidebar');
    if (sidebarToggle && sidebar) {
      sidebarToggle.addEventListener('click', function () {
        sidebar.classList.toggle('active');
        document.body.classList.toggle('sidebar-open');
      });
    }
  }

  // Self Initialization on DOMContentLoaded
  function init() {
    const initialTheme = getPreferredTheme();
    applyTheme(initialTheme);

    const initialLang = getPreferredLanguage();
    applyLanguage(initialLang);

    initHeaderControls();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Expose API to window for testing or programmatic manipulation
  window.AlumniPortal = {
    toggleTheme,
    toggleLanguage,
    applyTheme,
    applyLanguage,
    getTheme: () => document.documentElement.getAttribute('data-theme') || 'light',
    getLanguage: () => document.documentElement.getAttribute('lang') || 'tr'
  };
})();
