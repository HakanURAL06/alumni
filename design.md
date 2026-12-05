# 🎨 Design System & UI Specification (`design.md`)

> **Project:** Istanbul University Alumni Tracking System (*İstanbul Üniversitesi Mezun Takip Sistemi*)  
> **Design Framework:** Istanbul University AKSİS & ÖYS Corporate Design Standard &bull; Refero Styles  
> **Version:** 2.2.0 &bull; **Status:** Production Design Reference  
> 🔗 **Related Specifications:** [brand.md](./brand.md) &bull; [README.md](./README.md) &bull; [ddd.md](./ddd.md)

---

## 📑 Table of Contents

1. [Design Philosophy & Core Tenets (İÜ AKSİS & ÖYS Standard)](#1-design-philosophy--core-tenets-iü-aksis--öys-standard)
2. [Design Tokens & Variables (`portal.css`)](#2-design-tokens--variables-portalcss)
   - [2.1 Light & Dark Color Palette & Semantic Roles](#21-light--dark-color-palette--semantic-roles)
   - [2.2 Typography Hierarchy & Scale](#22-typography-hierarchy--scale)
   - [2.3 Spacing, Grid & Layout Metrics](#23-spacing-grid--layout-metrics)
   - [2.4 Elevation, Shadows & Borders](#24-elevation-shadows--borders)
   - [2.5 Corner Radii & Geometry](#25-corner-radii--geometry)
3. [Page Skeleton & Layout Architecture](#3-page-skeleton--layout-architecture)
   - [3.1 Collapsible Left Sidebar (`#appSidebar`)](#31-collapsible-left-sidebar-appsidebar)
   - [3.2 Top Header Bar with Quick Switchers (`.app-header`)](#32-top-header-bar-with-quick-switchers-appheader)
   - [3.3 Main Content Canvas (`.app-content-body`)](#33-main-content-canvas-appcontentbody)
4. [Component Architecture & Specifications](#4-component-architecture--specifications)
   - [4.1 Dashboard & Quick Access Cards (2-3 Column Grid with Icon Box & Arrow)](#41-dashboard--quick-access-cards-2-3-column-grid-with-icon-box--arrow)
   - [4.2 Profile, Detail & Form Cards with Horizontal Tabs](#42-profile-detail--form-cards-with-horizontal-tabs)
   - [4.3 Form Inputs & 2-Column Responsive Form Grids](#43-form-inputs--2-column-responsive-form-grids)
   - [4.4 Button Hierarchy & Positioning](#44-button-hierarchy--positioning)
   - [4.5 Spacious Data Tables with Row Hover](#45-spacious-data-tables-with-row-hover)
   - [4.6 KPI Metrics & Statistics Tiles](#46-kpi-metrics--statistics-tiles)
   - [4.7 Status Badges & Category Chips](#47-status-badges--category-chips)
   - [4.8 Dark & Light Mode Theme Engine (`portal.js` & `portal.css`)](#48-dark--light-mode-theme-engine-portaljs--portalcss)
   - [4.9 Bilingual Internationalization Engine (TR / EN i18n)](#49-bilingual-internationalization-engine-tr--en-i18n)
   - [4.10 Official Government & University Tone (Emoji-Free Standard)](#410-official-government--university-tone-emoji-free-standard)
5. [Interaction Design & Micro-Animations](#5-interaction-design--micro-animations)
6. [Responsive Breakpoints & Layout Adaptability](#6-responsive-breakpoints--layout-adaptability)
7. [Accessibility (a11y) & Performance Guidelines](#7-accessibility-a11y--performance-guidelines)
8. [Complete Page-by-Page Design Specification (All 18 Front-End Screens)](#8-complete-page-by-page-design-specification-all-18-front-end-screens)

---

## 1. Design Philosophy & Core Tenets (İÜ AKSİS & ÖYS Standard)

The design system of the **Istanbul University Alumni Tracking System** is modeled directly on the corporate, clean, and modern aesthetic of Istanbul University's primary digital portals: **AKSİS (Akademik Kayıt Sistemi)** and **ÖYS (Öğretim Yönetim Sistemi)**, adhering to the serious, dignified standards of a Republic of Türkiye state university portal.

```
+-----------------------------------------------------------------------------------------+
|                                    APP TOP HEADER                                       |
|  [=] Page Title / Breadcrumb              [TR/EN] [Theme] • Status • User Pill • Logout |
+-------------------+---------------------------------------------------------------------+
|                   |                                                                     |
|   SIDEBAR         |                      MAIN CONTENT CANVAS                            |
|   (White / Dark)  |                      (#F4F6F9 / #0B0F19)                            |
|                   |                                                                     |
|   [Official Logo] |   +-------------------------------------------------------------+   |
|   İSTANBUL ÜNİV.  |   | WHITE CARD / DARK CARD                                      |   |
|   Mezun Takip     |   | [Icon Box] Title .................................... [ > ] |   |
|                   |   +-------------------------------------------------------------+   |
|   - Ana Sayfa     |                                                                     |
|   - Mezunlar      |   +-------------------------------------------------------------+   |
|   - Duyurular     |   | [Tab 1 | Tab 2 | Tab 3]                                     |   |
|   - İş İlanları   |   | [Input (Soft Gray)]   [Input (Soft Gray)]                   |   |
|   - Başvurular    |   |                                        [İptal]  [KAYDET]    |   |
|   - Yönetim       |   +-------------------------------------------------------------+   |
|                   |                                                                     |
+-------------------+---------------------------------------------------------------------+
```

### The Three Foundational Pillars

1. **Official State University Dignity & Clarity:**
   - Formal, objective, and institutional copy without informal emojis. High-contrast typography, generous whitespace, crisp cards, and the official Istanbul University circular seal (`/images/iu-logo.png`).
2. **Seamless Dark/Light Mode & Internationalization:**
   - Persistent theme toggle (dark/light) with zero-flicker pre-render detection.
   - Comprehensive Turkish-English internationalization (i18n) covering inputs, placeholders, buttons, labels, navigation, and feedback messages.
   - Minimalist, unobtrusive header controls located at the top right, matching the university portal look.
3. **Zero-Dependency Architectural Resilience:**
   - 100% self-contained vanilla CSS architecture (`public/css/portal.css`) and client-side engine (`public/js/portal.js`) with zero third-party CDN or remote font dependencies.

---

## 2. Design Tokens & Variables (`portal.css`)

All visual tokens are defined as CSS Custom Properties in `:root` and overridden under `[data-theme="dark"]` in [`public/css/portal.css`](./public/css/portal.css):

### 2.1 Light & Dark Color Palette & Semantic Roles

| Token | Light Value (`:root`) | Dark Value (`[data-theme="dark"]`) | Role & Semantic Purpose |
| :--- | :--- | :--- | :--- |
| `--iu-primary` | `#1D8CF8` | `#38BDF8` | Primary corporate accent, active tabs, buttons |
| `--iu-primary-hover` | `#0F7AE5` | `#0EA5E9` | Interactive hover state |
| `--surface-canvas` | `#F4F6F9` | `#0B0F19` | Main content canvas background |
| `--surface-card` | `#FFFFFF` | `#151D2C` | Sidebar, top header, content card backgrounds |
| `--surface-input` | `#F5F7FA` | `#0F172A` | Form inputs, select controls, table headers |
| `--border-subtle` | `#E5E7EB` | `#243044` | Dividers, sidebar border, card borders |
| `--border-strong` | `#CBD5E1` | `#334155` | Input borders, outline buttons |
| `--text-primary` | `#1E293B` | `#F8FAFC` | High-contrast headings and key numbers |
| `--text-regular` | `#334155` | `#CBD5E1` | Standard body prose and form labels |
| `--text-muted` | `#64748B` | `#94A3B8` | Secondary metadata, dates, breadcrumbs |
| `--iu-green` | `#2E7D32` | `#2E7D32` | Career listings, success indicators |
| Token | Hex Value (Light) | Role & Usage |
| :--- | :--- | :--- |
| `--iu-primary` | `#1D8CF8` | Primary active tabs, action buttons |
| `--iu-gold` | `#F5B800` | Official IU seal gold: Header stripe, active nav, primary CTAs |
| `--iu-gold-dark` | `#B45309` | High-contrast gold text, subtitle accent |
| `--iu-gold-subtle` | `#FFFBEB` | Active sidebar nav background, soft gold canvas |
| `--iu-gold-badge` | `#FEF3C7` | 1453 Heritage badges, status pill backgrounds |
| `--iu-green` | `#2E7D32` | Verified career listings, active opportunities |
| `--iu-orange` | `#F59E0B` | Announcements, events, warning alerts |
| `--iu-purple` | `#7C3AED` | ATS candidate applications, academic tools |
| `--iu-red` | `#DC2626` | Delete actions, session logout, error badges |

### 2.2 Typography Hierarchy & Scale

```css
--font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
--font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
```

---

## 3. Page Skeleton & Layout Architecture

### 3.1 Collapsible Left Sidebar (`#appSidebar`)
- **Top Accent Stripe:** `3.5px solid var(--iu-gold)` matching the official university seal.
- **Background & Border:** `var(--surface-card)` with a subtle right border `var(--border-subtle)`.
- **Brand Header:** Official Istanbul University circular seal (`/images/iu-logo.png`) framed with a delicate gold ring (`box-shadow: 0 0 0 2px var(--iu-gold-border)`), paired with "İSTANBUL ÜNİVERSİTESİ" and "Mezun Takip Sistemi".
- **Navigation:** Vertical navigation links with gold-accented active state (`border-left: 3.5px solid var(--iu-gold); background: var(--iu-gold-subtle);`).

### 3.2 Top Header Bar (`.app-header`)
- **Top Accent Stripe:** `3.5px solid var(--iu-gold)` creating a prestigious institutional banner.
- **Left Section:** Mobile hamburger button (`#sidebarToggleBtn`) with clean SVG lines, current page title, and contextual breadcrumb.
- **Right Section:**
  - **1453 Heritage Badge (`.portal-badge-1453`):** Official institutional seal pill (`T.C. İÜ • 1453`) in rich gold (`#FEF3C7` / `#92400E`).
  - **User Pill & Action Controls:** Role badge, user name, quick profile link, gold registration CTA (`.btn-gold`), and official sign-out button.

---

## 4. Component Architecture & Specifications

### 4.8 Istanbul University Gold Accent System
- **Signature IU Yellow:** Modeled directly after the outer ring of the official Istanbul University emblem (`#F5B800`).
- **Applied Touchpoints:**
  - `3.5px` solid gold top border on Header and Sidebar.
  - Active sidebar navigation link indicator and background.
  - Active tab underline indicator (`.tab-btn.active::after`).
  - Hero card top border and badge on landing screens.
  - Primary registration and action buttons (`.btn-gold`).

### 4.9 Official Government & University Tone (Emoji-Free Standard)
- All informal emojis (`🎓`, `👑`, `💼`, `📢`, `📝`, `⚡`, `🔍`, `✨`, `🔑`, `🌟`, `🍪`, `🚪`, `📥`, `📨`, `📊`, `🎯`, `💰`, `⏳`, `🏢`, `👤`, `🔖`, `🏛`, `🤝`, `📚`) have been eliminated from visible templates.
- Replaced with crisp, minimalist vector SVG icons and dignified, formal Republic of Türkiye university terminology in the official state language (Türkçe).

---

## 8. Complete Page-by-Page Design Specification (All 19 Front-End Screens)

All 19 views across `public/` and `views/` implement the official Turkish language standard (no redundant parenthetical translations; Turkish for general UI, English only for standard technical terms), `17px` base typography, heritage emerald green (`#0E6B42` → `#094A2E`) & gold (`#F5B800`) institutional hero banners, and strict role-based access controls:

| Screen / Route | Template / View | Design & Security Standards |
| :--- | :--- | :--- |
| **Home Portal** (`/`) | [`public/index.html`](./public/index.html) | Ziyaretçilere yalnızca Giriş Yap / Kayıt Ol kartı; giriş sonrası portal modülleri ve footer altında gizli Geliştirici Araçları menüsü (`Swagger`, `OpenAPI`, `Health`, `Hakkında`). |
| **About & Heritage** (`/about`) | [`public/about.html`](./public/about.html) | 1453 kurumsal miras + zümrüt yeşili kurumsal hero + mimari genel bakış. |
| **Member Login** (`/login`) | [`views/login.html`](./views/login.html) | Kurumsal üye giriş ekranı + **Cloudflare Turnstile** bot koruması + Şifremi Unuttum bağlantısı + Hızlı Demo test hesapları + `/profile?login=1` yönlendirmesi. |
| **Forgot Password** (`/forgot-password`) | [`views/forgotPassword.html`](./views/forgotPassword.html) | Parola sıfırlama talep ekranı + **Cloudflare Turnstile** bot koruması + Mailtrap üzerinden 15 dakikalık HMAC imzalı sıfırlama bağlantısı. |
| **Reset Password** (`/reset-password`) | [`views/resetPassword.html`](./views/resetPassword.html) | İmzalı sıfırlama anahtarı doğrulama ve yeni parola belirleme ekranı (PBKDF2 SHA-512 + güvenlik bildirim e-postası). |
| **Member Register** (`/register`) | [`views/register.html`](./views/register.html) | Rol seçimi (Mezun, Öğrenci, İşveren) + arama destekli ayrı **Fakülte** ve **Bölüm** resmi seçim listeleri (`data/iuFaculties.js`) + **Cloudflare Turnstile** doğrulaması + Admin onay kuyruğuna kayıt (`pending_verification`). |
| **User Profile** (`/profile`, `/me`) | [`views/profile.html`](./views/profile.html) | Cloudinary profil fotoğrafı yükleme + zümrüt yeşili hero + 5 yatay sekme + sol menüde açılır **Profilim ▾** (`Profil` & `Dijital Kart`) menüsü. |
| **Digital Card** (`/profile/card`, `/me/card`) | [`views/digitalCard.html`](./views/digitalCard.html) | Kişiye özel canlı **Dijital Mezun Kimlik Kartı** (profil güncellemeleri anında yansır, yazdırma / PDF kaydetme destekli). |
| **Alumni Directory** (`/users`) | [`views/users.html`](./views/users.html) | **Yalnızca Admin (`requireRole('admin')`):** Arama çubuğu + veri tablosu + yeni mezun kayıt formu. |
| **Alumni Detail** (`/users/:id`) | [`views/userDetail.html`](./views/userDetail.html) | **Yalnızca Admin:** Akademik dosya + rol ve mentorluk durumu rozetleri + profil yönetimi. |
| **Alumni Edit** (`/users/:id/edit`) | [`views/userEdit.html`](./views/userEdit.html) | **Yalnızca Admin:** Önceden doldurulmuş 2 sütunlu düzenleme formu. |
| **Job Postings** (`/jobs`) | [`views/jobs.html`](./views/jobs.html) | Kategori filtreleri + kariyer fırsatları tablosu + **Canlı Küresel İş İlanları (Remotive / Arbeitnow API)** + Admin/İşveren özel ilan verme formu. |
| **Job Detail** (`/jobs/:id`) | [`views/jobDetail.html`](./views/jobDetail.html) | Pozisyon detayları + **OpenStreetMap konum önizleme** + **Frankfurter canlı döviz çevirici** + **Google Takvim / `.ics`** + **Cloudflare Turnstile** korumalı hızlı başvuru formu. |
| **Job Edit** (`/jobs/:id/edit`) | [`views/jobEdit.html`](./views/jobEdit.html) | **Yalnızca Admin:** Pozisyon düzenleme kartı. |
| **Announcements** (`/announcements`) | [`views/announcements.html`](./views/announcements.html) | Kategori filtreleri + duyuru bülteni tablosu + yalnızca Admin'e görünür yeni duyuru formu ve düzenle/sil aksiyonları. |
| **Announcement Detail** (`/announcements/:id`) | [`views/announcementDetail.html`](./views/announcementDetail.html) | Duyuru detayı + **Google Takvim'e Ekle** ve **`.ics` Takvim İndir** + yalnızca Admin yönetim butonları. |
| **Announcement Edit** (`/announcements/:id/edit`) | [`views/announcementEdit.html`](./views/announcementEdit.html) | **Yalnızca Admin:** Duyuru düzenleme formu. |
| **Applications ATS** (`/applications`) | [`views/applications.html`](./views/applications.html) | 4 SVG metrik kartı + değerlendirme durumu filtreleme + doğrudan başvuru formu. |
| **Application Detail** (`/applications/:id`) | [`views/applicationDetail.html`](./views/applicationDetail.html) | Aday inceleme kartı + Admin/İşveren durum güncelleme + yalnızca Admin silme aksiyonu. |
| **Admin Panel** (`/admin`) | [`views/admin.html`](./views/admin.html) | Merkezi yönetim konsolu + **Onay Bekleyen Kullanıcı Kayıtları (Onayla / Reddet)** + Veri Güncelleme + **Mailtrap Test** + **Cloudinary Test** + **Harici İş İlanı Senkronizasyonu** + aktif 8 dış servis durumu. |
| **404 / 5xx / 403 Guardian** (`/404`) | [`views/404.html`](./views/404.html) | Tanı kartı, olay kimliği ve güvenli yönlendirme bağlantıları (`403 Yetkisiz Erişim` ekranı rol bilgisi + Profilime Git / Ana Sayfa butonlarıyla). |

---

*This document is the authoritative visual design and UI/UX specification for the Istanbul University Alumni Tracking System.*
