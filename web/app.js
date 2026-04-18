/* =============================================================
   DevEnglish - Main Application Logic
   Learning English app for Vietnamese backend developers.
   Adapts to the JSON data structure in data/syllabus.json and
   data/week-01.json (enriched curriculum format).
   ============================================================= */

// ────────────────────────────── Constants ──────────────────────────────

const STORAGE_KEYS = {
    PROGRESS: 'english_progress',
    VOCABULARY: 'english_vocabulary',
    DAILY_LOG: 'english_daily_log',
    LESSON_STATE: 'english_lesson_state',
    SCORE: 'english_score',
    SRS: 'english_srs'
};

const STEP_NAMES = ['warmup', 'vocabulary', 'patterns', 'practice', 'wrapup'];
const STEP_COUNT = STEP_NAMES.length;

const CATEGORY_LABELS = {
    'tech': 'Tech',
    'tech-term': 'Tech',
    'job-title': 'Nghề nghiệp',
    'workplace': 'Công ty',
    'career': 'Sự nghiệp',
    'proficiency': 'Trình độ',
    'action': 'Hành động',
    'role': 'Vai trò',
    'location': 'Địa điểm',
    'work': 'Công việc',
    'project': 'Dự án',
    'product': 'Sản phẩm',
    'time': 'Thời gian',
    'general': 'Chung',
    'meeting': 'Meeting',
    'email': 'Email',
    'greeting': 'Chào hỏi'
};

/** Map fine-grained categories to broad color groups */
function categoryColorGroup(cat) {
    const map = {
        'tech': 'tech', 'tech-term': 'tech', 'action': 'tech',
        'meeting': 'meeting', 'workplace': 'meeting', 'role': 'meeting',
        'email': 'email',
        'greeting': 'greeting', 'location': 'greeting',
        'project': 'project', 'product': 'project', 'work': 'project',
        'job-title': 'project', 'career': 'project', 'proficiency': 'tech',
        'time': 'project', 'general': 'tech'
    };
    return map[cat] || 'tech';
}

const ENCOURAGEMENTS = [
    'Tuyệt vời! Bạn đang làm rất tốt!',
    'Tiếp tục phát huy! Mỗi ngày một tiến bộ!',
    'Xuất sắc! Đừng bỏ cuộc nhé!',
    'Rất giỏi! Cố gắng thêm nữa!',
    'Hay lắm! Bạn sẽ giao tiếp tốt thôi!'
];

const MILESTONES = [
    { id: 'first_lesson', title: 'Bài học đầu tiên', desc: 'Hoàn thành bài học đầu tiên', icon: '&#127941;', check: (p) => p.completedLessons.length >= 1 },
    { id: 'five_words', title: '5 từ vựng', desc: 'Học được 5 từ vựng', icon: '&#128218;', check: (p, v) => v.length >= 5 },
    { id: 'ten_words', title: '10 từ vựng', desc: 'Học được 10 từ vựng', icon: '&#128214;', check: (p, v) => v.length >= 10 },
    { id: 'twenty_words', title: '20 từ vựng', desc: 'Học được 20 từ vựng', icon: '&#128216;', check: (p, v) => v.length >= 20 },
    { id: 'three_streak', title: '3 ngày liên tiếp', desc: 'Học 3 ngày không nghỉ', icon: '&#128293;', check: (p) => p.streakDays >= 3 },
    { id: 'week_complete', title: 'Hoàn thành tuần 1', desc: 'Hoàn thành tất cả bài học tuần 1', icon: '&#127942;', check: (p) => {
        const w1 = p.completedLessons.filter(l => l.startsWith('w01') || l.startsWith('w1d'));
        return w1.length >= 5;
    }},
    { id: 'thirty_min', title: '30 phút tích lũy', desc: 'Học tổng cộng 30 phút', icon: '&#9200;', check: (p) => p.totalMinutes >= 30 },
    { id: 'sixty_min', title: '1 giờ học', desc: 'Học tổng cộng 60 phút', icon: '&#9201;', check: (p) => p.totalMinutes >= 60 },
    { id: 'five_streak', title: '5 ngày liên tiếp', desc: 'Học 5 ngày không nghỉ', icon: '&#128170;', check: (p) => p.streakDays >= 5 },
    { id: 'fifty_words', title: '50 từ vựng', desc: 'Học được 50 từ vựng mới', icon: '&#127775;', check: (p, v) => v.length >= 50 }
];

// Score system
const SCORE_VALUES = {
    FILL_BLANK_CORRECT: 10,
    QUIZ_CORRECT: 10,
    FLASHCARD_STAR: 5,
    LESSON_COMPLETE: 50,
    STREAK_BONUS: 5
};

// Category emoji for flashcards
const CATEGORY_EMOJI = {
    'tech': '\u{1F4BB}', 'tech-term': '\u{1F527}', 'job-title': '\u{1F468}\u{200D}\u{1F4BB}',
    'workplace': '\u{1F3E2}', 'career': '\u{1F4C8}', 'proficiency': '\u{1F3AF}',
    'action': '\u{26A1}', 'role': '\u{1F464}', 'location': '\u{1F4CD}',
    'work': '\u{1F4BC}', 'project': '\u{1F4CB}', 'product': '\u{1F4E6}',
    'time': '\u{23F0}', 'general': '\u{1F4DD}', 'meeting': '\u{1F91D}',
    'email': '\u{2709}\u{FE0F}', 'greeting': '\u{1F44B}'
};

// ────────────────────────────── State ──────────────────────────────

let syllabusData = null;
let weekData = null;
let allWeeksCache = {}; // { weekNum: weekJsonData }
let currentView = 'dashboard';
let currentLessonDay = null;
let currentStep = 0;
let timerInterval = null;
let timerSeconds = 0;
let isReplayMode = false;
let weeklyChart = null;
let wordsPerWeekChart = null;
let timePerDayChart = null;
let wrongAnswers = [];
let listeningMode = 'dictation';
let listeningQuestions = [];
let listeningCurrentIndex = 0;
let listeningScore = 0;
let currentSRSDueWords = [];

// ────────────────────────────── Utilities ──────────────────────────────

/** Format a date to Vietnamese-friendly display */
function formatDateVN(date) {
    const days = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
    const dayName = days[date.getDay()];
    const d = date.getDate();
    const m = date.getMonth() + 1;
    const y = date.getFullYear();
    return `${dayName}, ${d} tháng ${m}, ${y}`;
}

/** Get today's date as YYYY-MM-DD string */
function todayString() {
    return new Date().toISOString().split('T')[0];
}

// ────────────────────── Audio System ──────────────────────────
const audioCache = new Map();

