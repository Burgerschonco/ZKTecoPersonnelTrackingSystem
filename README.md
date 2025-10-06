# 🎯 ZKTeco Personel Takip Sistemi

Modern ve kullanıcı dostu ZKTeco parmak izi cihazları için geliştirilmiş personel takip ve maaş hesaplama sistemi.

[![GitHub](https://img.shields.io/badge/GitHub-Burgerschonco-181717?logo=github)](https://github.com/Burgerschonco/ZKTecoPersonnelTrackingSystem)
[![Stars](https://img.shields.io/github/stars/Burgerschonco/ZKTecoPersonnelTrackingSystem?style=social)](https://github.com/Burgerschonco/ZKTecoPersonnelTrackingSystem/stargazers)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](https://github.com/Burgerschonco/ZKTecoPersonnelTrackingSystem/blob/main/LICENSE)
[![Python](https://img.shields.io/badge/Python-3.13+-blue.svg?logo=python&logoColor=white)](https://www.python.org/)
[![React](https://img.shields.io/badge/React-18-61dafb.svg?logo=react&logoColor=white)](https://react.dev/)
[![Flask](https://img.shields.io/badge/Flask-3.0-black.svg?logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.0-38bdf8.svg?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Made with Love](https://img.shields.io/badge/Made%20with-❤️-red.svg)](https://github.com/Burgerschonco/ZKTecoPersonnelTrackingSystem)

## ✨ Özellikler

### 📊 Canlı Yoklama Takibi
- **Gerçek zamanlı güncellemeler** Server-Sent Events (SSE) ile
- **Görsel bildirimler** Popup ve havai fişek animasyonları
- **Ses uyarıları** Her yoklama için otomatik ses bildirimi
- **Kullanıcı isimleri** Cihazdan otomatik senkronizasyon

### 👥 Personel Yönetimi
- **CRUD İşlemleri** Personel ekleme, düzenleme ve silme
- **Saatlik ücret tanımlama** Esnek maaş hesaplama
- **Pozisyon yönetimi** Personel pozisyonlarını tanımlama
- **Modern UI** Tailwind CSS ile responsive tasarım

### ⏰ Otomatik Giriş/Çıkış Takibi
- **Akıllı tespit** İlk parmak izi: Giriş, ikinci parmak izi: Çıkış
- **Çalışma saati hesaplama** Otomatik süre hesaplama
- **Günlük maaş** Saatlik ücret × Çalışma saati
- **Veritabanı kaydı** SQLite ile kalıcı veri saklama

### 📈 Raporlama
- **Aylık özet raporlar** Toplam çalışma günü, saat ve maaş
- **Detaylı çalışma geçmişi** Gün bazında giriş/çıkış kayıtları
- **Ortalama hesaplamalar** Günlük ortalama çalışma saati
- **Tarih filtreleme** Ay ve yıl bazında raporlama

## 🚀 Hızlı Başlangıç

### Gereksinimler

- Python 3.13+
- Node.js 18+
- ZKTeco parmak izi cihazı (ağ erişimi ile)

### Kurulum

1. **Repoyu klonlayın**
```bash
git clone https://github.com/Burgerschonco/ZKTecoPersonnelTrackingSystem.git
cd ZKTecoPersonnelTrackingSystem
```

2. **Python sanal ortamı oluşturun**
```bash
python3 -m venv .venv
source .venv/bin/activate  # Linux/Mac
# veya
.venv\Scripts\activate  # Windows
```

3. **Python bağımlılıklarını yükleyin**
```bash
pip install flask flask-cors pyzk
```

4. **Frontend bağımlılıklarını yükleyin**
```bash
cd frontend
npm install
cd ..
```

### Çalıştırma

**Terminal 1 - Backend (Flask):**
```bash
source .venv/bin/activate
export APP_PORT=5081
python app.py
```

**Terminal 2 - Frontend (React):**
```bash
cd frontend
npm run dev -- --port 5173 --host 127.0.0.1
```

**Tarayıcıda açın:**
```
http://127.0.0.1:5173
```

## 📱 Kullanım

### 1. Personel Ekleme

1. **Personel Takip** sekmesine gidin
2. **➕ Yeni Personel Ekle** butonuna tıklayın
3. Formu doldurun:
   - **Kullanıcı ID:** ZKTeco cihazındaki kullanıcı ID'si
   - **İsim Soyisim:** Personel adı
   - **Saatlik Ücret:** TL/saat cinsinden ücret (örn: 75)
   - **Pozisyon:** İsteğe bağlı (örn: Yazılım Geliştirici)
4. **Kaydet** butonuna basın

### 2. Yoklama Takibi

1. **Yoklama** sekmesinde kalın
2. Parmak izi cihazından parmak okutun
3. Sistem otomatik olarak:
   - Popup bildirim gösterir
   - Ses çalar
   - Havai fişek animasyonu oynatır
   - Tabloya ekler

### 3. Çalışma Raporları

1. **Personel Takip** sekmesine gidin
2. Sol panelden bir personel seçin
3. Ay ve yıl seçin
4. Aylık özet ve detaylı çalışma günlerini görün

### 4. Personel Düzenleme/Silme

- **✏️ Düzenle:** Personel kartındaki kalem ikonuna tıklayın
- **🗑️ Sil:** Çöp kutusu ikonuna tıklayın ve onaylayın

## 🏗️ Proje Yapısı

```
parmakkado/
├── app.py                 # Flask backend API
├── database.py            # SQLite veritabanı işlemleri
├── zk_demo.py            # ZKTeco test scripti
├── personnel.db          # SQLite veritabanı (otomatik oluşur)
├── requirements.txt      # Python bağımlılıkları
├── frontend/
│   ├── src/
│   │   ├── App.jsx       # Ana yoklama sayfası
│   │   ├── Personnel.jsx # Personel takip sayfası
│   │   ├── App.css       # Yoklama sayfası stilleri
│   │   └── main.jsx      # React entry point
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
└── templates/
    └── index.html        # Flask template (eski)
```

## 🔌 API Endpoints

### Yoklama
- `GET /api/users` - Kullanıcı listesi
- `GET /api/events` - Canlı yoklama akışı (SSE)
- `POST /api/clear` - Yoklama kayıtlarını sil

### Personel Yönetimi
- `GET /api/personnel` - Tüm personel listesi
- `POST /api/personnel` - Personel ekle/güncelle
- `DELETE /api/personnel/<user_id>` - Personel sil

### Raporlama
- `GET /api/work-days` - Çalışma günleri
- `GET /api/monthly-summary` - Aylık özet rapor

## 🗄️ Veritabanı Şeması

### `personnel` Tablosu
```sql
- id: INTEGER (Primary Key)
- user_id: INTEGER (Unique, ZKTeco kullanıcı ID)
- name: TEXT
- hourly_rate: REAL (Saatlik ücret)
- position: TEXT
- start_date: TEXT
- created_at: TEXT
```

### `attendance_records` Tablosu
```sql
- id: INTEGER (Primary Key)
- user_id: INTEGER (Foreign Key)
- timestamp: TEXT (ISO format)
- status: INTEGER
- attendance_type: TEXT (check_in/check_out)
- created_at: TEXT
```

### `work_days` Tablosu
```sql
- id: INTEGER (Primary Key)
- user_id: INTEGER (Foreign Key)
- work_date: TEXT
- check_in: TEXT
- check_out: TEXT
- total_hours: REAL (Çalışma saati)
- daily_salary: REAL (Günlük maaş)
- created_at: TEXT
```

## 🎨 Teknolojiler

### Backend
- **Flask** - Web framework
- **Flask-CORS** - Cross-origin resource sharing
- **pyzk** - ZKTeco cihaz kütüphanesi
- **SQLite3** - Veritabanı

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool
- **Tailwind CSS** - Utility-first CSS
- **Server-Sent Events** - Gerçek zamanlı veri

## 🔧 Yapılandırma

### ZKTeco Cihaz Ayarları

`app.py` dosyasında varsayılan ayarlar:
```python
host = "192.168.1.150"  # Cihaz IP adresi
port = 4370             # Cihaz portu
```

### Port Yapılandırması

Backend portu değiştirmek için:
```bash
export APP_PORT=8080  # Varsayılan: 5081
python app.py
```

Frontend portu değiştirmek için:
```bash
npm run dev -- --port 3000
```

## 📸 Ekran Görüntüleri

### Canlı Yoklama Ekranı
- Gerçek zamanlı parmak izi takibi
- Popup bildirimleri
- Havai fişek animasyonları

### Personel Takip Ekranı
- Modern kart tasarımı
- Aylık özet kartları
- Detaylı çalışma tablosu

## 🤝 Katkıda Bulunma

Katkılarınızı bekliyoruz! 🙌

1. Bu repoyu fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Değişikliklerinizi commit edin (`git commit -m 'Add amazing feature'`)
4. Branch'inizi push edin (`git push origin feature/amazing-feature`)
5. [Pull Request](https://github.com/Burgerschonco/ZKTecoPersonnelTrackingSystem/pulls) oluşturun

## 📝 Lisans

Bu proje MIT lisansı altında lisanslanmıştır. Detaylar için [LICENSE](LICENSE) dosyasına bakın.

## 👨‍💻 Geliştirici

**Burgerschonco**
- GitHub: [@Burgerschonco](https://github.com/Burgerschonco)
- Repo: [ZKTecoPersonnelTrackingSystem](https://github.com/Burgerschonco/ZKTecoPersonnelTrackingSystem)

## 🙏 Teşekkürler

- [pyzk](https://github.com/fananimi/pyzk) - ZKTeco cihaz kütüphanesi
- [Flask](https://flask.palletsprojects.com/) - Web framework
- [React](https://react.dev/) - UI kütüphanesi
- [Tailwind CSS](https://tailwindcss.com/) - CSS framework

## 📞 Destek

Sorunuz veya sorununuz mu var?
- 🐛 [Issue açın](https://github.com/Burgerschonco/ZKTecoPersonnelTrackingSystem/issues)
- ⭐ [Star verin](https://github.com/Burgerschonco/ZKTecoPersonnelTrackingSystem)
- 🔀 [Fork edin](https://github.com/Burgerschonco/ZKTecoPersonnelTrackingSystem/fork)

---

⭐ Bu projeyi beğendiyseniz yıldız vermeyi unutmayın!

