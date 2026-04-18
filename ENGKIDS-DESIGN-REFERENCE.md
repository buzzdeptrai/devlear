# English Fun - Design Reference Guide

> Tài liệu tham khảo design cho ứng dụng học tiếng Anh dành cho trẻ em (6+).
> Dùng làm blueprint khi xây dựng dự án tương tự với Claude CLI.

---

## 1. Tổng Quan Dự Án

**Mục tiêu**: App học tiếng Anh cho trẻ em Việt Nam, chạy trên trình duyệt, không cần build system.

**Stack**: Pure HTML + CSS + Vanilla JS (zero dependencies, zero build tools)

**Quy mô**:
| File | Dòng | Chức năng |
|------|------|-----------|
| `index.html` | 773 | Layout, tất cả sections |
| `styles.css` | 3036 | Design system hoàn chỉnh |
| `app.js` | 3556 | Logic chính, navigation, quiz, spelling |
| `data.js` | 535 | 20 chủ đề, 200+ từ vựng, 8 bài hát |
| Game modules (6 files) | ~1500 | Word chain, true/false, flashcard, listening, sentence builder, achievements |
| `spaced-repetition.js` | 185 | Hệ thống ôn tập SRS |
| `parent-dashboard.js` | 198 | Dashboard phụ huynh |

**Thế mạnh chính**:
1. **Zero-dependency** - Mở file là chạy, không cần npm/webpack
2. **Child-friendly UI** - Glassmorphism + emoji + màu sắc tươi sáng
3. **Gamification đầy đủ** - 7 game modes, streak, achievements, scoring
4. **Đa giác quan** - Visual (emoji/hình), Audio (phát âm), Kinesthetic (tương tác)
5. **PWA-ready** - Service worker, có thể cài như app trên điện thoại
6. **Parent Dashboard** - PIN-protected, theo dõi tiến trình con

---

## 2. Design System

### 2.1 Color Palette

```css
:root {
  /* Primary Colors - Tươi sáng, thu hút trẻ em */
  --primary: #FF6B6B;        /* Coral đỏ - CTA chính */
  --secondary: #4ECDC4;      /* Teal xanh - Accent phụ */
  --accent: #FFE66D;         /* Vàng nhạt - Highlight, điểm số */
  --success: #6BCB77;        /* Xanh lá - Đúng/thành công */
  --info: #4D96FF;           /* Xanh dương - Thông tin */

  /* Background */
  --bg-gradient: linear-gradient(135deg, #FFF5E1 0%, #FFDEE9 100%);
  /* Gradient ấm từ vàng kem → hồng nhạt, tạo cảm giác vui vẻ */

  /* Glassmorphism */
  --glass-bg: rgba(255, 255, 255, 0.7);
  --glass-border: rgba(255, 255, 255, 0.4);
  --card-shadow: 0 15px 35px rgba(255, 107, 107, 0.15);

  /* Border Radius - Bo tròn mạnh cho kid-friendly */
  --radius-lg: 35px;
  --radius-md: 25px;
}
```

**Nguyên tắc màu cho trẻ em**:
- Tránh màu tối, đậm quá → dùng pastel/tươi sáng
- Gradient ấm (vàng-hồng) tạo cảm giác an toàn
- Shadow dùng tint color (rgba của primary) thay vì đen

### 2.2 Typography

```css
/* Font: Outfit - Rounded, friendly, dễ đọc */
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;700&display=swap');

body {
  font-family: 'Outfit', sans-serif;
  line-height: 1.6;
  color: #2D3436;
}

/* Logo - Gradient text */
.logo {
  font-size: 1.8rem;
  font-weight: 800;
  background: linear-gradient(45deg, var(--primary), #FF8E8E);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
```

**Kỹ thuật hay**: Gradient text cho logo bằng `background-clip: text`.

### 2.3 Glassmorphism Pattern

```css
/* Header glass */
header {
  background: var(--glass-bg);           /* rgba trắng mờ */
  backdrop-filter: blur(15px);           /* Blur nền phía sau */
  border-bottom: 2px solid var(--glass-border);
  position: sticky;
  top: 0;
  z-index: 1000;
}

/* Navigation bar glass */
.nav-items {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(20px);
  border-radius: 50px;                   /* Pill shape */
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.5);
}
```

### 2.4 Background Decorations