async function speak(text, rate) {
    if (!text) return;
    const words = text.trim().split(/\s+/);
    if (words.length === 1) {
        const played = await playDictionaryAudio(words[0].toLowerCase().replace(/[^a-z'-]/g, ''));
        if (played) return;
    }
    speakWithSpeechAPI(text, rate || 0.9);
}

async function playDictionaryAudio(word) {
    if (!word) return false;
    if (audioCache.has(word)) {
        const cachedUrl = audioCache.get(word);
        if (cachedUrl === null) return false;
        try {
            const audio = new Audio(cachedUrl);
            await audio.play();
            return true;
        } catch (e) { return false; }
    }
    try {
        const resp = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
        if (!resp.ok) { audioCache.set(word, null); return false; }
        const data = await resp.json();
        const phonetics = data[0]?.phonetics || [];
        const audioUrl = phonetics.find(p => p.audio && p.audio.length > 0)?.audio;
        if (!audioUrl) { audioCache.set(word, null); return false; }
        audioCache.set(word, audioUrl);
        const audio = new Audio(audioUrl);
        await audio.play();
        return true;
    } catch (e) {
        audioCache.set(word, null);
        return false;
    }
}

function speakWithSpeechAPI(text, rate) {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate || 0.9;
    speechSynthesis.speak(utterance);
}

function preloadAudio(words) {
    if (!words || words.length === 0) return;
    words.forEach(w => {
        const word = (w.word || w).toLowerCase().replace(/[^a-z'-]/g, '');
        if (word && !audioCache.has(word)) {
            playDictionaryAudio(word).catch(() => {});
        }
    });
}

/** Show toast notification */
function showToast(message, icon) {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-message');
    const toastIcon = document.getElementById('toast-icon');
    toastMsg.textContent = message;
    if (icon) toastIcon.innerHTML = icon;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// ────────────────────── Score System ──────────────────────────
function loadScore() {
    if (STORAGE_KEYS.SCORE in dataCache) {
        return parseInt(dataCache[STORAGE_KEYS.SCORE] || 0, 10);
    }
    return parseInt(localStorage.getItem(STORAGE_KEYS.SCORE) || '0', 10);
}

function addScore(points) {
    const current = loadScore();
    const newScore = current + points;
    saveToStorage(STORAGE_KEYS.SCORE, newScore);
    updateScoreDisplay(newScore, points);
    return newScore;
}

function updateScoreDisplay(total, added) {
    const el = document.getElementById('score-value');
    if (el) el.textContent = total;
    if (added > 0) {
        const popup = document.createElement('div');
        popup.className = 'score-popup';
        popup.textContent = `+${added}`;
        document.body.appendChild(popup);
        setTimeout(() => popup.remove(), 1200);
    }
}

function showCelebration() {
    const container = document.createElement('div');
    container.className = 'celebration-container';
    document.body.appendChild(container);
    const emojis = ['\u{1F389}', '\u{2B50}', '\u{1F38A}', '\u{1F3C6}', '\u{1F4AB}', '\u{2728}', '\u{1F525}', '\u{1F4AA}'];
    for (let i = 0; i < 25; i++) {
        const particle = document.createElement('div');
        particle.className = 'confetti-particle';
        particle.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 0.8 + 's';
        particle.style.animationDuration = (1.5 + Math.random() * 1.5) + 's';
        container.appendChild(particle);
    }
    setTimeout(() => container.remove(), 3500);
}

/** Get a random encouragement message */
function randomEncouragement() {
    return ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
}

/** Safely load data: check dataCache first, fallback to localStorage */
function loadFromStorage(key, fallback) {
    if (key in dataCache) {
        const cached = dataCache[key];
        return (cached !== null && cached !== undefined) ? cached : fallback;
    }
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : fallback;
    } catch {
        return fallback;
    }
}

/** Save data to dataCache + localStorage + Supabase */
function saveToStorage(key, data) {
    dataCache[key] = data;
    localStorage.setItem(key, JSON.stringify(data));
    if (supabaseReady) {
        supabaseSave(key, data);
    }
}

/** Escape single quotes for inline onclick handlers */
function esc(str) {
    return (str || '').replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

/** Escape for HTML attribute values (double-quoted). Does NOT escape single quotes. */
function escAttr(str) {
    return (str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ────────────────────────────── Data Layer ──────────────────────────────

/** Default progress structure */
function defaultProgress() {
    return {
        completedLessons: [],
        streakDays: 0,
        lastStudyDate: '',
        totalMinutes: 0,
        currentWeek: 1,
        currentDay: 1
    };
}

function loadProgress() { return loadFromStorage(STORAGE_KEYS.PROGRESS, defaultProgress()); }
function saveProgress(progress) { saveToStorage(STORAGE_KEYS.PROGRESS, progress); }
function loadVocabulary() { return loadFromStorage(STORAGE_KEYS.VOCABULARY, []); }
function saveVocabulary(vocab) { saveToStorage(STORAGE_KEYS.VOCABULARY, vocab); }
function loadDailyLog() { return loadFromStorage(STORAGE_KEYS.DAILY_LOG, []); }
function saveDailyLog(log) { saveToStorage(STORAGE_KEYS.DAILY_LOG, log); }

/** Calculate streak from daily log */
function calculateStreak(dailyLog) {
    if (dailyLog.length === 0) return 0;

    const sortedDates = [...new Set(dailyLog.map(e => e.date))].sort().reverse();
    const today = todayString();
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    if (sortedDates[0] !== today && sortedDates[0] !== yesterday) return 0;

    let streak = 1;
    for (let i = 0; i < sortedDates.length - 1; i++) {
        const diff = (new Date(sortedDates[i]) - new Date(sortedDates[i + 1])) / 86400000;
        if (diff === 1) { streak++; } else { break; }
    }
    return streak;
}

function updateStreak(progress, dailyLog) {
    progress.streakDays = calculateStreak(dailyLog);
    progress.lastStudyDate = todayString();
    return progress;
}

// ────────────────────────────── Data Loading ──────────────────────────────

async function fetchJSON(path) {
    try {
        const response = await fetch(path);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error(`Failed to load ${path}:`, error);
        return null;
    }
}

async function loadAppData() {
    const progress = loadProgress();
    const currentWeek = progress.currentWeek;

    // Load syllabus + ALL available weeks in parallel (await all)
    const MAX_WEEKS = 24;
    const weekFetches = [];
    for (let w = 1; w <= MAX_WEEKS; w++) {
        weekFetches.push(
            fetchJSON(`data/week-${String(w).padStart(2, '0')}.json`)
                .then(data => { if (data) allWeeksCache[w] = data; })
        );
    }

    const [syllabus] = await Promise.all([
        fetchJSON('data/syllabus.json'),
        Promise.all(weekFetches)
    ]);
    syllabusData = syllabus;

    // Set weekData to current week (or fallback to first available week)
    weekData = allWeeksCache[currentWeek] || allWeeksCache[Object.keys(allWeeksCache).sort((a,b)=>a-b)[0]] || null;
}

/** Load a specific week's data (with cache) and switch weekData to it */
async function loadWeekData(weekNum) {
    if (allWeeksCache[weekNum]) {
        return allWeeksCache[weekNum];
    }
    const data = await fetchJSON(`data/week-${String(weekNum).padStart(2, '0')}.json`);
    if (data) allWeeksCache[weekNum] = data;
    return data;
}

// ────────────────────────────── Navigation ──────────────────────────────

function switchView(viewName) {
    currentView = viewName;
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav-link').forEach(l => {
        l.classList.toggle('active', l.dataset.view === viewName);
    });
    document.querySelectorAll('.mobile-nav-link').forEach(l => {
        l.classList.toggle('active', l.dataset.view === viewName);
    });
    closeMobileNav();

    if (viewName === 'dashboard') {
        // Restore weekData to current week (may have changed during replay)
        const progress = loadProgress();
        const currentWeekData = allWeeksCache[progress.currentWeek];
        if (currentWeekData) weekData = currentWeekData;
        renderDashboard();
    }
    if (viewName === 'vocabulary') renderVocabularyView();
    if (viewName === 'progress') renderProgressView();
    if (viewName === 'listening') renderListeningView();
}

function toggleMobileNav() {
    document.getElementById('mobile-nav-overlay').classList.toggle('open');
}

function closeMobileNav() {
    document.getElementById('mobile-nav-overlay').classList.remove('open');
}

function bindNavigation() {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => switchView(link.dataset.view));
    });
    document.querySelectorAll('.mobile-nav-link').forEach(link => {
        link.addEventListener('click', () => switchView(link.dataset.view));
    });
    document.getElementById('mobile-toggle').addEventListener('click', toggleMobileNav);
    document.querySelectorAll('.btn-see-all').forEach(btn => {
        btn.addEventListener('click', () => switchView(btn.dataset.view));
    });
    document.getElementById('btn-start-lesson').addEventListener('click', () => startLesson());
    document.getElementById('btn-resume-lesson').addEventListener('click', resumeLesson);
    document.getElementById('btn-pause-lesson').addEventListener('click', pauseLesson);
    document.getElementById('btn-back-dashboard').addEventListener('click', () => {
        saveLessonState();
        stopTimer();
        switchView('dashboard');
    });
    document.getElementById('btn-prev-step').addEventListener('click', () => navigateStep(-1));
    document.getElementById('btn-next-step').addEventListener('click', () => navigateStep(1));

    const srsBtn = document.getElementById('btn-srs-review');
    if (srsBtn) srsBtn.addEventListener('click', startSRSReview);

    // Admin: set week/day
    document.getElementById('btn-admin-set-week').addEventListener('click', adminSetWeek);
}

async function adminSetWeek() {
    const weekInput = parseInt(document.getElementById('admin-week').value, 10);
    const dayInput = parseInt(document.getElementById('admin-day').value, 10);
    const statusEl = document.getElementById('admin-status');

    if (isNaN(weekInput) || weekInput < 1 || weekInput > 24) {
        statusEl.textContent = '❌ Tuần không hợp lệ (1–24)';
        return;
    }
    if (isNaN(dayInput) || dayInput < 1 || dayInput > 5) {
        statusEl.textContent = '❌ Ngày không hợp lệ (1–5)';
        return;
    }

    const progress = loadProgress();
    progress.currentWeek = weekInput;
    progress.currentDay = dayInput;
    saveProgress(progress);

    statusEl.textContent = `✅ Đã chuyển sang Tuần ${weekInput}, Ngày ${dayInput}. Đang tải lại...`;
    await loadAppData();
    renderDashboard();
    renderProgressView();
    statusEl.textContent = `✅ Đang ở Tuần ${weekInput}, Ngày ${dayInput}`;
}

// ────────────────────────────── Dashboard ──────────────────────────────

function renderDashboard() {
    const progress = loadProgress();
    const vocabulary = loadVocabulary();
    const dailyLog = loadDailyLog();

    document.getElementById('current-date').textContent = formatDateVN(new Date());

    const streak = calculateStreak(dailyLog);
    document.getElementById('streak-count').textContent = streak;

    // Hot streak
    const streakDisplay = document.getElementById('streak-display');
    if (streakDisplay) streakDisplay.classList.toggle('hot', streak >= 7);

    // Score display
    const scoreEl = document.getElementById('score-value');
    if (scoreEl) scoreEl.textContent = loadScore();

    // SRS prompt
    initSRSForVocabulary();
    const dueWords = getDueWords();
    const srsCard = document.getElementById('srs-prompt-card');
    if (srsCard) {
        if (dueWords.length > 0) {
            srsCard.style.display = 'flex';
            document.getElementById('srs-due-count').textContent = dueWords.length;
        } else {
            srsCard.style.display = 'none';
        }
    }

    document.getElementById('stat-total-words').textContent = vocabulary.length;
    document.getElementById('stat-total-time').textContent = progress.totalMinutes;
    document.getElementById('stat-lessons-done').textContent = progress.completedLessons.length;
    document.getElementById('stat-current-week').textContent = progress.currentWeek;

    renderTodayLesson(progress);
    renderResumeButton();
    renderPastLessons(progress);
    renderWeeklyChart(dailyLog);
    renderRecentVocab(vocabulary);
}

function renderTodayLesson(progress) {
    // Find first incomplete lesson across all weeks
    const completedIds = progress.completedLessons || [];
    const sortedWeeks = Object.keys(allWeeksCache).map(Number).sort((a, b) => a - b);
    let targetWeek = null;
    let targetDay = null;

    for (const wn of sortedWeeks) {
        const wd = allWeeksCache[wn];
        if (!wd || !wd.days) continue;
        for (const d of wd.days) {
            const lid = d.id || `w${String(wn).padStart(2,'0')}d${d.day}`;
            if (!completedIds.includes(lid)) {
                targetWeek = wd;
                targetDay = d;
                break;
            }
        }
        if (targetDay) break;
    }

    // Fallback: last lesson of last week (all done)
    if (!targetDay && sortedWeeks.length > 0) {
        const lastWn = sortedWeeks[sortedWeeks.length - 1];
        targetWeek = allWeeksCache[lastWn];
        targetDay = targetWeek?.days?.[targetWeek.days.length - 1] || null;
    }

    if (!targetWeek || !targetDay) return;

    const lessonId = targetDay.id || `w${String(targetWeek.week).padStart(2,'0')}d${targetDay.day}`;
    const isCompleted = completedIds.includes(lessonId);
    // Update weekData so startLesson uses the correct week
    weekData = targetWeek;

    document.getElementById('today-lesson-title').textContent = targetDay.title;
    document.getElementById('today-lesson-objective').textContent = targetDay.description || '';
    document.getElementById('today-lesson-week').textContent = `Tuần ${targetWeek.week}: ${targetWeek.topic}`;
    document.getElementById('today-lesson-day').textContent = `Ngày ${targetDay.day}`;
    document.getElementById('lesson-duration').textContent = `${targetDay.duration || 30} phút`;

    const btn = document.getElementById('btn-start-lesson');
    btn.innerHTML = '';
    btn.textContent = isCompleted ? 'Học lại ' : 'Bắt đầu học ';
    const arrow = document.createElement('span');
    arrow.className = 'btn-arrow';
    arrow.innerHTML = '&rarr;';
    btn.appendChild(arrow);
}

function renderWeeklyChart(dailyLog) {
    const canvas = document.getElementById('weekly-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const dayLabels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    const today = new Date();
    const dow = today.getDay();
    const mondayOffset = dow === 0 ? -6 : 1 - dow;
    const monday = new Date(today);
    monday.setDate(today.getDate() + mondayOffset);

    const weekDates = [];
    for (let i = 0; i < 7; i++) {
        const d = new Date(monday);
        d.setDate(monday.getDate() + i);
        weekDates.push(d.toISOString().split('T')[0]);
    }

    const minutesData = weekDates.map(date => {
        const entry = dailyLog.find(e => e.date === date);
        return entry ? entry.minutes : 0;
    });

    if (weeklyChart) weeklyChart.destroy();

    weeklyChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: dayLabels,
            datasets: [{
                label: 'Phút học',
                data: minutesData,
                backgroundColor: minutesData.map((_, i) =>
                    weekDates[i] === todayString() ? 'rgba(0,104,114,0.8)' : 'rgba(0,104,114,0.35)'
                ),
                borderColor: 'rgba(0,104,114,1)',
                borderWidth: 1,
                borderRadius: 6,
                borderSkipped: false
            }]
        },
        options: chartOptions('phút')
    });
}

/** Shared chart options factory */
function chartOptions(unit) {
    return {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#ffffff',
                titleColor: '#181c1d',
                bodyColor: '#3e494a',
                borderColor: '#bdc9ca',
                borderWidth: 1,
                cornerRadius: 8,
                padding: 10,
                callbacks: { label: (ctx) => `${ctx.parsed.y} ${unit}` }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: { color: 'rgba(189,201,202,0.3)' },
                ticks: { color: '#3e494a', font: { size: 11 }, callback: (v) => `${v}` }
            },
            x: {
                grid: { display: false },
                ticks: { color: '#3e494a', font: { size: 11 } }
            }
        }
    };
}

