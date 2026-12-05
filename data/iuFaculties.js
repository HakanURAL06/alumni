/**
 * Official Istanbul University (İstanbul Üniversitesi) Faculties & Departments Catalog
 * Used on Member Registration (/register) to prevent free-text typos and ensure standardized academic records.
 */
const IU_FACULTIES = [
  {
    faculty: 'Bilgisayar ve Bilişim Teknolojileri Fakültesi',
    departments: [
      'Bilgisayar Bilimleri',
      'Siber Güvenlik Mühendisliği',
      'Yapay Zekâ ve Veri Mühendisliği',
      'Yönetim Bilişim Sistemleri'
    ]
  },
  {
    faculty: 'Mühendislik Fakültesi',
    departments: [
      'Bilgisayar Mühendisliği',
      'Çevre Mühendisliği',
      'Deniz Ulaştırma İşletme Mühendisliği',
      'Elektrik-Elektronik Mühendisliği',
      'Endüstri Mühendisliği',
      'İnşaat Mühendisliği',
      'Jeofizik Mühendisliği',
      'Jeoloji Mühendisliği',
      'Kimya Mühendisliği',
      'Maden Mühendisliği',
      'Makine Mühendisliği',
      'Metalurji ve Malzeme Mühendisliği'
    ]
  },
  {
    faculty: 'Hukuk Fakültesi',
    departments: [
      'Hukuk',
      'Hukuk (İkinci Öğretim)',
      'Hukuk (UOLP - Hamburg Üniversitesi)'
    ]
  },
  {
    faculty: 'İstanbul Tıp Fakültesi',
    departments: [
      'Tıp (Türkçe)',
      'Tıp (İngilizce)'
    ]
  },
  {
    faculty: 'Diş Hekimliği Fakültesi',
    departments: [
      'Diş Hekimliği (Türkçe)',
      'Diş Hekimliği (İngilizce)'
    ]
  },
  {
    faculty: 'Eczacılık Fakültesi',
    departments: [
      'Eczacılık (Türkçe)',
      'Eczacılık (İngilizce)'
    ]
  },
  {
    faculty: 'İktisat Fakültesi',
    departments: [
      'Çalışma Ekonomisi ve Endüstri İlişkileri',
      'Ekonometri',
      'İktisat (Türkçe)',
      'İktisat (İngilizce)',
      'Maliye',
      'Siyaset Bilimi ve Uluslararası İlişkiler',
      'Turizm İşletmeciliği',
      'Yönetim Bilişim Sistemleri'
    ]
  },
  {
    faculty: 'İşletme Fakültesi',
    departments: [
      'İşletme (Türkçe)',
      'İşletme (İngilizce)'
    ]
  },
  {
    faculty: 'Siyasal Bilgiler Fakültesi',
    departments: [
      'İşletme',
      'Siyaset Bilimi ve Kamu Yönetimi',
      'Siyaset Bilimi ve Uluslararası İlişkiler'
    ]
  },
  {
    faculty: 'Fen Fakültesi',
    departments: [
      'Astronomi ve Uzay Bilimleri',
      'Biyoloji',
      'Fizik',
      'Matematik',
      'Moleküler Biyoloji ve Genetik'
    ]
  },
  {
    faculty: 'Edebiyat Fakültesi',
    departments: [
      'Alman Dili ve Edebiyatı',
      'Amerikan Kültürü ve Edebiyatı',
      'Antropoloji',
      'Arkeoloji',
      'Bilgi ve Belge Yönetimi',
      'Coğrafya',
      'Dilbilimi',
      'Felsefe',
      'Fransız Dili ve Edebiyatı',
      'İngiliz Dili ve Edebiyatı',
      'Psikoloji',
      'Sanat Tarihi',
      'Sosyoloji',
      'Tarih',
      'Türk Dili ve Edebiyatı'
    ]
  },
  {
    faculty: 'İletişim Fakültesi',
    departments: [
      'Gazetecilik',
      'Halkla İlişkiler ve Tanıtım',
      'Radyo, Televizyon ve Sinema'
    ]
  },
  {
    faculty: 'Mimarlık Fakültesi',
    departments: [
      'Endüstriyel Tasarım',
      'İç Mimarlık',
      'Mimarlık',
      'Şehir ve Bölge Planlama'
    ]
  },
  {
    faculty: 'Ulaştırma ve Lojistik Fakültesi',
    departments: [
      'Lojistik Yönetimi (Türkçe)',
      'Lojistik Yönetimi (İngilizce)'
    ]
  },
  {
    faculty: 'Su Bilimleri Fakültesi',
    departments: [
      'Su Bilimleri ve Mühendisliği'
    ]
  },
  {
    faculty: 'İlahiyat Fakültesi',
    departments: [
      'İlahiyat (Türkçe)',
      'İlahiyat (Arapça)',
      'İlahiyat (İngilizce)'
    ]
  },
  {
    faculty: 'Hemşirelik Fakültesi',
    departments: [
      'Hemşirelik'
    ]
  },
  {
    faculty: 'Hasan Ali Yücel Eğitim Fakültesi',
    departments: [
      'Bilgisayar ve Öğretim Teknolojileri Öğretmenliği',
      'İlköğretim Matematik Öğretmenliği',
      'İngilizce Öğretmenliği',
      'Okul Öncesi Öğretmenliği',
      'Rehberlik ve Psikolojik Danışmanlık',
      'Sınıf Öğretmenliği',
      'Türkçe Öğretmenliği'
    ]
  },
  {
    faculty: 'Açık ve Uzaktan Eğitim Fakültesi (AUZEF)',
    departments: [
      'Coğrafya (Açıköğretim)',
      'Çocuk Gelişimi (Açıköğretim)',
      'Felsefe (Açıköğretim)',
      'İktisat (Açıköğretim)',
      'İşletme (Açıköğretim)',
      'Sosyoloji (Açıköğretim)',
      'Tarih (Açıköğretim)',
      'Yönetim Bilişim Sistemleri (Açıköğretim)'
    ]
  }
];

function isValidFacultyDepartment(faculty, department) {
  const f = String(faculty || '').trim();
  const d = String(department || '').trim();
  if (!f || !d) return false;
  const entry = IU_FACULTIES.find((item) => item.faculty === f);
  if (!entry) return false;
  return entry.departments.includes(d);
}

module.exports = {
  IU_FACULTIES,
  isValidFacultyDepartment
};