```css
/* Blob decorations phía sau content - tạo depth */
body::before, body::after {
  content: '';
  position: fixed;
  width: 300px;
  height: 300px;
  border-radius: 50%;
  filter: blur(80px);
  z-index: -1;
  opacity: 0.5;
}

body::before {
  top: -100px; left: -100px;
  background: var(--primary);       /* Blob đỏ góc trên-trái */
}

body::after {
  bottom: -100px; right: -100px;
  background: var(--secondary);     /* Blob xanh góc dưới-phải */
}
```

---

## 3. Component Patterns

### 3.1 Flashcard (Thẻ Từ Vựng)

```css
.flashcard {
  background: white;
  border-radius: var(--radius-lg);      /* 35px - rất tròn */
  padding: 35px;
  text-align: center;
  box-shadow: var(--card-shadow);
  transition: transform 0.3s ease;
  cursor: pointer;
}

.flashcard:hover {
  transform: translateY(-5px);           /* Nổi lên khi hover */
}

.flashcard .emoji {
  font-size: 4rem;                       /* Emoji to, dễ nhìn */
  margin-bottom: 15px;
  display: block;
}

.flashcard .word {
  font-size: 1.5rem;
  font-weight: 700;
  color: #2D3436;
}

.flashcard .vietnamese {
  color: #999;
  font-size: 1.1rem;
  margin-top: 8px;
}
```

**Study Mode** (1 card lớn, có navigation):
```css
.study-mode-container .flashcard {
  max-width: 500px;
  margin: 0 auto;
  padding: 40px;
}

.study-mode-container .flashcard .emoji {
  font-size: 6rem;                       /* Lớn hơn grid mode */
}

.study-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
}
```

### 3.2 Category Selector (Chọn Chủ Đề)

```css
.category-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
  padding: 0 20px;
  margin-bottom: 25px;
}

.category-btn {
  background: white;
  border: 2px solid #eee;
  padding: 10px 20px;
  border-radius: 50px;                   /* Pill buttons */
  cursor: pointer;
  font-weight: 600;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.category-btn.active {
  background: var(--primary);
  color: white;
  border-color: var(--primary);
  box-shadow: 0 5px 15px rgba(255, 107, 107, 0.3);
}
```

### 3.3 Feature Card (Card trang Home)

```css
.feature-card {
  background: white;
  border-radius: var(--radius-md);       /* 25px */
  padding: 30px;
  text-align: center;
  box-shadow: var(--card-shadow);
  cursor: pointer;
  transition: all 0.3s ease;
}

.feature-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 25px 50px rgba(255, 107, 107, 0.2);
}

.feature-card .icon {
  font-size: 3rem;
  margin-bottom: 15px;
}

.feature-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  padding: 0 20px;
  max-width: 900px;
  margin: 0 auto;
}
```

### 3.4 Quiz Options

```css
.quiz-options {
  display: grid;
  grid-template-columns: 1fr 1fr;       /* 2 cột */
  gap: 12px;
  max-width: 500px;
  margin: 0 auto;
  padding: 0 20px;
}

.quiz-option {
  background: white;
  border: 3px solid #eee;
  border-radius: 20px;
  padding: 18px;
  font-size: 1.2rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

/* Feedback states */
.quiz-option.correct {
  background: #d4edda;
  border-color: var(--success);
  animation: correctPulse 0.5s ease;
}

.quiz-option.wrong {
  background: #f8d7da;
  border-color: #e74c3c;
  animation: shake 0.5s ease;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-8px); }
  75% { transform: translateX(8px); }
}

@keyframes correctPulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
}
```

### 3.5 Bottom Navigation (Floating Pill)

```css
nav {
  position: fixed;
  bottom: 25px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1001;
}

.nav-btn {
  padding: 12px 20px;
  border-radius: 30px;
  min-height: 44px;                      /* Touch target cho mobile */
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.nav-btn.active {
  background: var(--primary);
  color: white;
  box-shadow: 0 8px 15px rgba(255, 107, 107, 0.3);
  transform: translateY(-2px);
}
```

### 3.6 Score & Streak Display

```css
/* Pill-shaped stat badges */
.streak-display, .score-display {
  background: white;
  padding: 10px 18px;
  border-radius: 50px;
  box-shadow: 0 8px 15px rgba(0, 0, 0, 0.05);
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 6px;
}

.streak-display {
  border: 3px solid #FF9500;
}

/* Hot streak animation */
.streak-display.hot {
  background: linear-gradient(135deg, #FF9500, #FF6B00);
  color: white;
  animation: pulse-fire 1.5s ease-in-out infinite;
}
```

---

## 4. Animation Patterns

### 4.1 Micro-interactions