function renderRecentVocab(vocabulary) {
    const container = document.getElementById('recent-vocab-list');
    if (vocabulary.length === 0) {
        container.innerHTML = '<p class="empty-state">Chưa có từ vựng nào. Bắt đầu bài học đầu tiên!</p>';
        return;
    }

    const recent = vocabulary.slice(-10).reverse();
    container.innerHTML = recent.map(v => {
        const colorGroup = categoryColorGroup(v.category);
        return `
        <div class="recent-vocab-item">
            <div class="vocab-word-cell">
                <span class="category-badge cat-${colorGroup}">${CATEGORY_LABELS[v.category] || v.category}</span>
                <span class="vocab-word-text">${v.word}</span>
                <span class="vocab-meaning-text">${v.meaning}</span>
            </div>
            <button class="btn-speak" onclick="speak('${esc(v.word)}')" title="Nghe phát âm">&#128264;</button>
        </div>`;
    }).join('');
}

// ────────────────────────────── Lesson View ──────────────────────────────

function startLesson(dayIndex, isReplay) {
    if (!weekData || !weekData.days) return;
    wrongAnswers = [];

    if (dayIndex === undefined || dayIndex === null) {
        const progress = loadProgress();
        dayIndex = Math.min(progress.currentDay - 1, weekData.days.length - 1);
    }

    currentLessonDay = weekData.days[dayIndex];
    if (!currentLessonDay) return;

    isReplayMode = !!isReplay;
    currentStep = 0;
    clearSavedLessonState();
    switchView('lesson');

    const title = currentLessonDay.title;
    const titleEl = document.getElementById('lesson-view-title');
    titleEl.innerHTML = isReplayMode
        ? title + ' <span class="replay-badge">Ôn tập</span>'
        : title;

    startTimer();
    renderStep();
}

function navigateStep(direction) {
    const newStep = currentStep + direction;
    if (newStep < 0 || newStep >= STEP_COUNT) return;
    currentStep = newStep;
    saveLessonState();
    renderStep();
}

function updateStepUI() {
    const fillPercent = ((currentStep + 1) / STEP_COUNT) * 100;
    document.getElementById('step-fill').style.width = `${fillPercent}%`;

    document.querySelectorAll('.step-label').forEach((label, i) => {
        label.classList.remove('active', 'completed');
        if (i === currentStep) label.classList.add('active');
        if (i < currentStep) label.classList.add('completed');
    });

    document.getElementById('step-indicator').textContent = `${currentStep + 1} / ${STEP_COUNT}`;

    document.getElementById('btn-prev-step').disabled = currentStep === 0;
    document.getElementById('btn-next-step').style.display = currentStep === STEP_COUNT - 1 ? 'none' : '';
}

