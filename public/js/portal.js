/**
 * portal.js
 * İstanbul Üniversitesi Mezun Takip Sistemi
 * İÜ AKSİS & ÖYS Kurumsal Arayüz Etkileşim Betiği
 */

(function () {
  'use strict';

  // Geçmiş çerez/yerel depolama artıklarını temizle
  try {
    localStorage.removeItem('alumni_theme');
    localStorage.removeItem('alumni_lang');
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.setAttribute('lang', 'tr');
  } catch (e) {
    // LocalStorage kısıtlı ortamlarda yoksay
  }

  const MOBILE_BREAKPOINT = 1024;

  function isMobileViewport() {
    return window.innerWidth <= MOBILE_BREAKPOINT;
  }

  // Responsive Sidebar (Mobil Çekmece + Masaüstü Daraltma)
  function initSidebar() {
    const sidebarToggle = document.getElementById('sidebarToggleBtn');
    const sidebar = document.getElementById('appSidebar');
    if (!sidebar) return;

    // Mobil backdrop katmanını otomatik ekle (yoksa)
    let backdrop = document.getElementById('sidebarBackdrop') || document.querySelector('.sidebar-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'sidebarBackdrop';
      backdrop.className = 'sidebar-backdrop';
      const layout = document.querySelector('.app-layout') || document.body;
      layout.appendChild(backdrop);
    }

    // Mobil kapatma (×) butonunu sidebar başlığına otomatik ekle (yoksa)
    let sidebarClose = document.getElementById('sidebarCloseBtn') || sidebar.querySelector('.sidebar-close-btn');
    if (!sidebarClose) {
      const header = sidebar.querySelector('.sidebar-header');
      if (header) {
        sidebarClose = document.createElement('button');
        sidebarClose.type = 'button';
        sidebarClose.id = 'sidebarCloseBtn';
        sidebarClose.className = 'sidebar-close-btn';
        sidebarClose.setAttribute('aria-label', 'Menüyü Kapat');
        sidebarClose.innerHTML = '&times;';
        header.appendChild(sidebarClose);
      }
    }

    function openMobileDrawer() {
      sidebar.classList.add('sidebar-open', 'active');
      backdrop.classList.add('active');
      document.body.classList.add('mobile-drawer-open');
    }

    function closeMobileDrawer() {
      sidebar.classList.remove('sidebar-open', 'active');
      backdrop.classList.remove('active');
      document.body.classList.remove('mobile-drawer-open');
    }

    if (sidebarToggle) {
      // Capture fazında dinleyerek sayfalardaki eski inline toggle betikleriyle çakışmayı önle
      sidebarToggle.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopImmediatePropagation();

        if (isMobileViewport()) {
          if (sidebar.classList.contains('sidebar-open') || sidebar.classList.contains('active')) {
            closeMobileDrawer();
          } else {
            openMobileDrawer();
          }
        } else {
          document.body.classList.toggle('sidebar-desktop-collapsed');
        }
      }, true);
    }

    if (sidebarClose) {
      sidebarClose.addEventListener('click', function (e) {
        e.preventDefault();
        closeMobileDrawer();
      });
    }

    backdrop.addEventListener('click', function () {
      closeMobileDrawer();
    });

    // Mobilde menü içindeki bir linke tıklanınca çekmeceyi kapat
    sidebar.addEventListener('click', function (e) {
      if (isMobileViewport() && e.target.closest('a.nav-link')) {
        closeMobileDrawer();
      }
    });

    // Escape tuşuyla mobil çekmeceyi kapat
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isMobileViewport()) {
        closeMobileDrawer();
      }
    });

    // Pencere büyütülünce mobil çekmece durumunu sıfırla
    window.addEventListener('resize', function () {
      if (!isMobileViewport()) {
        closeMobileDrawer();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSidebar);
  } else {
    initSidebar();
  }
})();