```css
/* Hover lift effect - dùng cho cards */
.card:hover {
  transform: translateY(-5px);
}

/* Active button bounce */
.nav-btn {
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  /* cubic-bezier overshoot tạo cảm giác "bouncy" */
}

/* Correct answer pulse */
@keyframes correctPulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
}

/* Wrong answer shake */
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-8px); }
  75% { transform: translateX(8px); }
}

/* Streak fire pulse */
@keyframes pulse-fire {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}
```

### 4.2 Celebration (Confetti)

```javascript
// Hiệu ứng pháo hoa khi đạt điểm cao
function showCelebration() {
  const celebration = document.getElementById('celebration');
  const emojis = ['🎉', '⭐', '🎊', '🏆', '💫', '✨'];
  for (let i = 0; i < 20; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    particle.style.left = Math.random() * 100 + '%';
    particle.style.animationDelay = Math.random() * 0.5 + 's';
    celebration.appendChild(particle);
  }
}
```

---

## 5. Layout Architecture

### 5.1 Single Page App Structure

```html
<body>
  <!-- Background blobs (CSS pseudo-elements) -->

  <!-- Sticky Header: Logo + Stats -->
  <header>
    <div class="header-content">
      <div class="logo">English Fun</div>
      <div class="header-stats">
        <div class="streak-display">streak</div>
        <div class="score-display">score</div>
      </div>
    </div>
  </header>

  <!-- Floating Bottom Nav -->
  <nav>
    <div class="nav-items">
      <button data-section="home">Home</button>
      <button data-section="vocabulary">Vocabulary</button>
      <button data-section="songs">Songs</button>
      <button data-section="games">Games</button>
      <button data-section="parent">Parent</button>
    </div>
  </nav>

  <!-- Content Sections (show/hide) -->
  <main>
    <section id="home" class="section active">...</section>
    <section id="vocabulary" class="section">...</section>
    <section id="songs" class="section">...</section>
    <section id="games" class="section">...</section>
    <section id="parent-section" class="section">...</section>
  </main>
</body>
```

**Navigation Pattern**: Toggle `display: none/block` + class `active` cho sections.

### 5.2 Responsive Breakpoints

```css
/* Mobile-first, hide nav text trên mobile */
@media (max-width: 768px) {
  .nav-btn .text { display: none; }
  .flashcard { padding: 20px; }
  .flashcard .emoji { font-size: 3rem; }
}
```

---

## 6. Data Architecture

### 6.1 Vocabulary Data Schema

```javascript
const vocabularyData = {
  categoryKey: {
    title: "Tên Tiếng Việt",
    titleEn: "English Title",
    icon: "emoji",
    words: [
      {
        word: "english word",
        vietnamese: "nghĩa tiếng Việt",
        emoji: "emoji",                   // Visual representation
        ipa: "/phonetic/",                 // IPA pronunciation
        example: "Example sentence.",      // Câu ví dụ EN
        exampleVn: "Câu ví dụ VN.",       // Câu ví dụ VN
        // Optional fields:
        iconUrl: "assets/icons/x.svg",    // Custom icon thay emoji
        color: "#hex",                    // Cho category colors
        number: 1                         // Cho category numbers
      }
    ]
  }
};
```

**20 categories**: animals, colors, numbers, fruits, bodyParts, food, family, clothes, weather, school, transport, house, days, shapes, toys, verbs, nature, sports, jobs, seasons, emotionsPicture, greetings, classroom

### 6.2 Pronunciation System

```javascript
// Tier 1: Free Dictionary API (real audio)
async function playPronunciation(word) {
  const response = await fetch(
    `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`
  );
  const audio = new Audio(audioUrl);
  await audio.play();
}

// Tier 2: Web Speech API (fallback)
function speakWord(word) {
  const utterance = new SpeechSynthesisUtterance(word);
  utterance.rate = 0.8;     // Chậm hơn cho trẻ em
  utterance.pitch = 1.1;    // Cao hơn chút
  speechSynthesis.speak(utterance);
}
```

### 6.3 State Persistence (localStorage)

```javascript
// Các key localStorage:
'englishAppScore'       // Tổng điểm (number)
'englishAppStreak'      // Streak data (JSON object)
'srsData'               // Spaced Repetition data
'achievementData'       // Huy hiệu đã đạt
'parentPIN'             // PIN phụ huynh (default: 1234)
```

---

## 7. Game Modes (7 loại)