function renderStep() {
    updateStepUI();
    const container = document.getElementById('lesson-step-content');
    const stepName = STEP_NAMES[currentStep];
    const day = currentLessonDay;

    switch (stepName) {
        case 'warmup':   renderWarmup(container, day);      break;
        case 'vocabulary': renderVocabCards(container, day); break;
        case 'patterns':  renderPatterns(container, day);    break;
        case 'practice':  renderPractice(container, day);    break;
        case 'wrapup':    renderWrapup(container, day);      break;
    }

    container.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ─── Step Renderers ───

function renderWarmup(container, day) {
    const warmup = day.warmup || {};
    const sentences = warmup.sentences || [];
    const notes = warmup.pronunciationNotes || [];

    let pronunciationHTML = '';
    if (notes.length > 0) {
        pronunciationHTML = `
            <div class="warmup-pronunciation">
                <h4>Ghi chú phát âm</h4>
                ${notes.map(p => `
                    <div class="pronunciation-item">
                        <strong>${p.word}</strong>
                        <span>${p.ipa}</span>
                        <span>= ${p.tip || p.vn_guide || ''}</span>
                        <button class="btn-speak" onclick="speak('${esc(p.word)}', 0.8)" title="Nghe">&#128264;</button>
                    </div>
                `).join('')}
            </div>`;
    }

    container.innerHTML = `
        <h3 class="step-title">Khởi động</h3>
        <p class="step-instruction">${warmup.instruction || 'Hãy ôn lại bài học trước.'}</p>
        <div class="warmup-items">
            ${sentences.map(s => `
                <div class="warmup-item">
                    <span>${s}</span>
                    <button class="btn-speak" onclick="speak('${esc(s.replace(/Q:.*?→\s*A:\s*/, ''))}')" title="Nghe">&#128264;</button>
                </div>
            `).join('')}
        </div>
        ${pronunciationHTML}
    `;
}

function renderVocabCards(container, day) {
    const words = day.vocabulary || [];

    if (words.length === 0) {
        /* Review day: show all learned words for this week */
        container.innerHTML = `
            <h3 class="step-title">Từ vựng ôn tập</h3>
            <p class="step-instruction">Hôm nay là ngày ôn tập. Xem lại từ vựng trong phần Từ vựng của tôi.</p>
            <p class="empty-state">Không có từ vựng mới. Hãy ôn lại các từ đã học!</p>
        `;
        return;
    }

    container.innerHTML = `
        <h3 class="step-title">Từ vựng mới (${words.length} từ)</h3>
        <p class="step-instruction">Bấm vào thẻ để lật xem nghĩa. Dùng nút &#128264; để nghe phát âm.</p>
        <div class="flashcard-grid">
            ${words.map((w, i) => {
                const colorGroup = categoryColorGroup(w.category);
                return `
                <div class="flashcard" id="flashcard-${i}" onclick="toggleFlashcard(${i})">
                    <div class="flashcard-inner">
                        <div class="flashcard-front">
                            <span class="flashcard-category cat-${colorGroup}">${CATEGORY_LABELS[w.category] || w.category}</span>
                            <span class="flashcard-emoji">${CATEGORY_EMOJI[w.category] || '\u{1F4D6}'}</span>
                            <span class="flashcard-word">${w.word}</span>
                            <span class="flashcard-hint">Bấm để lật thẻ</span>
                        </div>
                        <div class="flashcard-back">
                            <span class="flashcard-meaning">${w.meaning}</span>
                            <span class="flashcard-ipa">${w.ipa}</span>
                            <span class="flashcard-example">"${w.example}"</span>
                            ${w.audioTip ? `<span class="flashcard-example" style="color:var(--warning);font-size:0.75rem;margin-top:4px;">${w.audioTip}</span>` : ''}
                            <div class="flashcard-actions">
                                <button class="flashcard-btn flashcard-btn-speak" onclick="event.stopPropagation(); speak('${esc(w.word)}', 0.8)" title="Nghe">&#128264; Nghe</button>
                                <button class="flashcard-btn flashcard-btn-star" id="star-${i}" onclick="event.stopPropagation(); toggleStar(${i}, '${esc(w.word)}')" title="Đã thuộc">&#9734; Thuộc</button>
                            </div>
                        </div>
                    </div>
                </div>`;
            }).join('')}
        </div>
    `;

    /* Mark already-learned words */
    const vocabulary = loadVocabulary();
    words.forEach((w, i) => {
        const existing = vocabulary.find(v => v.word === w.word);
        if (existing && existing.learned) {
            const starBtn = document.getElementById(`star-${i}`);
            if (starBtn) {
                starBtn.classList.add('starred');
                starBtn.innerHTML = '&#9733; Đã thuộc';
            }
        }
    });
    preloadAudio(words);
}

function toggleFlashcard(index) {
    const card = document.getElementById(`flashcard-${index}`);
    if (card) card.classList.toggle('flipped');
}

function toggleStar(index, word) {
    const starBtn = document.getElementById(`star-${index}`);
    if (!starBtn) return;
    starBtn.classList.toggle('starred');
    const isStarred = starBtn.classList.contains('starred');

    /* Remove previous animation classes before re-triggering */
    starBtn.classList.remove('star-animate-on', 'star-animate-off');
    /* Force reflow so re-adding the class restarts the animation */
    void starBtn.offsetWidth;
    starBtn.classList.add(isStarred ? 'star-animate-on' : 'star-animate-off');

    /* Update button label to reflect state */
    starBtn.innerHTML = isStarred ? '&#9733; Đã thuộc' : '&#9734; Thuộc';

    let vocabulary = loadVocabulary();
    const existing = vocabulary.find(v => v.word === word);
    if (existing) {
        existing.learned = isStarred;
        existing.timesReviewed = (existing.timesReviewed || 0) + 1;
    }
    saveVocabulary(vocabulary);
    updateSRS(word, isStarred ? 5 : 2);
    addScore(SCORE_VALUES.FLASHCARD_STAR);
    showToast(isStarred ? 'Đã đánh dấu thuộc!' : 'Bỏ đánh dấu thuộc', isStarred ? '&#9733;' : '&#9734;');
}

function renderPatterns(container, day) {
    const patterns = day.patterns || [];

    if (patterns.length === 0) {
        /* Review day: show model paragraph or summary */
        const model = day.modelParagraph || day.fullIntroductionTemplate;
        if (model) {
            const text = model.text || (model.template || []).join('\n');
            container.innerHTML = `
                <h3 class="step-title">${model.title || 'Bài mẫu tổng hợp'}</h3>
                <p class="step-instruction">${model.instruction || model.note || 'Đọc to bài mẫu này.'}</p>
                <div class="pattern-item" style="white-space:pre-line;line-height:1.8;">
                    ${text}
                </div>
                <button class="btn-speak" onclick="speak('${esc(text)}')" style="margin-top:12px;" title="Nghe toàn bộ">&#128264; Nghe toàn bộ</button>
            `;
        } else {
            container.innerHTML = `
                <h3 class="step-title">Cấu trúc ôn tập</h3>
                <p class="empty-state">Không có cấu trúc mới. Hãy ôn lại cấu trúc đã học!</p>
            `;
        }
        return;
    }

    container.innerHTML = `
        <h3 class="step-title">Cấu trúc câu</h3>
        <p class="step-instruction">Học các cấu trúc câu. Bấm &#128264; để nghe phát âm câu mẫu.</p>
        <div class="pattern-list">
            ${patterns.map(p => {
                const examples = p.examples || [p.example];
                const mainExample = examples[0] || '';
                return `
                <div class="pattern-item">
                    <div class="pattern-structure">${p.pattern}</div>
                    ${p.explanation ? `<div style="font-size:0.85rem;color:var(--text-secondary);margin-bottom:8px;">${p.explanation}</div>` : ''}
                    ${examples.map(ex => `
                        <div class="pattern-example">
                            <span class="pattern-text">${ex}</span>
                            <button class="btn-speak" onclick="speak('${esc(ex)}')" title="Nghe">&#128264;</button>
                        </div>
                    `).join('')}
                </div>`;
            }).join('')}
        </div>
    `;
}

function renderPractice(container, day) {
    const exercises = day.exercises || [];
    const fillBlank = exercises.find(ex => ex.type === 'fill-blank' && ex.items && ex.items.some(it => it.answer));
    const items = fillBlank ? fillBlank.items.filter(it => it.answer) : [];
    const vocab = day.vocabulary || [];
    const patterns = day.patterns || [];

    let html = '<h3 class="step-title">Luyện tập</h3>';

    // Fill-blank (existing)
    if (items.length > 0) {
        html += `
            <p class="step-instruction">${fillBlank.instruction || 'Điền từ còn thiếu vào chỗ trống.'}</p>
            <div class="practice-exercises">
                ${items.map((ex, i) => `
                    <div class="exercise-item" id="exercise-${i}">
                        <div class="exercise-question">${formatBlankQuestion(ex.sentence || ex.question || '')}</div>
                        <div class="exercise-input-row">
                            <input type="text" class="exercise-input" id="input-${i}"
                                   placeholder="Nhập câu trả lời..." data-answer="${escAttr(ex.answer)}"
                                   autocomplete="off" onkeydown="if(event.key==='Enter') checkAnswer(${i})">
                            <button class="btn-check" onclick="checkAnswer(${i})">Kiểm tra</button>
                        </div>
                        <div class="exercise-hint">Gợi ý: ${ex.hint || ''}</div>
                        <div class="exercise-feedback" id="feedback-${i}"></div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // Multiple choice quiz (auto-generated from vocab)
    if (vocab.length >= 4) {
        const allVocab = loadVocabulary().length > 0 ? loadVocabulary() : vocab;
        const shuffled = [...vocab].sort(() => Math.random() - 0.5);
        const quizWords = shuffled.slice(0, Math.min(5, vocab.length));

        html += `
            <div class="quiz-section">
                <h4 style="color:var(--accent-primary-light);margin:24px 0 12px;">Trắc nghiệm từ vựng</h4>
                ${quizWords.map((word, i) => {
                    const options = generateMeaningOptions(word, allVocab.length > vocab.length ? allVocab : vocab);
                    return `
                    <div class="quiz-item" id="quiz-mc-${i}">
                        <div class="quiz-question">
                            <span class="quiz-number">${i+1}.</span>
                            <span class="quiz-word">"${word.word}"</span> nghĩa là gì?
                            <button class="btn-speak" onclick="speak('${esc(word.word)}')" style="margin-left:8px;">&#128264;</button>
                        </div>
                        <div class="listening-options">
                            ${options.map(opt => `
                                <button class="listening-option"
                                        onclick="checkQuizOption(this, 'quiz-mc-${i}', '${esc(word.meaning)}')">${opt}</button>
                            `).join('')}
                        </div>
                    </div>`;
                }).join('')}
            </div>
        `;
    }

    // Sentence builder (from patterns)
    const sentences = patterns.flatMap(p => (p.examples || [p.example]).filter(Boolean)).slice(0, 2);
    if (sentences.length > 0) {
        html += `
            <div class="quiz-section">
                <h4 style="color:var(--accent-primary-light);margin:24px 0 12px;">Sắp xếp câu</h4>
                ${sentences.map((sentence, i) => {
                    const words = sentence.replace(/[.,!?]/g, '').split(/\s+/);
                    const shuffledWords = [...words].sort(() => Math.random() - 0.5);
                    return `
                    <div class="sentence-builder" id="sentence-${i}" data-answer="${escAttr(sentence.replace(/[.,!?]/g, ''))}">
                        <div class="sentence-target" id="sentence-target-${i}"></div>
                        <div class="sentence-words" id="sentence-words-${i}">
                            ${shuffledWords.map(w => `
                                <button class="sentence-word-btn" onclick="pickSentenceWord(this, ${i})">${w}</button>
                            `).join('')}
                        </div>
                        <div style="display:flex;gap:8px;margin-top:8px;">
                            <button class="btn-check" onclick="checkSentence(${i})">Kiểm tra</button>
                            <button class="btn-check" onclick="resetSentence(${i})" style="background:var(--bg-secondary);color:var(--text-secondary);">Làm lại</button>
                        </div>
                        <div class="exercise-feedback" id="sentence-feedback-${i}"></div>
                    </div>`;
                }).join('')}
            </div>
        `;
    }

    if (!items.length && vocab.length < 4 && sentences.length === 0) {
        html += '<p class="empty-state">Hôm nay không có bài tập. Hãy thử roleplay với Claude!</p>';
    }

    container.innerHTML = html;
}

function formatBlankQuestion(question) {
    return question.replace(/_+/g, '<span class="exercise-blank">_______</span>');
}

function checkAnswer(index) {
    const input = document.getElementById(`input-${index}`);
    const feedback = document.getElementById(`feedback-${index}`);
    const exerciseItem = document.getElementById(`exercise-${index}`);
    if (!input || !feedback) return;

    const userAnswer = input.value.trim().toLowerCase();
    const correctAnswer = input.dataset.answer.toLowerCase();

    // Reset animation
    exerciseItem.style.animation = 'none';
    exerciseItem.offsetHeight; // Force reflow
    exerciseItem.style.animation = '';

    feedback.classList.add('show');
    exerciseItem.classList.remove('correct', 'incorrect');
    input.classList.remove('correct', 'incorrect');

    if (userAnswer === correctAnswer) {
        feedback.textContent = 'Chính xác! Tuyệt vời!';
        feedback.className = 'exercise-feedback show correct';
        input.classList.add('correct');
        exerciseItem.classList.add('correct');
        addScore(SCORE_VALUES.FILL_BLANK_CORRECT);
    } else {
        feedback.textContent = `Chưa đúng. Đáp án: "${input.dataset.answer}"`;
        feedback.className = 'exercise-feedback show incorrect';
        input.classList.add('incorrect');
        exerciseItem.classList.add('incorrect');
        wrongAnswers.push({
            question: document.querySelector(`#exercise-${index} .exercise-question`)?.textContent || '',
            userAnswer: input.value.trim(),
            correctAnswer: input.dataset.answer
        });
    }
}

function renderWrapup(container, day) {
    const pf = day.pronunciationFocus || {};
    const drills = pf.drills || [];
    const vocab = day.vocabulary || [];
    const keyWords = vocab.slice(0, 4).map(w => w.word);
    const nextLesson = (weekData.days.find(d => d.day === day.day + 1) || {}).title || 'Tuần tiếp theo';

    container.innerHTML = `
        <h3 class="step-title">Tổng kết</h3>
        <div class="wrapup-content">
            <div class="wrapup-section">
                <h4>Từ cần nhớ nhất</h4>
                <div class="wrapup-keywords">
                    ${keyWords.map(w => `
                        <span class="keyword-tag" onclick="speak('${esc(w)}')" style="cursor:pointer" title="Bấm để nghe">${w}</span>
                    `).join('')}
                </div>
            </div>

            ${pf.title ? `
            <div class="wrapup-section">
                <h4>${pf.title}</h4>
                <p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:10px;">${pf.description || ''}</p>
                <div class="wrapup-drills">
                    ${drills.map(d => {
                        const cleanWord = d.split(' ')[0].replace(/[^a-zA-Z]/g, '');
                        return `<span class="drill-tag" onclick="speak('${esc(cleanWord)}', 0.7)" style="cursor:pointer" title="Bấm để nghe chậm">${d}</span>`;
                    }).join('')}
                </div>
            </div>` : ''}

            <div class="wrapup-section">
                <h4>Bài tiếp theo</h4>
                <p style="color:var(--text-secondary);font-size:0.9rem;">${nextLesson}</p>
            </div>

            ${wrongAnswers.length > 0 ? `
            <div class="wrong-review-section">
                <h4>\u{1F4DD} Ôn lại các câu sai (${wrongAnswers.length})</h4>
                ${wrongAnswers.map(w => `
                    <div class="wrong-review-item">
                        <div style="color:var(--text-primary);margin-bottom:4px;">${w.question}</div>
                        <div style="font-size:0.9rem;">Bạn: <span class="wrong-text">${w.userAnswer}</span> → Đáp án: <span class="correct-text">${w.correctAnswer}</span></div>
                    </div>
                `).join('')}
            </div>` : ''}

            <button class="btn-complete-lesson" onclick="completeLesson()">
                &#9989; ${isReplayMode ? 'Hoàn thành ôn tập' : 'Hoàn thành bài học'}
            </button>
        </div>
    `;
}

// ─── Lesson Completion ───

function completeLesson() {
    if (!currentLessonDay || !weekData) return;

    const progress = loadProgress();
    const lessonId = currentLessonDay.id || `w${weekData.week}d${currentLessonDay.day}`;
    const minutesSpent = Math.max(1, Math.round(timerSeconds / 60));

    if (isReplayMode) {
        /* Replay mode: only add review minutes and increment timesReviewed */
        progress.totalMinutes += minutesSpent;
        incrementVocabReviewCount(currentLessonDay.vocabulary || []);

        /* Update daily log with review minutes */
        const dailyLog = loadDailyLog();
        const today = todayString();
        const existing = dailyLog.find(e => e.date === today);
        if (existing) {
            existing.minutes += minutesSpent;
        } else {
            dailyLog.push({ date: today, minutes: minutesSpent, wordsLearned: 0, lessonCompleted: null });
        }
        updateStreak(progress, dailyLog);
        saveProgress(progress);
        saveDailyLog(dailyLog);

        stopTimer();
        clearSavedLessonState();
        isReplayMode = false;
        showCelebration();
        showToast('Hoàn thành ôn tập! Giỏi lắm!', '&#127881;');
        setTimeout(() => switchView('dashboard'), 1500);
        return;
    }

    /* Mark lesson completed (idempotent) */
    if (!progress.completedLessons.includes(lessonId)) {
        progress.completedLessons.push(lessonId);
    }
    addScore(SCORE_VALUES.LESSON_COMPLETE);

    progress.totalMinutes += minutesSpent;

    /* Advance to next day */
    if (currentLessonDay.day < weekData.days.length) {
        progress.currentDay = currentLessonDay.day + 1;
    } else {
        progress.currentWeek += 1;
        progress.currentDay = 1;
    }

    /* Add vocabulary */
    addLessonVocabulary(currentLessonDay.vocabulary || []);

    /* Update daily log */
    const dailyLog = loadDailyLog();
    const today = todayString();
    const existing = dailyLog.find(e => e.date === today);
    const wordsCount = (currentLessonDay.vocabulary || []).length;

    if (existing) {
        existing.minutes += minutesSpent;
        existing.wordsLearned += wordsCount;
        existing.lessonCompleted = lessonId;
    } else {
        dailyLog.push({
            date: today,
            minutes: minutesSpent,
            wordsLearned: wordsCount,
            lessonCompleted: lessonId
        });
    }

    updateStreak(progress, dailyLog);
    saveProgress(progress);
    saveDailyLog(dailyLog);

    stopTimer();
    clearSavedLessonState();
    showCelebration();
    showToast(randomEncouragement(), '&#127881;');

    setTimeout(() => switchView('dashboard'), 1500);
}

function addLessonVocabulary(words) {
    if (!words || words.length === 0) return;
    const vocabulary = loadVocabulary();

    words.forEach(w => {
        const existing = vocabulary.find(v => v.word === w.word);
        if (existing) {
            existing.timesReviewed = (existing.timesReviewed || 0) + 1;
        } else {
            vocabulary.push({
                word: w.word,
                ipa: w.ipa,
                meaning: w.meaning,
                example: w.example,
                category: w.category,
                pronunciationVi: w.pronunciationVi || '',
                audioTip: w.audioTip || '',
                learned: false,
                dateLearned: todayString(),
                timesReviewed: 1,
                weekLearned: weekData ? weekData.week : 1
            });
        }
    });

    saveVocabulary(vocabulary);
}

// ────────────────────────────── Lesson State Persistence ──────────────────────────────

/** Save current lesson state to localStorage for resume */
function saveLessonState() {
    if (!currentLessonDay || !weekData) return;
    const dayIndex = weekData.days.indexOf(currentLessonDay);
    const lessonId = currentLessonDay.id || `w${weekData.week}d${currentLessonDay.day}`;
    const state = {
        lessonId: lessonId,
        day: dayIndex,
        step: currentStep,
        timerSeconds: timerSeconds,
        startedAt: new Date().toISOString(),
        isReplay: isReplayMode
    };
    saveToStorage(STORAGE_KEYS.LESSON_STATE, state);
}

/** Load saved lesson state */
function loadSavedLessonState() {
    return loadFromStorage(STORAGE_KEYS.LESSON_STATE, null);
}

/** Clear saved lesson state from all stores */
function clearSavedLessonState() {
    dataCache[STORAGE_KEYS.LESSON_STATE] = null;
    localStorage.removeItem(STORAGE_KEYS.LESSON_STATE);
    if (supabaseReady) {
        supabaseSave(STORAGE_KEYS.LESSON_STATE, null);
    }
}

/** Render the resume button on the dashboard if there is a saved state */
function renderResumeButton() {
    const resumeBtn = document.getElementById('btn-resume-lesson');
    const resumeDetail = document.getElementById('resume-detail');
    if (!resumeBtn || !resumeDetail) return;

    const savedState = loadSavedLessonState();
    if (!savedState || !weekData || !weekData.days) {
        resumeBtn.style.display = 'none';
        return;
    }

    const day = weekData.days[savedState.day];
    if (!day) {
        resumeBtn.style.display = 'none';
        return;
    }

    const stepLabel = ['Khởi động', 'Từ vựng', 'Cấu trúc', 'Luyện tập', 'Tổng kết'][savedState.step] || '';
    const savedMin = Math.floor(savedState.timerSeconds / 60);
    const savedSec = savedState.timerSeconds % 60;
    const timeStr = `${String(savedMin).padStart(2, '0')}:${String(savedSec).padStart(2, '0')}`;

    resumeDetail.textContent = `${day.title} - Bước ${savedState.step + 1}: ${stepLabel} (${timeStr})`;
    resumeBtn.style.display = 'inline-flex';
}

/** Resume a saved lesson */
function resumeLesson() {
    const savedState = loadSavedLessonState();
    if (!savedState || !weekData || !weekData.days) return;

    const dayIndex = savedState.day;
    currentLessonDay = weekData.days[dayIndex];
    if (!currentLessonDay) return;

    isReplayMode = !!savedState.isReplay;
    currentStep = savedState.step;
    timerSeconds = savedState.timerSeconds;

    switchView('lesson');
    const title = currentLessonDay.title;
    const titleEl = document.getElementById('lesson-view-title');
    titleEl.innerHTML = isReplayMode
        ? title + ' <span class="replay-badge">Ôn tập</span>'
        : title;

    updateTimerDisplay();
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => { timerSeconds++; updateTimerDisplay(); }, 1000);
    renderStep();
}

/** Pause lesson: save state and return to dashboard */
function pauseLesson() {
    saveLessonState();
    stopTimer();
    showToast('Đã lưu tiến độ. Bạn có thể học tiếp sau!', '&#9208;');
    setTimeout(() => switchView('dashboard'), 500);
}

/** Render past lessons list on dashboard — grouped by week, all past weeks */
function renderPastLessons(progress) {
    const card = document.getElementById('past-lessons-card');
    const list = document.getElementById('past-lessons-list');
    if (!card || !list) return;

    const completedIds = progress.completedLessons || [];
    const dailyLog = loadDailyLog();

    // Collect all weeks that have data (past + current)
    // Current week first, then rest ascending
    const currentWeek = progress.currentWeek;
    const weekNums = Object.keys(allWeeksCache).map(Number).sort((a, b) => {
        if (a === currentWeek) return -1;
        if (b === currentWeek) return 1;
        return a - b;
    });
    if (weekNums.length === 0) {
        card.style.display = 'none';
        return;
    }

    // Build groups: each week with its lessons
    const groups = [];
    for (const wn of weekNums) {
        const wd = allWeeksCache[wn];
        if (!wd || !wd.days) continue;

        const lessons = [];
        wd.days.forEach((day, index) => {
            const lessonId = day.id || `w${String(wn).padStart(2, '0')}d${day.day}`;
            const isCompleted = completedIds.includes(lessonId);
            const logEntry = dailyLog.find(e => e.lessonCompleted === lessonId);
            const wordCount = (day.vocabulary || []).length;

            lessons.push({
                weekNum: wn,
                dayIndex: index,
                title: day.title,
                day: day.day,
                wordCount,
                isCompleted,
                completionDate: logEntry ? logEntry.date : ''
            });
        });

        const completedCount = lessons.filter(l => l.isCompleted).length;

        groups.push({
            weekNum: wn,
            topic: wd.topic,
            totalDays: wd.days.length,
            completedCount,
            lessons
        });
    }

    card.style.display = 'block';
    list.innerHTML = groups.map(g => {
        const isCurrentWeek = g.weekNum === progress.currentWeek;
        const progressPct = Math.round((g.completedCount / g.totalDays) * 100);
        const collapsed = !isCurrentWeek && g.completedCount === g.totalDays;

        return `
        <div class="past-week-group ${collapsed ? 'collapsed' : ''}" data-week="${g.weekNum}">
            <button class="past-week-header" onclick="toggleWeekGroup(this)">
                <div class="past-week-info">
                    <span class="past-week-title">
                        <span class="week-toggle-icon">${collapsed ? '&#9654;' : '&#9660;'}</span>
                        Tuần ${g.weekNum}: ${g.topic}
                    </span>
                    <span class="past-week-progress">
                        <span class="past-week-bar"><span class="past-week-bar-fill" style="width:${progressPct}%"></span></span>
                        ${g.completedCount}/${g.totalDays} bài
                    </span>
                </div>
            </button>
            <div class="past-week-lessons">
                ${g.lessons.map(item => `
                    <div class="past-lesson-item ${item.isCompleted ? 'completed' : ''}">
                        <div class="past-lesson-info">
                            <span class="past-lesson-title">
                                ${item.isCompleted ? '&#9989;' : '&#9711;'}
                                Ngày ${item.day}: ${item.title}
                            </span>
                            <div class="past-lesson-meta">
                                ${item.completionDate ? `<span>${item.completionDate}</span>` : ''}
                                ${item.wordCount > 0 ? `<span>&#128218; ${item.wordCount} từ</span>` : '<span>Ôn tập</span>'}
                            </div>
                        </div>
                        <button class="btn-replay" onclick="replayWeekLesson(${item.weekNum}, ${item.dayIndex})">${item.isCompleted ? '&#128257; Học lại' : '&#9654; Bắt đầu'}</button>
                    </div>
                `).join('')}
            </div>
        </div>`;
    }).join('');
}

/** Toggle a week group open/closed */
function toggleWeekGroup(btn) {
    const group = btn.closest('.past-week-group');
    if (!group) return;
    group.classList.toggle('collapsed');
    const icon = group.querySelector('.week-toggle-icon');
    if (icon) icon.innerHTML = group.classList.contains('collapsed') ? '&#9654;' : '&#9660;';
}

/** Replay a lesson from any week */
async function replayWeekLesson(weekNum, dayIndex) {
    const data = await loadWeekData(weekNum);
    if (!data) { showToast('Không tìm thấy dữ liệu tuần ' + weekNum, '&#9888;'); return; }
    weekData = data;
    startLesson(dayIndex, true);
}

/** Increment timesReviewed for vocabulary during replay */
function incrementVocabReviewCount(words) {
    if (!words || words.length === 0) return;
    const vocabulary = loadVocabulary();
    let changed = false;

    words.forEach(w => {
        const existing = vocabulary.find(v => v.word === w.word);
        if (existing) {
            existing.timesReviewed = (existing.timesReviewed || 0) + 1;
            changed = true;
        }
    });

    if (changed) saveVocabulary(vocabulary);
}

// ────────────────────────────── Timer ──────────────────────────────

function startTimer() {
    timerSeconds = 0;
    updateTimerDisplay();
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => { timerSeconds++; updateTimerDisplay(); }, 1000);
}

