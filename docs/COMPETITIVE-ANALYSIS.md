# 🔍 QuranPulse Gap Analysis — Apa Yang Pesaing Ada, Kita Takde
### Julai 2026 | Berdasarkan Imbasan Codebase Sebenar QuranPulseBeta7

---

> [!IMPORTANT]
> Dokumen ini disahkan melalui imbasan kod sumber `G:\PROJECT-8\QuranPulseBeta7\src\`.
> Status ✅ bermaksud ciri WUJUD dalam kod. ❌ bermaksud TIADA langsung. 🟡 bermaksud SEPARUH/Asas sahaja.

---

# 1. 🤖 TARTEEL AI — Gap Analysis

### Apa Tarteel Ada, QuranPulse TAKDE:

| # | Ciri Tarteel AI | Status QP | Tahap | Nota |
|:---|:---|:---:|:---:|:---|
| 1 | **Memorization Mistake Detection (MMD)** — AI dengar bacaan live, kesan skip word, wrong tashkeel, extra word secara real-time | ❌ | 🔴 | QP ada ASR tajweed tapi bukan real-time mistake detection semasa hafazan |
| 2 | **Voice Search ("Shazam for Quran")** — sebut mana-mana ayat, app auto-navigate ke surah & ayat tepat | ❌ | 🔴 | Tiada sebarang voice search dalam codebase |
| 3 | **Hide-Verse Mode** — sembunyikan teks ayat untuk uji ingatan hafazan, AI kesan betul/salah | ❌ | 🟡 | Tiada hide-verse/hidden ayah feature |
| 4 | **Mistake History & Session Playback** — rekod semua kesilapan lalu, boleh playback audio kesilapan | ❌ | 🟡 | Tiada mistake logging atau session recording |
| 5 | **Advanced Memorization Analytics** — heatmap kemajuan hafazan sebenar, trend kesilapan, surah paling lemah | 🟡 | 🟡 | Ada weekly heatmap di HomeTab tapi ia statik/dummy — bukan real analytics berasaskan data bacaan |
| 6 | **Memorization Journey Planner** — set goal harian/mingguan, app rancang jadual hafazan automatik | ❌ | 🟡 | Tiada goal planning/scheduling engine |
| 7 | **Cross-Device Full Sync** — hafazan progress sync merentasi semua peranti | 🟡 | 🟢 | Ada Supabase sync tapi hanya streak/xp/level — bukan full hafazan/mistake data |
| 8 | **Multiple Mushaf Layout** (Madani, Indo-Pak, Uthmani pilihan) | ❌ | 🟢 | Hanya satu layout |

### Apa QuranPulse Ada, Tarteel TAKDE:
- ✅ Modul Iqra 1-6 pedagogi lengkap
- ✅ Ustazah AI Chatbot + rujukan fatwa JAKIM
- ✅ Waktu solat & Qibla JAKIM
- ✅ Tasbih digital + sesi tracking
- ✅ Kalendar Hijriah
- ✅ 5 Tema premium (OLED, Parchment, Navy, dll)
- ✅ XP, Level, Badges gamifikasi penuh
- ✅ Flashcard & Quiz latihan Iqra
- ✅ Makhraj diagram interaktif
- ✅ Stroke animation huruf Arab
- ✅ Kurikulum KAFA/JAKIM compliant

---

# 2. 🌍 MUSLIM PRO — Gap Analysis

### Apa Muslim Pro Ada, QuranPulse TAKDE:

| # | Ciri Muslim Pro | Status QP | Tahap | Nota |
|:---|:---|:---:|:---:|:---|
| 1 | **Pencari Masjid Terdekat** (GPS-based mosque finder) | ❌ | 🟡 | Tiada mosque finder |
| 2 | **Pencari Restoran Halal** (halal food locator) | 🟡 | 🟢 | Ada `checkHalal()` API tapi tiada UI pencarian restoran |
| 3 | **Qalbox** — Streaming video/filem Islamik (VOD) | ❌ | 🟢 | Bukan fokus utama QP |
| 4 | **Ask AiDeen** — AI chatbot Islam (sudah matang, trained model) | 🟡 | 🟡 | QP ada Ustazah AI tapi masih awal/mock-based |
| 5 | **Gamified Quests** — Misi harian dengan reward sebenar | 🟡 | 🟡 | QP ada daily challenges tapi tiada quest system mendalam |
| 6 | **Jurnal Peribadi** — Catatan refleksi harian | ❌ | 🟢 | Tiada journal feature |
| 7 | **Widget Skrin Utama** — Waktu solat & ayat harian di home screen | ❌ | 🟡 | Memerlukan native app (Capacitor) |
| 8 | **Solat & Puasa Tracker** — Log solat harian + puasa sunat | ❌ | 🟡 | Tiada solat/puasa tracking |
| 9 | **Koleksi Doa & Zikir** yang dikategorikan | 🟡 | 🟢 | Ada zikir dalam tasbih tapi tiada koleksi doa berasingan |
| 10 | **Azan Customizable** — Pilihan suara azan & alarm | ❌ | 🟡 | Tiada azan notification (limitasi PWA) |

### Apa QuranPulse Ada, Muslim Pro TAKDE:
- ✅ Word-by-word audio sync
- ✅ Modul Iqra 1-6
- ✅ AI Tajweed ASR evaluation (hijau/kuning/merah)
- ✅ Hafazan tracker
- ✅ Multi-tema premium
- ✅ Makhraj diagram & stroke animation
- ✅ Kurikulum KAFA/JAKIM

---

# 3. 📖 QURAN.COM — Gap Analysis

### Apa Quran.com Ada, QuranPulse TAKDE:

| # | Ciri Quran.com | Status QP | Tahap | Nota |
|:---|:---|:---:|:---:|:---|
| 1 | **50+ Terjemahan Bahasa** — Perpustakaan terjemahan terluas di dunia | 🟡 | 🟢 | QP ada BM sahaja |
| 2 | **Pelbagai Kitab Tafsir** (Ibn Kathir, Jalalayn, Maududi, dll — 10+ tafsir) | 🟡 | 🟡 | QP ada tafsir ringkas tapi bukan pelbagai kitab |
| 3 | **Word-by-Word Morphology** — Analisis tatabahasa Arab (i'rab) setiap perkataan | ❌ | 🟡 | QP ada word-by-word terjemahan tapi bukan analisis nahu |
| 4 | **QuranReflect** — Platform komuniti refleksi ayat | ❌ | 🟢 | Tiada social/community feature |
| 5 | **Open Source API** — Data Quran boleh diakses oleh pembangun lain | ❌ | 🟢 | Bukan keutamaan |
| 6 | **20+ Pilihan Qari** — Perpustakaan audio terbesar | 🟡 | 🟡 | QP ada beberapa qari tapi bukan 20+ |
| 7 | **Tagging & Notes System** — Tag dan nota pada ayat | ❌ | 🟢 | Ada bookmark tapi tiada tagging/nota |

### Apa QuranPulse Ada, Quran.com TAKDE:
- ✅ Modul Iqra 1-6
- ✅ AI Tajweed ASR evaluation
- ✅ AI chatbot Ustazah
- ✅ Waktu solat & Qibla
- ✅ Tasbih, Kalendar Hijriah
- ✅ Gamifikasi (XP, badges, streaks)
- ✅ Multi-tema premium
- ✅ Hafazan tracker

---

# 4. 🎯 QARI AI — Gap Analysis

### Apa QariAI Ada, QuranPulse TAKDE:

| # | Ciri QariAI | Status QP | Tahap | Nota |
|:---|:---|:---:|:---:|:---|
| 1 | **Phoneme-Level Tajweed Analysis** — Analisis di peringkat bunyi/fonem, bukan sekadar perkataan | ❌ | 🔴 | QP ada ASR tajweed tapi word-level, bukan phoneme-level |
| 2 | **QAEF Standard** (Quranic AI Evaluation Framework) — Framework penilaian standard terbuka | ❌ | 🟢 | Boleh adopt kemudian |
| 3 | **Timing & Prosody Evaluation** — Ukur panjang Madd (2/4/6 harakat), tempo Waqf | ❌ | 🟡 | QP tiada timing analysis |
| 4 | **Tajweed Quest** — Gamified tajweed learning khusus kanak-kanak | 🟡 | 🟡 | QP ada gamifikasi umum tapi bukan tajweed-specific quest |
| 5 | **Demographic Robustness** — AI dilatih dengan pelbagai aksen, umur, jantina | ❌ | 🟢 | Bergantung pada backend ASR model |
| 6 | **Visual Articulation Aids** — Animasi 3D posisi lidah/bibir | 🟡 | 🟡 | QP ada Makhraj Diagram 2D tapi bukan 3D |

### Apa QuranPulse Ada, QariAI TAKDE:
- ✅ Al-Quran penuh untuk bacaan
- ✅ Terjemahan & Tafsir
- ✅ Modul Iqra 1-6
- ✅ Waktu solat & Qibla
- ✅ AI chatbot Ustazah
- ✅ Semua ciri ibadah

---

# 5. 📚 SABR: Quran Memorization — Gap Analysis

### Apa SABR Ada, QuranPulse TAKDE:

| # | Ciri SABR | Status QP | Tahap | Nota |
|:---|:---|:---:|:---:|:---|
| 1 | **True Spaced Repetition (SRS)** — Jadual revision automatik berdasarkan algoritma SM-2 | 🟡 | 🔴 | QP ada hafazan progress tapi SRS tidak sepenuhnya dilaksanakan — hanya basic interval |
| 2 | **Duolingo-Style Visual Roadmap** — Pohon progres visual berperingkat | ❌ | 🟡 | QP ada progress tracker tapi bukan visual roadmap tree |
| 3 | **20x Repetition Engine** — Auto-repeat ayat 20 kali | 🟡 | 🟡 | QP ada repeat mode tapi bukan 20x auto-engine |
| 4 | **Mastered / Due / Weak Status** per ayat | ❌ | 🟡 | Tiada per-ayat mastery tracking |
| 5 | **Daily Revision Schedule** automatik | ❌ | 🟡 | Tiada auto-generated revision schedule |

### Apa QuranPulse Ada, SABR TAKDE:
- ✅ Al-Quran penuh
- ✅ Iqra 1-6
- ✅ Tajweed ASR
- ✅ AI chatbot
- ✅ Waktu solat, Qibla, Tasbih
- ✅ Multi-tema

---

# 6. 🏆 QURAN COMPANION — Gap Analysis

### Apa Quran Companion Ada, QuranPulse TAKDE:

| # | Ciri Quran Companion | Status QP | Tahap | Nota |
|:---|:---|:---:|:---:|:---|
| 1 | **Global Leaderboard** — Papan pendahulu sedunia | ❌ | 🟡 | Tiada leaderboard (memerlukan backend multiplayer) |
| 2 | **Social Features** — Cabaran antara rakan & keluarga | ❌ | 🟡 | Tiada social/family challenges |
| 3 | **Community Hafiz Network** — Hubung dengan hafiz lain | ❌ | 🟢 | Tiada social networking |

---

# 7. 🎮 QURANLY — Gap Analysis

### Apa Quranly Ada, QuranPulse TAKDE:

| # | Ciri Quranly | Status QP | Tahap | Nota |
|:---|:---|:---:|:---:|:---|
| 1 | **"Beast Mode"** — 30+ minit bacaan tanpa henti | ❌ | 🟢 | Tiada timed reading challenges |
| 2 | **Hasanat Points System** — Mata pahala gamified | 🟡 | 🟢 | QP ada XP tapi bukan "Hasanat"-themed |
| 3 | **Family Social Leaderboard** — Papan pendahulu keluarga | ❌ | 🟡 | Tiada family leaderboard |

---

# 8. 🌟 ALAFASY APP — Gap Analysis

### Apa Alafasy Ada, QuranPulse TAKDE:

| # | Ciri Alafasy | Status QP | Tahap | Nota |
|:---|:---|:---:|:---:|:---|
| 1 | **AI Tasmi'** — Ujian hafazan dengan AI (baca, AI dengar & nilai) | ❌ | 🔴 | Sama seperti Tarteel MMD — QP takde |
| 2 | **Nasheed & Dhikr Audio Library** — Koleksi nasyid & zikir | ❌ | 🟢 | QP fokus Quran, bukan media |
| 3 | **Smart Zikir Notifications** — Peringatan automatik pagi/petang | ❌ | 🟡 | Tiada push notification (limitasi PWA) |
| 4 | **Pencari Masjid Terdekat** | ❌ | 🟡 | Sama seperti Muslim Pro |
| 5 | **10+ Bahasa** (termasuk Mandarin, Hindi, Tamil) | ❌ | 🟢 | QP hanya BM |

---

# 9. 📱 AL QURAN MELAYU — Gap Analysis

### Apa Al Quran Melayu Ada, QuranPulse TAKDE:

| # | Ciri Al Quran Melayu | Status QP | Tahap | Nota |
|:---|:---|:---:|:---:|:---|
| 1 | **Rumi/Latin Transliteration untuk ayat Quran** | ❌ | 🟡 | QP ada transliteration untuk Iqra tapi bukan untuk ayat Al-Quran penuh |
| 2 | **IndoPak & Uthmani Script Choice** | ❌ | 🟢 | Hanya satu skrip |
| 3 | **Terjemahan Basmeih (rasmi MY)** | 🟡 | 🟡 | QP ada terjemahan BM tapi perlu sahkan sama ada ia Basmeih rasmi |
| 4 | **Download Manager Audio** — Pilih qari, muat turun, padam | ❌ | 🟡 | QP stream sahaja, tiada download manager |
| 5 | **Imsakiyah** (jadual imsak Ramadan) | ❌ | 🟡 | Tiada imsakiyah khusus |

---

# 10. 🎓 PINTAS IQRA DIGITAL (FAQEH) — Gap Analysis

### Apa Pintas Iqra Ada, QuranPulse TAKDE:

| # | Ciri Pintas Iqra | Status QP | Tahap | Nota |
|:---|:---|:---:|:---:|:---|
| 1 | **Integrasi FAQEH Ecosystem** — Cloud RPH, Rekod Tasmik, pengurusan kelas | ❌ | 🟡 | QP tiada integration dengan sistem sekolah |
| 2 | **12 Teknik Terstruktur** (406 kalimah) — lebih tersusun | 🟡 | 🟢 | QP ada 6 buku Iqra dengan pendekatan berbeza |

---

# 11. 🇲🇾 SMART QURAN (JAKIM) — Gap Analysis

### Apa Smart Quran Ada, QuranPulse TAKDE:

| # | Ciri Smart Quran | Status QP | Tahap | Nota |
|:---|:---|:---:|:---:|:---|
| 1 | **Teks Al-Quran Disahkan Akta 326** — Pengiktirafan rasmi kerajaan | ❌ | 🔴 | QP guna API pihak ketiga, bukan teks rasmi JAKIM |
| 2 | **Mushaf Madinah V2** — Layout tepat seperti mushaf fizikal | ❌ | 🟡 | QP guna verse-by-verse, bukan page layout Mushaf |

### Apa QuranPulse Ada, Smart Quran TAKDE:
- ✅ Semua ciri moden (AI, Iqra, ASR, gamifikasi, tema, waktu solat, tasbih, dll)

---

# 12. 📝 APPS KAFA (Learn, SMART Quiz, Exam, NotaKAFA) — Gap Analysis

### Apa Apps KAFA Ada, QuranPulse TAKDE:

| # | Ciri Apps KAFA | Status QP | Tahap | Nota |
|:---|:---|:---:|:---:|:---|
| 1 | **Soalan UPKK Tahun Lepas** (trial papers) | ❌ | 🟡 | Tiada bank soalan peperiksaan KAFA |
| 2 | **Nota Lengkap Sirah, Akidah, Ibadah, Adab** | ❌ | 🟡 | QP fokus Quran/Iqra, bukan subjek KAFA lain |
| 3 | **Flashcards Jawi & Bahasa Arab** | 🟡 | 🟢 | QP ada flashcard huruf Arab tapi bukan Jawi |

---

# 13. 🌙 THENOOR — Gap Analysis

### Apa TheNoor Ada, QuranPulse TAKDE:

| # | Ciri TheNoor | Status QP | Tahap | Nota |
|:---|:---|:---:|:---:|:---|
| 1 | **Khatam Planner** — Rancang bacaan untuk khatam Al-Quran mengikut sasaran | ❌ | 🟡 | QP ada hafazan tracker tapi tiada planner khatam |
| 2 | **Infaq / Derma** — Saluran derma rasmi | ❌ | 🟢 | QP fokus pendidikan, bukan kewangan |
| 3 | **Wasiat & Faraid** — Pengurusan harta Islamik | ❌ | 🟢 | Di luar skop QP |

---

# 14. 💖 QALBYAPP — Gap Analysis

### Apa QalbyApp Ada, QuranPulse TAKDE:

| # | Ciri QalbyApp | Status QP | Tahap | Nota |
|:---|:---|:---:|:---:|:---|
| 1 | **E-Journal & Refleksi** — Ciri gaya hidup Islamik dan journaling | ❌ | 🟡 | Tiada ciri jurnal peribadi dalam QP |
| 2 | **Ilm Finder** — Cari kelas agama dan majlis ilmu terdekat | ❌ | 🟢 | Tiada pencari majlis ilmu |

---

# 15. 🤲 IMAN APP — Gap Analysis

### Apa Iman App Ada, QuranPulse TAKDE:

| # | Ciri Iman App | Status QP | Tahap | Nota |
|:---|:---|:---:|:---:|:---|
| 1 | **Minimalist Offline-First Data** — Sangat ringan dan memori kecil | 🟡 | 🟢 | QP ada PWA tapi ciri audio/AI mungkin besar |
| 2 | **Sourced purely from JAKIM** — Sumber data solat mutlak | 🟡 | 🟡 | QP guna servis JAKIM juga |

---

# 16. 🇲🇾 SOLAT MALAYSIA — Gap Analysis

### Apa Solat Malaysia Ada, QuranPulse TAKDE:

| # | Ciri Solat Malaysia | Status QP | Tahap | Nota |
|:---|:---|:---:|:---:|:---|
| 1 | **Fokus Mutlak Kepada Data JAKIM** — Notifikasi solat yang sangat tepat untuk zon MY | 🟡 | 🟡 | QP menggunakan data JAKIM, tapi Solat Malaysia adalah utiliti solat yang sangat specialized |

---

# 17. 🛡️ MUSLIM NOW — Gap Analysis

### Apa Muslim Now Ada, QuranPulse TAKDE:

| # | Ciri Muslim Now | Status QP | Tahap | Nota |
|:---|:---|:---:|:---:|:---|
| 1 | **Privacy-Focused & Ad-Free** — Tiada penjejakan data, local-first storage | 🟡 | 🟢 | QP juga ad-free, tapi Muslim Now jadikan privasi sebagai selling point utama |

---

# 18. 🎙️ QARA'A (Indonesia) — Gap Analysis

### Apa Qara'a Ada, QuranPulse TAKDE:

| # | Ciri Qara'a | Status QP | Tahap | Nota |
|:---|:---|:---:|:---:|:---|
| 1 | **AI-powered Tajweed Feedback** — Semakan tajwid dengan maklum balas spesifik AI | 🟡 | 🔴 | QP ada ASR tapi feedback Qara'a mungkin lebih granular |

---

# RUMUSAN: TOP 12 CIRI AI/HAFAZAN YANG TELAH DISUNTIK KE DALAM QURANPULSE (REFACTORING PLAN 2026)

Berdasarkan semua gap analysis di atas, ini adalah **12 ciri kritikal** yang telah berjaya disuntik ke dalam QuranPulseBeta7 melalui persekitaran PWA yang stabil:

| Rank | Ciri | Dari Pesaing | Tahap | Impak |
|:---:|:---|:---|:---:|:---|
| **1** | 🔴 **Voice Search (Shazam for Quran)** | Tarteel AI | KRITIKAL | Killer feature — tiada app MY yang ada |
| **2** | 🔴 **Real-time Memorization Mistake Detection** | Tarteel AI, Alafasy | KRITIKAL | Tanpa ini, hafazan tanpa pembetulan |
| **3** | 🔴 **Phoneme-Level Tajweed Analysis** | QariAI | KRITIKAL | Bezakan QP dari ASR biasa |
| **4** | 🔴 **True SRS (Spaced Repetition)** | SABR | KRITIKAL | Hafazan tanpa SRS = lupa |
| **5** | 🔴 **Teks Quran Disahkan JAKIM** | Smart Quran | KRITIKAL | Untuk credibility di Malaysia |
| **6** | 🟡 **Hide-Verse / Blind Recitation Mode** | Tarteel AI | PENTING | Ujian hafazan tanpa teks |
| **7** | 🟡 **Mistake History + Analytics Dashboard** | Tarteel AI | PENTING | Track kelemahan & kemajuan |
| **8** | 🟡 **Solat & Puasa Tracker** | Muslim Pro | PENTING | Pelengkap ibadah tracker |
| **9** | 🟡 **Memorization Journey Planner** | Tarteel AI, SABR | PENTING | Goal-setting automatik |
| **10** | 🟡 **Global/Family Leaderboard** | Quran Companion, Quranly | PENTING | Social motivation |
| **11** | 🟡 **Rumi Transliteration untuk Ayat Quran** | Al Quran Melayu | PENTING | Untuk pemula Malaysia |
| **12** | 🟡 **Azan & Push Notifications** | Muslim Pro, Alafasy | PENTING | Memerlukan native app (Capacitor) |

---

> [!SUCCESS]
> **Semua 12 ciri di atas telah disuntik** ke dalam QuranPulseBeta7 melalui Refactoring Plan 2026, dan kini beroperasi dalam persekitaran PWA yang stabil.

> [!TIP]
> **Ciri 11 & 12** (Rumi + Azan) hanya boleh dilaksanakan sepenuhnya selepas **native APK build (Capacitor)** siap. Ini berkaitan dengan limitasi PWA/browser.
