# Canlıya Alma Rehberi (Production Deployment Guide)

Bu rehber, **İstanbul Üniversitesi Mezun Takip Sistemi** uygulamasını dakikalar içinde canlıya (production) almanız için gereken tüm adımları özetler.

> **Durum Notu (Proje Tamamlandı — 50 / 50):**
> Bu proje **DigitalOcean + Coolify + PostgreSQL 16 + GitHub Actions CI/CD** altyapısında başarıyla canlıya alınmış ve **50/50 tam puan** ile değerlendirilmiştir. Değerlendirme sonrasında bulut sunucu maliyet oluşturmaması için kapatılmıştır; aşağıdaki adımlarla istenildiği zaman herhangi bir sunucuda yeniden canlıya alınabilir.

---

## Canlıya Hazırlık Kapsamında Yapılanlar

- **HTTP Güvenlik Başlıkları ([`middleware/securityHeaders.js`](./middleware/securityHeaders.js)):** `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, production ortamında `HSTS` ve `X-Powered-By` gizleme.
- **Reverse Proxy & HTTPS Çerez Güvenliği:** `app.set('trust proxy', 1)` ve production'da otomatik `HttpOnly; SameSite=Lax; Secure` çerez bayrakları.
- **Demo Güvenlik Kilidi:** `NODE_ENV=production` ortamında `/login` üzerindeki **Quick Demo Sign-In** kartı otomatik gizlenir ve demo şifre bypass'ı tamamen devre dışı kalır.
- **PostgreSQL SSL Desteği ([`models/db.js`](./models/db.js), [`scripts/migrate.js`](./scripts/migrate.js)):** Render, Railway, Neon ve Supabase gibi bulut PostgreSQL servisleri için otomatik SSL bağlantısı (`DATABASE_SSL=true`).
- **Otomatik Migration & Admin Kurulumu ([`scripts/bootstrap.js`](./scripts/bootstrap.js)):** Uygulama başlarken `001`–`006` SQL migration'larını otomatik çalıştırır ve `ADMIN_EMAIL` / `ADMIN_PASSWORD` değişkenleriyle ilk Admin hesabını PBKDF2 SHA-512 hash ile oluşturur.
- **Sağlık Kontrolü & Graceful Shutdown:** `/api/health` uç noktası canlı durum + veritabanı bağlantısını döner; `SIGTERM`/`SIGINT` sinyallerinde bağlantılar güvenle kapatılır.

---

## Seçenek 1: Render.com ile En Kolay Canlıya Alma (Önerilen — `render.yaml`)

1. Tüm değişiklikleri GitHub deponuza push edin.
2. https://dashboard.render.com adresine girin → **New +** → **Blueprint** seçin.
3. GitHub deponuzu (`HakanURAL06/alumni`) seçin. Render, [`render.yaml`](./render.yaml) dosyasını otomatik okuyup hem **Web Service (Docker)** hem de **PostgreSQL 16** veritabanını kuracaktır.
4. Render panelinde aşağıdaki gizli ortam değişkenlerini girin:
   - `APP_URL`: Canlı adresiniz (ör. `https://iu-alumni-tracking-system.onrender.com`)
   - `ADMIN_EMAIL`: `hakan@alumni.edu` (veya kendi admin e-postanız)
   - `ADMIN_PASSWORD`: Güçlü bir admin parolası belirleyin
   - `MAIL_FROM_ADDRESS`, `MAILTRAP_API_TOKEN`, `MAILTRAP_INBOX_ID` *(gerçek mail göndermek için `MAILTRAP_USE_SANDBOX=false` ve doğrulanmış domain kullanabilirsiniz)*
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
   - `CLOUDFLARE_TURNSTILE_SITE_KEY`, `CLOUDFLARE_TURNSTILE_SECRET_KEY`
5. **Apply** butonuna basın. Render imajı derler, `migrations/001..006` tablolarını otomatik oluşturur, Admin hesabınızı kurar ve siteyi HTTPS ile yayına alır.

---

## Seçenek 2: Kendi Sunucunuzda / VPS'te Docker Compose ile Canlıya Alma

```bash
# 1. Projeyi sunucuya çekin
git clone https://github.com/HakanURAL06/alumni.git
cd alumni

# 2. .env dosyasını oluşturup doldurun
cp .example.env .env
# Önemli: NODE_ENV=production, COOKIE_SECURE=true, SHOW_DEMO_LOGINS=false,
# SESSION_SECRET=$(openssl rand -hex 32), ADMIN_PASSWORD=... değerlerini girin.

# 3. Production stack'ini başlatın
docker compose -f docker-compose.prod.yml up -d --build

# 4. Sağlık kontrolü
curl -s http://localhost:3000/api/health
```

> Sunucunuzda HTTPS için önüne **Nginx + Certbot (Let's Encrypt)** veya **Caddy** / **Cloudflare Proxy** koymanız önerilir.

---

## Canlıya Aldıktan Sonra Yapılması Gereken 3 Kontrol

1. **Cloudflare Turnstile Hostname Ekleme:**
   - https://dash.cloudflare.com → **Turnstile** → mevcut widget'ınızın ayarlarına girip **Hostnames** listesine canlı domain'inizi (ör. `iu-alumni-tracking-system.onrender.com` veya özel domain'iniz) ekleyin. Aksi halde Turnstile canlı domain'de hata verir.
2. **Sağlık & Servis Kontrolü:**
   - `https://<canli-domain>/api/health` → `{"status":"ok","env":"production","db":"connected"}` döndüğünü doğrulayın.
   - `https://<canli-domain>/api/services/status` → tüm 8 servisin aktif sağlayıcısını kontrol edin.
3. **Admin Girişi & Onay Akışı Testi:**
   - `/login` adresinden `ADMIN_EMAIL` ve `ADMIN_PASSWORD` ile giriş yapıp `/admin` panelini kontrol edin.
   - Yeni bir hesap kaydedip `/admin` → **Onay Bekleyen Kullanıcı Kayıtları** bölümünden onaylayarak akışı uçtan uca doğrulayın.

---

## CI/CD Pipeline (GitHub Actions → Coolify Otomatik Deploy)

[`ci-cd.yml`](./.github/workflows/ci-cd.yml) iş akışı `main` dalına her `push` veya Pull Request geldiğinde otomatik çalışır:

1. **CI (`test-and-build`):** Node.js 20 üzerinde `npm ci`, `npm test` (210 otomatik test) ve `docker build` doğrulamasını çalıştırır.
2. **CD (`deploy`):** `main` dalındaki testler başarıyla geçtikten sonra Coolify Deploy Webhook'unu tetikleyerek canlı sunucuyu sıfır kesinti (rolling update) ile günceller.

### Kurulum (GitHub Secrets)
1. **Coolify → Uygulama → Webhooks** ekranından **Deploy Webhook** URL'ini kopyalayın.
2. **Coolify → Keys & Tokens → API tokens** ekranından `deploy` yetkili bir API token oluşturun.
3. **GitHub → Repo Settings → Secrets and variables → Actions → New repository secret** bölümüne ekleyin:
   - `COOLIFY_WEBHOOK_URL`: Coolify Deploy Webhook adresi
   - `COOLIFY_API_TOKEN`: Coolify API token'ı