function stopTimer() {
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
}

function updateTimerDisplay() {
    const m = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
    const s = String(timerSeconds % 60).padStart(2, '0');
    document.getElementById('timer-value').textContent = `${m}:${s}`;
}

// ────────────────────────────── Vocabulary View ──────────────────────────────

function renderVocabularyView() {
    const vocabulary = loadVocabulary();
    document.getElementById('vocab-total-count').textContent = vocabulary.length;
    renderCategoryStats(vocabulary);
    renderVocabTable(vocabulary);
    bindVocabControls();
}

function renderCategoryStats(vocabulary) {
    const container = document.getElementById('category-stats');
    const counts = {};
    vocabulary.forEach(v => {
        const group = categoryColorGroup(v.category);
        counts[group] = (counts[group] || 0) + 1;
    });

    const groupLabels = { tech: 'Tech', meeting: 'Meeting', email: 'Email', greeting: 'Chào hỏi', project: 'Dự án' };
    container.innerHTML = Object.entries(groupLabels).map(([key, label]) => {
        const count = counts[key] || 0;
        return `<span class="category-stat-badge ${key}">${label}: ${count}</span>`;
    }).join('');
}

function getFilteredVocab(vocabulary) {
    const search = (document.getElementById('vocab-search')?.value || '').toLowerCase();
    const activePill = document.querySelector('.category-pill.active');
    const filterCat = activePill ? activePill.dataset.category : 'all';
    const filterStatus = document.getElementById('filter-status')?.value || 'all';

    return vocabulary.filter(v => {
        if (search && !v.word.toLowerCase().includes(search) && !(v.meaning || '').toLowerCase().includes(search)) return false;
        if (filterCat !== 'all') {
            const group = categoryColorGroup(v.category);
            if (group !== filterCat) return false;
        }
        if (filterStatus !== 'all' && getWordStatus(v) !== filterStatus) return false;
        return true;
    });
}