| # | Game | Mô tả | Điểm |
|---|------|--------|------|
| 1 | **Quiz** | Chọn đáp án đúng (4 quiz types: emoji, listening, VN→EN, EN→VN) | +10/câu |
| 2 | **Spelling** | Gõ từ hoặc sắp xếp chữ cái | +15/từ |
| 3 | **Word Chain** | Nối từ theo chữ cái (2 levels) | +10-20/từ |
| 4 | **True/False Rush** | Swipe đúng/sai, tốc độ tăng dần | +10/câu |
| 5 | **Flashcard Interactive** | Click emoji bay quanh từ, có timer + combo | +10-20/câu |
| 6 | **Listening** | Nghe phát âm, chọn hình đúng | +10/câu |
| 7 | **Sentence Builder** | Sắp xếp từ thành câu hoàn chỉnh | +15/câu |

### Game Flow Pattern

```
Start Screen → Category Select → Playing → Result Screen → Restart
     ↓              ↓               ↓            ↓
  Feature Card   Pill buttons   Quiz container  Score + Stars + Replay
```

---

## 8. Gamification Systems

### 8.1 Streak System
- Track consecutive days of activity
- Fire animation (pulsing orange) khi streak >= 7 ngày
- Auto-reset nếu miss 1 ngày

### 8.2 Achievement Badges
- Unlock dựa trên milestones (số từ học, điểm, streak)
- Hiển thị grid trên trang Home

### 8.3 Spaced Repetition (SRS)
- SM-2 algorithm cho ôn tập từ vựng
- Prompt "có X từ cần ôn" trên trang Home
- Tự động schedule review intervals

### 8.4 Wrong Answer Review
- Sau mỗi game, hiển thị các từ đã sai
- Tạo cơ hội ôn lại trước khi tiếp tục

### 8.5 Parent Dashboard
- PIN-protected (mặc định: 1234)
- Hiển thị: từ đã học, streak, tổng điểm, huy hiệu
- Biểu đồ hoạt động tuần + từ cần cải thiện

---

## 9. Kỹ Thuật Nổi Bật

### 9.1 Audio Caching
```javascript
const audioCache = new Map();
// Preload audio khi chuyển category
function preloadAudio(category) {
  const words = vocabularyData[category].words;
  words.forEach(w => fetchAndCacheAudio(w.word));
}
```

### 9.2 Touch-Optimized
```css
.nav-btn {
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
  min-height: 44px;          /* Apple's recommended touch target */
  user-select: none;
}
```

### 9.3 PWA Support
```html
<link rel="manifest" href="manifest.json">
<meta name="theme-color" content="#FF6B6B">
<meta name="apple-mobile-web-app-capable" content="yes">
```

### 9.4 Custom Icons (SVG)
Khi emoji không đủ biểu đạt, dùng custom SVG icons:
```javascript
// Data field: iconUrl thay vì emoji
{ word: "head", vietnamese: "đầu", iconUrl: "assets/icons/head.svg" }
// Render: kiểm tra iconUrl trước, fallback về emoji
```

---

## 10. Checklist Khi Dùng Làm Template

- [ ] Copy color palette CSS variables
- [ ] Copy glassmorphism pattern cho header/nav
- [ ] Copy flashcard component + hover animation
- [ ] Copy category pill-button selector
- [ ] Copy quiz option grid + correct/wrong animations
- [ ] Copy floating bottom nav pattern
- [ ] Copy streak/score pill-badge pattern
- [ ] Copy background blob decorations
- [ ] Adapt vocabulary data schema cho nội dung mới
- [ ] Adapt game flow pattern: Start → Play → Result → Restart
- [ ] Add localStorage persistence cho user progress
- [ ] Add pronunciation system (Dictionary API + Speech API fallback)
- [ ] Add parent dashboard nếu target audience là trẻ em

---

## 11. Lưu Ý Khi Áp Dụng

1. **Font**: Chọn rounded font (Outfit, Nunito, Quicksand) - trẻ em thích nét tròn
2. **Emoji làm visual**: Không cần assets phức tạp, emoji đủ cho MVP
3. **Màu sắc**: Pastel + tươi sáng, tránh contrast quá mạnh
4. **Animation**: Nhẹ nhàng, bouncy - tạo cảm giác "alive"
5. **Touch targets**: Tối thiểu 44px cho mobile
6. **Border radius**: Càng tròn càng kid-friendly (25-35px)
7. **Feedback tức thì**: Shake khi sai, pulse khi đúng, confetti khi hoàn thành
8. **No build tools**: Vanilla HTML/CSS/JS cho phép iterate nhanh
