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
| `--iu-orange` | `#F59E0B` | `#F59E0B` | Announcements, events, warning alerts |
| `--iu-purple` | `#7C3AED` | `#7C3AED` | ATS candidate applications, academic tools |
| `--iu-red` | `#DC2626` | `#DC2626` | Delete actions, session logout, error badges |

### 2.2 Typography Hierarchy & Scale

```css
--font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
--font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
```

---

## 3. Page Skeleton & Layout Architecture

### 3.1 Collapsible Left Sidebar (`#appSidebar`)
- **Background & Border:** `var(--surface-card)` with a subtle right border `var(--border-subtle)`.
- **Brand Header:** Official Istanbul University circular seal (`/images/iu-logo.png`) paired with "İSTANBUL ÜNİVERSİTESİ" and "Mezun Takip Sistemi".
- **Navigation:** Vertical navigation links styled with formal corporate blue active state.

### 3.2 Top Header Bar with Quick Switchers (`.app-header`)
- **Left Section:** Mobile hamburger button (`#sidebarToggleBtn`) with clean SVG lines, current page title, and contextual breadcrumb.
- **Right Section (`.portal-header-tools`):**
  - **Language Switcher (`#langToggleBtn`):** Minimalist SVG globe icon with language badge (`TR` / `EN`). Toggles all page text, labels, and input placeholders.
  - **Theme Switcher (`#themeToggleBtn`):** Minimalist SVG Moon icon in light mode, SVG Sun icon in dark mode. Toggles instant dark/light themes.
  - **User Pill & Action Controls:** Role badge, user name, quick profile link, and official sign-out button.

---

## 4. Component Architecture & Specifications

### 4.8 Dark & Light Mode Theme Engine (`portal.js` & `portal.css`)
- **Persistence:** Stored in `localStorage.getItem('alumni_theme')`.
- **Zero-Flicker Pre-Render Script:** Embedded in the `<head>` of all pages to apply `data-theme="dark"` before the DOM paints:
  ```html
  <script>
    (function(){
      var t=localStorage.getItem("alumni_theme");
      if(t==="dark"||(!t&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches)){
        document.documentElement.setAttribute("data-theme","dark");
      }
    })();
  </script>
  ```
- **Live Switching:** Instantly swaps all CSS Custom Properties without page reloads.

### 4.9 Bilingual Internationalization Engine (TR / EN i18n)
- **Central Dictionary:** Centralized in [`public/js/portal.js`](./public/js/portal.js) with 100+ translation mappings covering:
  - Input placeholders (search fields, names, emails, passwords, student IDs, titles, descriptions, URLs).
  - Form field labels and hints.
  - Action buttons (`Kaydet` / `Save`, `Güncelle` / `Update`, `Giriş Yap` / `Sign In`, etc.).
  - Navigation menus, dashboard cards, table column headers, and system alerts.
- **Persistence:** Stored in `localStorage.getItem('alumni_lang')` and reflected on `document.documentElement.setAttribute('lang', lang)`.

### 4.10 Official Government & University Tone (Emoji-Free Standard)
- All informal emojis (`🎓`, `👑`, `💼`, `📢`, `📝`, `⚡`, `🔍`, `✨`, `🔑`, `🌟`, `🍪`, `🚪`, `📥`, `📨`, `📊`, `🎯`, `💰`, `⏳`, `🏢`, `👤`, `🔖`, `🏛`, `🤝`, `📚`) have been eliminated from visible templates.
- Replaced with crisp, minimalist vector SVG icons and dignified, formal Republic of Türkiye university terminology.

---

## 8. Complete Page-by-Page Design Specification (All 18 Front-End Screens)

All 18 views across `public/` and `views/` implement the bilingual internationalization engine, dark/light theme switching, and formal institutional standards:

| Screen / Route | Template / View | Design & Internationalization Features |
| :--- | :--- | :--- |
| **Home Portal** (`/`) | [`public/index.html`](./public/index.html) | Top-right language and theme switchers + SVG vector metric cards + searchable module grid + live API health latency tool + `initDynamicNav`. |
| **About & Heritage** (`/about`) | [`public/about.html`](./public/about.html) | Top-right switchers + 1453 institutional history + DDD architecture specifications + tech stack overview. |
| **Member Login** (`/login`) | [`views/login.html`](./views/login.html) | Institutional login portal + bilingual credentials inputs + password show/hide SVG toggle + Quick Demo testing credentials. |
| **Member Register** (`/register`) | [`views/register.html`](./views/register.html) | Formal role selection + 2-column input grid with bilingual placeholders + validation guidelines. |
| **User Profile** (`/profile`, `/me`) | [`views/profile.html`](./views/profile.html) | Profile header + 5 formal horizontal tabs (Profil, İlanlarım, Başvurularım, Güvenlik, Yetki Araçları) + bilingual inline edit form. |
| **Alumni Directory** (`/users`) | [`views/users.html`](./views/users.html) | Instant search bar with SVG icon + spacious data table with hover highlight + alumni enrollment form. |
| **Alumni Detail** (`/users/:id`) | [`views/userDetail.html`](./views/userDetail.html) | Verified academic dossier + role-tailored activity card + right-aligned action buttons. |
| **Alumni Edit** (`/users/:id/edit`) | [`views/userEdit.html`](./views/userEdit.html) | Pre-filled 2-column form card with bilingual placeholders + right-aligned Save/Cancel buttons. |
| **Job Postings** (`/jobs`) | [`views/jobs.html`](./views/jobs.html) | Filter chips + career opportunities table + 2-column job posting creation form. |
| **Job Detail** (`/jobs/:id`) | [`views/jobDetail.html`](./views/jobDetail.html) | Formal opportunity specification + Quick Apply with Alumni Profile card + applicant review link. |
| **Job Edit** (`/jobs/:id/edit`) | [`views/jobEdit.html`](./views/jobEdit.html) | Opportunity editor card + pre-filled form fields. |
| **Announcements** (`/announcements`) | [`views/announcements.html`](./views/announcements.html) | Category filter chips + institutional bulletin table + publishing form card. |
| **Announcement Detail** (`/announcements/:id`) | [`views/announcementDetail.html`](./views/announcementDetail.html) | Editorial bulletin article + publishing department metadata + management action bar. |
| **Announcement Edit** (`/announcements/:id/edit`) | [`views/announcementEdit.html`](./views/announcementEdit.html) | Structured bulletin editor card enforcing `ANN-R1`–`ANN-R2` rules. |
| **Applications ATS** (`/applications`) | [`views/applications.html`](./views/applications.html) | 4 SVG metric cards + evaluation status switcher + direct candidate submission form. |
| **Application Detail** (`/applications/:id`) | [`views/applicationDetail.html`](./views/applicationDetail.html) | Candidate academic review dossier + resume document link + evaluation status updater. |
| **Admin Panel** (`/admin`) | [`views/admin.html`](./views/admin.html) | Executive console + Fast Direct Data Manipulation console + member RBAC governance table. |
| **404 / 5xx Guardian** (`/404`) | [`views/404.html`](./views/404.html) | Diagnostic card + incident telemetry + safe navigation pills. |

---

*This document is the authoritative visual design and UI/UX specification for the Istanbul University Alumni Tracking System.*
