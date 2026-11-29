/**
 * portal.js
 * İstanbul Üniversitesi Mezun Takip Sistemi
 * İÜ AKSİS & ÖYS Kurumsal Arayüz Etkileşim Betiği
 */

(function () {
  'use strict';

  // Geçmiş çerez/yerel depolama artıklarını temizle (koyu mod ve dil seçimi kaldırıldı)
  try {
    localStorage.removeItem('alumni_theme');
    localStorage.removeItem('alumni_lang');
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.setAttribute('lang', 'tr');
  } catch (e) {
    // LocalStorage kısıtlı ortamlarda yoksay
  }

  // Mobil Sidebar (Yan Menü) Açma/Kapatma
  function initSidebar() {
    const sidebarToggle = document.getElementById('sidebarToggleBtn');
    const sidebarClose = document.getElementById('sidebarCloseBtn');
    const sidebar = document.getElementById('appSidebar');

    if (sidebarToggle && sidebar) {
      sidebarToggle.addEventListener('click', function (e) {
        e.preventDefault();
        sidebar.classList.toggle('active');
        document.body.classList.toggle('sidebar-open');
      });
    }

    if (sidebarClose && sidebar) {
      sidebarClose.addEventListener('click', function (e) {
        e.preventDefault();
        sidebar.classList.remove('active');
        document.body.classList.remove('sidebar-open');
      });
    }

    // Dışarı tıklanınca mobilde menüyü kapat
    document.addEventListener('click', function (e) {
      if (
        sidebar &&
        sidebar.classList.contains('active') &&
        !sidebar.contains(e.target) &&
        sidebarToggle &&
        !sidebarToggle.contains(e.target)
      ) {
        sidebar.classList.remove('active');
        document.body.classList.remove('sidebar-open');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSidebar);
  } else {
    initSidebar();
  }
})();