function updatePracticeButton(vocabulary) {
    const btn = document.getElementById('btn-vocab-practice');
    if (!btn) return;
    const count = getFilteredVocab(vocabulary).length;
    btn.textContent = `▶ Luyện tập (${count} từ)`;
    btn.disabled = count === 0;
}

function renderVocabTable(vocabulary) {
    const sortBy = document.getElementById('sort-vocab')?.value || 'date-desc';
    let filtered = getFilteredVocab(vocabulary);
    filtered = sortVocabulary(filtered, sortBy);
    updatePracticeButton(vocabulary);

    const tbody = document.getElementById('vocab-table-body');
    const emptyMsg = document.getElementById('vocab-empty');

    if (filtered.length === 0) {
        tbody.innerHTML = '';
        emptyMsg.style.display = 'block';
        return;
    }

    emptyMsg.style.display = 'none';
    tbody.innerHTML = filtered.map(v => {
        const status = getWordStatus(v);
        const statusLabel = { new: 'Mới', learning: 'Đang học', learned: 'Đã thuộc' }[status];
        const colorGroup = categoryColorGroup(v.category);
        return `
            <tr>
                <td class="word-cell">${v.word}</td>
                <td class="ipa-cell">${v.ipa || ''}</td>
                <td class="meaning-cell">${v.meaning}</td>
                <td><span class="category-badge cat-${colorGroup}">${CATEGORY_LABELS[v.category] || v.category}</span></td>
                <td><span class="status-badge status-${status}">${statusLabel}</span></td>
                <td><button class="btn-speak" onclick="speak('${esc(v.word)}')" title="Nghe">&#128264;</button></td>
            </tr>`;
    }).join('');
}

function getWordStatus(word) {
    if (word.learned) return 'learned';
    if (word.timesReviewed > 1) return 'learning';
    return 'new';
}

function sortVocabulary(vocab, sortBy) {
    const sorted = [...vocab];
    switch (sortBy) {
        case 'date-desc': sorted.sort((a, b) => (b.dateLearned || '').localeCompare(a.dateLearned || '')); break;
        case 'date-asc': sorted.sort((a, b) => (a.dateLearned || '').localeCompare(b.dateLearned || '')); break;
        case 'alpha-asc': sorted.sort((a, b) => a.word.localeCompare(b.word)); break;
        case 'alpha-desc': sorted.sort((a, b) => b.word.localeCompare(a.word)); break;
        case 'category': sorted.sort((a, b) => (a.category || '').localeCompare(b.category || '')); break;
    }
    return sorted;
}

function bindVocabControls() {
    const update = () => renderVocabTable(loadVocabulary());

    /* Clone and rebind to avoid duplicate listeners */
    ['vocab-search', 'filter-category', 'filter-status', 'sort-vocab'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const clone = el.cloneNode(true);
        el.parentNode.replaceChild(clone, el);
    });

    document.getElementById('vocab-search')?.addEventListener('input', update);
    document.getElementById('filter-category')?.addEventListener('change', update);
    document.getElementById('filter-status')?.addEventListener('change', update);
    document.getElementById('sort-vocab')?.addEventListener('change', update);

    document.querySelectorAll('.category-pill').forEach(pill => {
        pill.addEventListener('click', () => {
            document.querySelectorAll('.category-pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            renderVocabTable(loadVocabulary());
        });
    });

    document.getElementById('btn-vocab-practice')?.addEventListener('click', startVocabPractice);
}

// ────────────────────────────── Progress View ──────────────────────────────

function renderProgressView() {
    // Sync admin inputs with current progress
    const _p = loadProgress();
    const wInput = document.getElementById('admin-week');
    const dInput = document.getElementById('admin-day');
    if (wInput) wInput.value = _p.currentWeek;
    if (dInput) dInput.value = _p.currentDay;
    document.getElementById('admin-status').textContent = `Hiện tại: Tuần ${_p.currentWeek}, Ngày ${_p.currentDay}`;
    const progress = loadProgress();
    const vocabulary = loadVocabulary();
    const dailyLog = loadDailyLog();

    renderPhaseProgress(progress);
    renderStreakCalendar(dailyLog);
    renderWordsPerWeekChart(vocabulary);
    renderTimePerDayChart(dailyLog);
    renderMilestones(progress, vocabulary);
}

function renderPhaseProgress(progress) {
    if (!syllabusData || !syllabusData.phases) return;

    let currentPhase = syllabusData.phases[0];
    for (const phase of syllabusData.phases) {
        const weekNums = (phase.weeks || []).map(w => w.week);
        if (weekNums.includes(progress.currentWeek)) {
            currentPhase = phase;
            break;
        }
    }

    document.getElementById('current-phase-name').textContent = `Phase ${currentPhase.id}: ${currentPhase.name}`;
    document.getElementById('current-phase-weeks').textContent = `Tuần ${currentPhase.weekRange || currentPhase.weeks}`;

    const phaseWeeks = currentPhase.weeks || [];
    const firstWeek = phaseWeeks.length > 0 ? phaseWeeks[0].week : 1;
    const totalPhaseWeeks = phaseWeeks.length || 8;
    const completedWeeks = Math.max(0, progress.currentWeek - firstWeek);
    const percent = Math.round((completedWeeks / totalPhaseWeeks) * 100);

    document.getElementById('phase-bar-fill').style.width = `${percent}%`;
    document.getElementById('phase-percent').textContent = `${percent}%`;
    document.getElementById('phase-detail').textContent = `Tuần ${progress.currentWeek} / ${firstWeek + totalPhaseWeeks - 1}`;
}

function renderStreakCalendar(dailyLog) {
    const container = document.getElementById('streak-calendar');
    const today = new Date();
    const studyDates = new Set(dailyLog.map(e => e.date));

    const days = [];
    for (let i = 34; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const isToday = dateStr === todayString();
        const isDone = studyDates.has(dateStr);

        let cls = 'calendar-day';
        if (isToday) cls += ' today';
        if (isDone) cls += ' done';
        if (!isToday && !isDone) cls += ' none';

        days.push(`<div class="${cls}">${d.getDate()}</div>`);
    }
    container.innerHTML = days.join('');
}

function renderWordsPerWeekChart(vocabulary) {
    const canvas = document.getElementById('words-per-week-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const weekCounts = {};
    vocabulary.forEach(v => {
        const week = v.weekLearned || 1;
        weekCounts[week] = (weekCounts[week] || 0) + 1;
    });

    const labels = [];
    const data = [];
    for (let w = 1; w <= 8; w++) {
        labels.push(`T${w}`);
        data.push(weekCounts[w] || 0);
    }

    if (wordsPerWeekChart) wordsPerWeekChart.destroy();

    wordsPerWeekChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'Từ vựng',
                data,
                backgroundColor: 'rgba(0,106,99,0.35)',
                borderColor: 'rgba(0,106,99,1)',
                borderWidth: 1,
                borderRadius: 6,
                borderSkipped: false
            }]
        },
        options: chartOptions('từ')
    });
}

function renderTimePerDayChart(dailyLog) {
    const canvas = document.getElementById('time-per-day-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const today = new Date();

    const labels = [];
    const data = [];
    for (let i = 13; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        labels.push(`${d.getDate()}/${d.getMonth() + 1}`);
        const entry = dailyLog.find(e => e.date === dateStr);
        data.push(entry ? entry.minutes : 0);
    }

    if (timePerDayChart) timePerDayChart.destroy();

    timePerDayChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels,
            datasets: [{
                label: 'Phút',
                data,
                borderColor: 'rgba(0,104,114,1)',
                backgroundColor: 'rgba(0,104,114,0.08)',
                fill: true,
                tension: 0.4,
                pointBackgroundColor: 'rgba(0,104,114,1)',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: chartOptions('phút')
    });
}

function renderMilestones(progress, vocabulary) {
    const container = document.getElementById('milestones-list');
    container.innerHTML = MILESTONES.map(m => {
        const achieved = m.check(progress, vocabulary);
        return `
            <div class="milestone-item ${achieved ? 'achieved' : ''}">
                <span class="milestone-icon">${m.icon}</span>
                <div class="milestone-info">
                    <div class="milestone-title">${m.title}</div>
                    <div class="milestone-desc">${m.desc}</div>
                </div>
                ${achieved ? '<span class="milestone-check">&#9989;</span>' : ''}
            </div>`;
    }).join('');
}

// ────────────────────── Quiz Helper Functions ──────────────────────────

function generateMeaningOptions(targetWord, allVocab) {
    const vocab = allVocab || loadVocabulary();
    const correctMeaning = targetWord.meaning;
    const otherMeanings = vocab
        .filter(v => v.meaning !== correctMeaning)
        .map(v => v.meaning)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
    while (otherMeanings.length < 3) {
        otherMeanings.push(['Không xác định', 'Khác', 'Không rõ'][otherMeanings.length]);
    }
    const options = [correctMeaning, ...otherMeanings].sort(() => Math.random() - 0.5);
    return options;
}

function generateWordOptions(targetWord) {
    const vocab = loadVocabulary();
    const correctWord = targetWord.word;
    const otherWords = vocab
        .filter(v => v.word !== correctWord)
        .map(v => v.word)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
    while (otherWords.length < 3) {
        otherWords.push(['unknown', 'other', 'none'][otherWords.length]);
    }
    return [correctWord, ...otherWords].sort(() => Math.random() - 0.5);
}

function checkQuizOption(btn, quizId, correctMeaning) {
    const container = document.getElementById(quizId);
    if (!container) return;
    const allBtns = container.querySelectorAll('.listening-option');
    const alreadyAnswered = Array.from(allBtns).some(b => b.classList.contains('correct') || b.classList.contains('wrong'));
    if (alreadyAnswered) return;

    const isCorrect = btn.textContent.trim() === correctMeaning;
    if (isCorrect) {
        btn.classList.add('correct');
        addScore(SCORE_VALUES.QUIZ_CORRECT);
    } else {
        btn.classList.add('wrong');
        allBtns.forEach(b => {
            if (b.textContent.trim() === correctMeaning) b.classList.add('correct');
        });
        wrongAnswers.push({
            question: container.querySelector('.quiz-question')?.textContent || '',
            userAnswer: btn.textContent.trim(),
            correctAnswer: correctMeaning
        });
    }
    allBtns.forEach(b => { b.style.pointerEvents = 'none'; });
}

function pickSentenceWord(btn, sentenceIndex) {
    btn.classList.add('used');
    const target = document.getElementById(`sentence-target-${sentenceIndex}`);
    const placed = document.createElement('span');
    placed.className = 'sentence-placed-word';
    placed.textContent = btn.textContent;
    placed.onclick = function() {
        this.remove();
        btn.classList.remove('used');
    };
    target.appendChild(placed);
}

function resetSentence(sentenceIndex) {
    const target = document.getElementById(`sentence-target-${sentenceIndex}`);
    const wordsContainer = document.getElementById(`sentence-words-${sentenceIndex}`);
    if (target) target.innerHTML = '';
    if (wordsContainer) {
        wordsContainer.querySelectorAll('.sentence-word-btn').forEach(b => b.classList.remove('used'));
    }
    const feedback = document.getElementById(`sentence-feedback-${sentenceIndex}`);
    if (feedback) { feedback.textContent = ''; feedback.className = 'exercise-feedback'; }
}

function checkSentence(sentenceIndex) {
    const builder = document.getElementById(`sentence-${sentenceIndex}`);
    const target = document.getElementById(`sentence-target-${sentenceIndex}`);
    const feedback = document.getElementById(`sentence-feedback-${sentenceIndex}`);
    if (!builder || !target || !feedback) return;

    const placed = Array.from(target.querySelectorAll('.sentence-placed-word')).map(el => el.textContent.trim()).join(' ');
    const answer = builder.dataset.answer.trim();

    feedback.classList.add('show');
    if (placed.toLowerCase() === answer.toLowerCase()) {
        feedback.textContent = 'Chính xác! Tuyệt vời!';
        feedback.className = 'exercise-feedback show correct';
        addScore(SCORE_VALUES.QUIZ_CORRECT);
    } else {
        feedback.innerHTML = `Chưa đúng. Đáp án: "${answer}"`;
        feedback.className = 'exercise-feedback show incorrect';
        wrongAnswers.push({
            question: 'Sắp xếp câu',
            userAnswer: placed,
            correctAnswer: answer
        });
    }
}

// ────────────────────── Listening View ──────────────────────────

function renderListeningView() {
    bindListeningModes();
}

function bindListeningModes() {
    document.querySelectorAll('.listening-mode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.listening-mode-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            listeningMode = btn.dataset.mode;
            startListeningExercise();
        });
    });
}

function startListeningExercise() {
    const vocabulary = loadVocabulary();
    const container = document.getElementById('listening-exercise');
    if (vocabulary.length < 4) {
        container.innerHTML = '<p class="empty-state">Cần ít nhất 4 từ vựng để luyện nghe. Hãy học thêm bài!</p>';
        return;
    }
    const shuffled = [...vocabulary].sort(() => Math.random() - 0.5);
    listeningQuestions = shuffled.slice(0, Math.min(10, shuffled.length));
    listeningCurrentIndex = 0;
    listeningScore = 0;
    document.getElementById('listening-results').style.display = 'none';
    renderListeningQuestion();
}

function renderListeningQuestion() {
    const container = document.getElementById('listening-exercise');
    if (listeningCurrentIndex >= listeningQuestions.length) {
        renderListeningResults();
        return;
    }
    const word = listeningQuestions[listeningCurrentIndex];
    const progress = `${listeningCurrentIndex + 1} / ${listeningQuestions.length}`;

    switch (listeningMode) {
        case 'dictation':
            container.innerHTML = `
                <div class="listening-progress">${progress}</div>
                <button class="listen-play-btn" onclick="speak('${esc(word.word)}')">&#128264;</button>
                <p style="text-align:center;color:var(--text-muted);margin-bottom:16px;">Nghe và gõ lại từ bạn nghe được</p>
                <input type="text" class="dictation-input" id="dictation-input"
                       placeholder="Nhập từ bạn nghe..." autocomplete="off"
                       onkeydown="if(event.key==='Enter') checkListeningAnswer()">
                <button class="btn-check" onclick="checkListeningAnswer()" style="width:100%;margin-top:8px;">Kiểm tra</button>
                <div class="exercise-feedback" id="listening-feedback"></div>
            `;
            setTimeout(() => speak(word.word), 400);
            break;
        case 'meaning':
            container.innerHTML = `
                <div class="listening-progress">${progress}</div>
                <button class="listen-play-btn" onclick="speak('${esc(word.word)}')">&#128264;</button>
                <p style="text-align:center;color:var(--text-muted);margin-bottom:16px;">Nghe và chọn nghĩa đúng</p>
                <div class="listening-options">
                    ${generateMeaningOptions(word).map(opt => `
                        <button class="listening-option" onclick="checkListeningOption(this, '${esc(word.meaning)}')">
                            ${opt}
                        </button>
                    `).join('')}
                </div>
            `;
            setTimeout(() => speak(word.word), 400);
            break;
        case 'word-pick':
            container.innerHTML = `
                <div class="listening-progress">${progress}</div>
                <button class="listen-play-btn" onclick="speak('${esc(word.word)}')">&#128264;</button>
                <p style="text-align:center;color:var(--text-muted);margin-bottom:16px;">Nghe và chọn từ đúng</p>
                <div class="listening-options">
                    ${generateWordOptions(word).map(opt => `
                        <button class="listening-option" onclick="checkListeningOption(this, '${esc(word.word)}')">
                            ${opt}
                        </button>
                    `).join('')}
                </div>
            `;
            setTimeout(() => speak(word.word), 400);
            break;
    }
}

function checkListeningAnswer() {
    const input = document.getElementById('dictation-input');
    const feedback = document.getElementById('listening-feedback');
    if (!input || !feedback) return;
    const word = listeningQuestions[listeningCurrentIndex];
    const userAnswer = input.value.trim().toLowerCase();
    const correct = word.word.toLowerCase();

    feedback.classList.add('show');
    if (userAnswer === correct) {
        feedback.textContent = 'Chính xác!';
        feedback.className = 'exercise-feedback show correct';
        listeningScore++;
        addScore(SCORE_VALUES.QUIZ_CORRECT);
        updateSRS(word.word, 4);
    } else {
        feedback.textContent = `Chưa đúng. Đáp án: "${word.word}"`;
        feedback.className = 'exercise-feedback show incorrect';
        updateSRS(word.word, 1);
    }
    input.disabled = true;
    setTimeout(() => { listeningCurrentIndex++; renderListeningQuestion(); }, 1500);
}

function checkListeningOption(btn, correctAnswer) {
    const allBtns = btn.parentElement.querySelectorAll('.listening-option');
    const alreadyAnswered = Array.from(allBtns).some(b => b.classList.contains('correct') || b.classList.contains('wrong'));
    if (alreadyAnswered) return;

    const word = listeningQuestions[listeningCurrentIndex];
    const isCorrect = btn.textContent.trim() === correctAnswer;
    if (isCorrect) {
        btn.classList.add('correct');
        listeningScore++;
        addScore(SCORE_VALUES.QUIZ_CORRECT);
        updateSRS(word.word, 4);
    } else {
        btn.classList.add('wrong');
        allBtns.forEach(b => {
            if (b.textContent.trim() === correctAnswer) b.classList.add('correct');
        });
        updateSRS(word.word, 1);
    }
    allBtns.forEach(b => { b.style.pointerEvents = 'none'; });
    setTimeout(() => { listeningCurrentIndex++; renderListeningQuestion(); }, 1200);
}

function renderListeningResults() {
    const container = document.getElementById('listening-exercise');
    const resultsDiv = document.getElementById('listening-results');
    const total = listeningQuestions.length;
    const percent = Math.round((listeningScore / total) * 100);

    container.innerHTML = '';
    resultsDiv.style.display = 'block';
    resultsDiv.innerHTML = `
        <div class="listening-score">${listeningScore} / ${total}</div>
        <div class="listening-score-label">${percent >= 80 ? 'Xuất sắc!' : percent >= 60 ? 'Khá tốt!' : 'Cần luyện thêm!'}</div>
        <p style="color:var(--text-secondary);margin-bottom:20px;">Điểm: ${percent}%</p>
        <button class="btn-start-lesson" onclick="startListeningExercise()" style="margin:0 auto;display:block;">
            Luyện lại &#8594;
        </button>
    `;
    if (percent >= 80) showCelebration();
}

// ────────────────────── Spaced Repetition ──────────────────────────

function loadSRS() { return loadFromStorage(STORAGE_KEYS.SRS, {}); }
function saveSRS(data) { saveToStorage(STORAGE_KEYS.SRS, data); }

function defaultSRSEntry(word) {
    return { word, interval: 1, easeFactor: 2.5, nextReview: todayString(), repetitions: 0 };
}

function updateSRS(word, quality) {
    const srs = loadSRS();
    const entry = srs[word] || defaultSRSEntry(word);
    if (quality >= 3) {
        if (entry.repetitions === 0) entry.interval = 1;
        else if (entry.repetitions === 1) entry.interval = 3;
        else entry.interval = Math.round(entry.interval * entry.easeFactor);
        entry.repetitions += 1;
    } else {
        entry.repetitions = 0;
        entry.interval = 1;
    }
    entry.easeFactor = Math.max(1.3,
        entry.easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
    );
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + entry.interval);
    entry.nextReview = nextDate.toISOString().split('T')[0];
    srs[word] = entry;
    saveSRS(srs);
}

function getDueWords() {
    const srs = loadSRS();
    const today = todayString();
    return Object.values(srs).filter(entry => entry.nextReview <= today);
}

function initSRSForVocabulary() {
    const vocabulary = loadVocabulary();
    const srs = loadSRS();
    let changed = false;
    vocabulary.forEach(v => {
        if (!srs[v.word]) {
            srs[v.word] = defaultSRSEntry(v.word);
            changed = true;
        }
    });
    if (changed) saveSRS(srs);
}

function startSRSReview() {
    const dueWords = getDueWords();
    if (dueWords.length === 0) {
        showToast('Không có từ nào cần ôn!', '\u{2705}');
        return;
    }
    currentSRSDueWords = dueWords;
    switchView('lesson');
    document.getElementById('lesson-view-title').innerHTML = 'Ôn tập từ vựng <span class="replay-badge">SRS</span>';
    document.querySelector('.step-progress').style.display = 'none';
    document.querySelector('.step-navigation').style.display = 'none';
    document.getElementById('btn-pause-lesson').style.display = 'none';
    startTimer();
    renderSRSCard(0);
}

function startVocabPractice() {
    const vocabulary = loadVocabulary();
    const filtered = getFilteredVocab(vocabulary);
    if (filtered.length === 0) {
        showToast('Không có từ nào để luyện!', '⚠️');
        return;
    }
    // Shuffle for variety
    const shuffled = [...filtered].sort(() => Math.random() - 0.5);
    currentSRSDueWords = shuffled.map(v => ({ word: v.word }));
    switchView('lesson');
    document.getElementById('lesson-view-title').innerHTML = 'Luyện tập từ vựng <span class="replay-badge">Vocab</span>';
    document.querySelector('.step-progress').style.display = 'none';
    document.querySelector('.step-navigation').style.display = 'none';
    document.getElementById('btn-pause-lesson').style.display = 'none';
    startTimer();
    renderSRSCard(0);
}

function renderSRSCard(index) {
    const container = document.getElementById('lesson-step-content');
    if (index >= currentSRSDueWords.length) {
        const minutes = Math.max(1, Math.round(timerSeconds / 60));
        const progress = loadProgress();
        progress.totalMinutes += minutes;
        saveProgress(progress);
        stopTimer();
        showCelebration();
        showToast(`Đã ôn xong ${currentSRSDueWords.length} từ!`, '\u{1F389}');
        document.querySelector('.step-progress').style.display = '';
        document.querySelector('.step-navigation').style.display = '';
        document.getElementById('btn-pause-lesson').style.display = '';
        setTimeout(() => switchView('dashboard'), 1500);
        return;
    }
    const entry = currentSRSDueWords[index];
    const vocab = loadVocabulary();
    const wordData = vocab.find(v => v.word === entry.word) || { word: entry.word, meaning: '?', ipa: '' };

    container.innerHTML = `
        <div class="srs-review-card">
            <div class="srs-progress">${index + 1} / ${currentSRSDueWords.length}</div>
            <div class="srs-word">${wordData.word}</div>
            <div class="srs-ipa">${wordData.ipa || ''}</div>
            <button class="btn-speak" onclick="speak('${esc(wordData.word)}')" style="margin-bottom:16px;">&#128264; Nghe</button>
            <div class="srs-meaning" id="srs-meaning">${wordData.meaning}</div>
            <button class="srs-reveal-btn" id="srs-reveal-btn" onclick="document.getElementById('srs-meaning').classList.add('revealed'); this.style.display='none'; document.getElementById('srs-rating').style.display='flex';">
                Xem nghĩa
            </button>
            <div class="srs-rating-buttons" id="srs-rating" style="display:none;">
                <button class="srs-rate-btn hard" onclick="rateSRS('${esc(entry.word)}', 2, ${index})">Khó</button>
                <button class="srs-rate-btn good" onclick="rateSRS('${esc(entry.word)}', 4, ${index})">Nhớ</button>
                <button class="srs-rate-btn easy" onclick="rateSRS('${esc(entry.word)}', 5, ${index})">Dễ</button>
            </div>
        </div>
    `;
}

function rateSRS(word, quality, index) {
    updateSRS(word, quality);
    renderSRSCard(index + 1);
}

// ────────────────────────────── Init ──────────────────────────────

async function initApp() {
    await initSupabaseData();
    await loadAppData();
    bindNavigation();
    renderDashboard();
    const scoreEl = document.getElementById('score-value');
    if (scoreEl) scoreEl.textContent = loadScore();
}

document.addEventListener('DOMContentLoaded', initApp);
