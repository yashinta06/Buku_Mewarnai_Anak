// ===== STATE MANAGEMENT =====
const state = {
    currentColor: '#FF6B6B',
    currentTool: 'brush',
    brushType: 'round',
    brushSize: 14,
    isDrawing: false,
    currentImageIndex: 0,
    currentCategory: 'hewan',
    undoStack: [],
    maxUndo: 20,
    canvasReady: false,
    stickerMode: false,        
    selectedSticker: null,
    stickerMode: false,
    selectedSticker: null,
    achievements: JSON.parse(localStorage.getItem('achievements') || '[]') 
};

// ===== AUDIO CONTROL =====
const bgMusic = document.getElementById('bgMusic');
const musicButtons = document.querySelectorAll('.btn-music-toggle');
let isMusicPlaying = false;

function toggleMusic() {
    if (isMusicPlaying) {
        bgMusic.pause();
        isMusicPlaying = false;
        musicButtons.forEach(btn => {
            btn.textContent = '🔇';
            btn.classList.remove('playing');
        });
    } else {
        bgMusic.volume = 0.3;
        bgMusic.play().catch(e => console.log("Play gagal:", e));
        isMusicPlaying = true;
        musicButtons.forEach(btn => {
            btn.textContent = '🔊';
            btn.classList.add('playing');
        });
    }
}

musicButtons.forEach(btn => btn.addEventListener('click', toggleMusic));

// ===== DARK MODE CONTROL =====
const darkModeBtns = document.querySelectorAll('.btn-dark-mode');
let isDarkMode = localStorage.getItem('darkMode') === 'true';

function applyTheme() {
    if (isDarkMode) {
        document.documentElement.setAttribute('data-theme', 'dark');
        darkModeBtns.forEach(btn => btn.textContent = '☀️'); // Ubah jadi matahari
    } else {
        document.documentElement.removeAttribute('data-theme');
        darkModeBtns.forEach(btn => btn.textContent = '🌙'); // Ubah jadi bulan
    }
}

// Terapkan tema saat aplikasi pertama kali dibuka
applyTheme();

// Event listener untuk semua tombol dark mode
darkModeBtns.forEach(btn => {
    btn.addEventListener('click', function() {
        isDarkMode = !isDarkMode; // Balikkan status (true jadi false, false jadi true)
        localStorage.setItem('darkMode', isDarkMode); // Simpan preferensi user
        applyTheme(); // Terapkan perubahan
    });
});

// ===== CANVAS =====
const canvas = document.getElementById('mainCanvas');
const ctx = canvas.getContext('2d', { willReadFrequently: true });
let currentLineArtImage = null;

// ===== DATA =====
const categories = [
    { id: 'hewan', name: 'Hewan', icon: '🐱' },
    { id: 'bunga', name: 'Bunga', icon: '🌸' },
    { id: 'alam', name: 'Alam', icon: '🌿' },
    { id: 'kendaraan', name: 'Kendaraan', icon: '🚀' }
];

const images = [
    { name: "Kucing", category: "hewan", src: "images/kucing.jpeg" },
    { name: "Anjing", category: "hewan", src: "images/anjing.jpeg" },
    { name: "Ikan", category: "hewan", src: "images/ikan.jpeg" },
    { name: "Kambing", category: "hewan", src: "images/kambing.jpeg" },
    { name: "Lumba-lumba", category: "hewan", src: "images/lumba.jpeg" },
    { name: "Sapi", category: "hewan", src: "images/sapi.jpeg" },
    { name: "Dinosaurus", category: "hewan", src: "images/dino.jpeg" },
    { name: "Mawar", category: "bunga", src: "images/mawar.jpeg" },
    { name: "Melati", category: "bunga", src: "images/melati.jpeg" },
    { name: "Tulip", category: "bunga", src: "images/tulip.jpeg" },
    { name: "Gunung", category: "alam", src: "images/gunung.jpeg" },
    { name: "Matahari", category: "bunga", src: "images/matahari.jpeg" },
    { name: "Pantai", category: "alam", src: "images/pantai.jpeg" },
    { name: "Sungai", category: "alam", src: "images/sungai.jpeg" },
    { name: "Taman", category: "alam", src: "images/taman.jpeg" },
    { name: "Becak", category: "kendaraan", src: "images/becak.jpeg" },
    { name: "Mobil", category: "kendaraan", src: "images/mobil.jpeg" },
    { name: "Motor", category: "kendaraan", src: "images/motor.jpeg" },
    { name: "Pesawat", category: "kendaraan", src: "images/pesawat.jpeg" },
    { name: "Sepeda", category: "kendaraan", src: "images/sepeda.jpeg" }
];

const paletteColors = [
    '#FF6B6B','#FF8E8E','#FFB4B4','#FF9F43','#FFBE76','#FFDAB3',
    '#FECA57','#FFEAA7','#FFF3CD','#10B981','#34D399','#A7F3D0',
    '#3B82F6','#60A5FA','#BFDBFE','#8B5CF6','#A78BFA','#DDD6FE',
    '#EC4899','#F472B6','#FBCFE8','#F97316','#FB923C','#FED7AA',
    '#000000','#555555','#AAAAAA','#FFFFFF','#F5F5DC','#DEB887'
];

const stickers = [
    '⭐','🌟','💫','✨','🌈','🦋','🌸','🌺','🌻','🌷','🌹',
    '🍎','🍊','🍋','🍇','🍓','🍒','🍑','🍍','🥝','🍉',
    '🐱','🐶','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮',
    '🐷','🐸','🐵','🐔','🐧','🐦','🦆','🦅','🦉','🐝',
    '🐞','🐌','🐛','🦋','🐢','🐍','🐙','🐠','🐬','🐳',
    '🚗','🚕','🚙','🚌','🚎','🏎️','🚓','🚑','🚒','🚐',
    '🎈','🎉','🎊','🎁','🎀','🎂','🎄','🎃','🎆','🎇',
    '❤️','🧡','💛','💚','💙','💜','🖤','🤍','💗','💖'
];

// ===== ACHIEVEMENT DATABASE =====
const achievementList = [
    { id: 'first_draw', icon: '🎨', name: 'Pelukis Cilik', desc: 'Selesaikan karya pertama' },
    { id: 'five_drawings', icon: '⭐', name: 'Rajin Berkarya', desc: 'Simpan 5 karya' },
    { id: 'ten_drawings', icon: '🏆', name: 'Produktif', desc: 'Simpan 10 karya' },
    { id: 'color_explorer', icon: '🌈', name: 'Penjelajah Warna', desc: 'Gunakan 10 warna berbeda' },
    { id: 'streak_3', icon: '🔥', name: 'Konsisten', desc: 'Buka aplikasi 3 hari berturut-turut' },
    { id: 'challenge_draw_1', icon: '🎯', name: 'Tantangan Selesai', desc: 'Selesaikan 1 tantangan harian' },
    { id: 'challenge_draw_3', icon: '🖼️', name: 'Master Tantangan', desc: 'Selesaikan 3 tantangan' },
    { id: 'brush_master', icon: '🖌️', name: 'Master Kuas', desc: 'Coba semua jenis kuas' },
    { id: 'sticker_king', icon: '⭐', name: 'Sticker King', desc: 'Tempel 20 stiker' },
    { id: 'gallery_explorer', icon: '👀', name: 'Explorer', desc: 'Buka galeri 5 kali' }
];

// ===== DAILY CHALLENGES DATABASE =====
const dailyChallenges = [
    { id: 'draw_1', icon: '🎨', text: 'Selesaikan 1 karya hari ini!', target: 1, reward: '⭐ Bintang', type: 'save' },
    { id: 'draw_3', icon: '🖼️', text: 'Warnai 3 gambar berbeda!', target: 3, reward: '🏆 Master', type: 'save' },
    { id: 'brush_3', icon: '🖌️', text: 'Coba 3 jenis kuas berbeda!', target: 3, reward: '🎨 Artist', type: 'brush' },
    { id: 'color_5', icon: '🌈', text: 'Gunakan 5 warna berbeda!', target: 5, reward: '🌈 Pelangi', type: 'color' },
    { id: 'sticker_5', icon: '⭐', text: 'Tempel 5 stiker di karyamu!', target: 5, reward: '✨ Sticker King', type: 'sticker' },
    { id: 'save_2', icon: '💾', text: 'Simpan 2 karya ke galeri!', target: 2, reward: '📚 Kolektor', type: 'save' },
    { id: 'gallery_1', icon: '👀', text: 'Buka Galeri karya kamu!', target: 1, reward: '🔍 Explorer', type: 'gallery' }
];

// ===== DAILY CHALLENGE STATE =====
let currentChallenge = null;

function getTodayKey() {
    var today = new Date();
    return today.getFullYear() + '-' + (today.getMonth() + 1) + '-' + today.getDate();
}

function getTodayChallenge() {
    var todayKey = getTodayKey();
    var saved = localStorage.getItem('daily_challenge');
    
    if (saved) {
        var data = JSON.parse(saved);
        if (data.date === todayKey) {
            return data;
        }
    }
    
    // Generate tantangan baru (konsisten seharian berdasarkan tanggal)
    var seed = new Date().getDate() + new Date().getMonth() * 31;
    var challengeIndex = seed % dailyChallenges.length;
    var challenge = dailyChallenges[challengeIndex];
    
    var newData = {
        date: todayKey,
        challengeId: challenge.id,
        progress: 0,
        completed: false,
        trackedItems: []
    };
    
    localStorage.setItem('daily_challenge', JSON.stringify(newData));
    return newData;
}

function loadChallengeUI() {
    var data = getTodayChallenge();
    var challenge = dailyChallenges.find(function(c) { return c.id === data.challengeId; });
    if (!challenge) return;
    
    currentChallenge = Object.assign({}, challenge, data);
    
    var iconEl = document.getElementById('challengeIcon');
    var textEl = document.getElementById('challengeText');
    var rewardEl = document.getElementById('challengeReward');
    var cardEl = document.getElementById('dailyChallengeCard');
    
    if (iconEl) iconEl.textContent = challenge.icon;
    if (rewardEl) rewardEl.textContent = challenge.reward;
    
    if (data.completed) {
        if (textEl) textEl.textContent = '✅ ' + challenge.text + ' (SELESAI!)';
        if (cardEl) cardEl.classList.add('completed');
    } else {
        if (textEl) textEl.textContent = challenge.text;
        if (cardEl) cardEl.classList.remove('completed');
    }
    
    updateChallengeProgress();
    updateStreakDisplay();
}

function updateChallengeProgress() {
    if (!currentChallenge) return;
    
    var progress = currentChallenge.progress;
    var target = currentChallenge.target;
    var percent = Math.min((progress / target) * 100, 100);
    
    var fill = document.getElementById('challengeProgressFill');
    var text = document.getElementById('challengeProgressText');
    if (fill) fill.style.width = percent + '%';
    if (text) text.textContent = progress + '/' + target;
}

function trackChallengeProgress(type, value) {
    var data = getTodayChallenge();
    var challenge = dailyChallenges.find(function(c) { return c.id === data.challengeId; });
    if (!challenge || challenge.type !== type || data.completed) return;
    
    // Untuk tipe unik (brush, color), cek duplikat
    if (type === 'brush' || type === 'color') {
        if (data.trackedItems.includes(value)) return;
        data.trackedItems.push(value);
        data.progress = data.trackedItems.length;
    } else {
        data.progress = data.progress + 1;
    }
    
    if (data.progress >= challenge.target) {
        data.completed = true;
    }
    
    localStorage.setItem('daily_challenge', JSON.stringify(data));
    currentChallenge = Object.assign({}, challenge, data);
    updateChallengeProgress();
    
    if (data.completed) {
        completeChallenge(challenge);
        checkAchievements();
    }
}

function completeChallenge(challenge) {
    showToast('🎉 Tantangan Selesai! Hadiah: ' + challenge.reward);
    launchConfetti();
    
    var cardEl = document.getElementById('dailyChallengeCard');
    var textEl = document.getElementById('challengeText');
    if (cardEl) cardEl.classList.add('completed');
    if (textEl) textEl.textContent = '✅ ' + challenge.text + ' (SELESAI!)';
    
    // Simpan achievement
    var achievements = JSON.parse(localStorage.getItem('achievements') || '[]');
    if (!achievements.includes('challenge_' + challenge.id)) {
        achievements.push('challenge_' + challenge.id);
        localStorage.setItem('achievements', JSON.stringify(achievements));
    }
}

function launchConfetti() {
    var container = document.getElementById('confettiContainer');
    if (!container) return;
    
    var colors = ['#FF6B6B', '#FECA57', '#10B981', '#3B82F6', '#EC4899', '#FFD166'];
    
    for (var i = 0; i < 50; i++) {
        var confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = Math.random() * 0.5 + 's';
        confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
        confetti.style.width = (Math.random() * 8 + 6) + 'px';
        confetti.style.height = confetti.style.width;
        confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
        container.appendChild(confetti);
        
        (function(c) {
            setTimeout(function() { if (c.parentNode) c.remove(); }, 3000);
        })(confetti);
    }
}

function updateStreak() {
    var todayKey = getTodayKey();
    var lastVisit = localStorage.getItem('last_visit_date');
    var streak = parseInt(localStorage.getItem('streak_count') || '0');
    
    if (lastVisit !== todayKey) {
        var yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        var yesterdayKey = yesterday.getFullYear() + '-' + (yesterday.getMonth() + 1) + '-' + yesterday.getDate();
        
        if (lastVisit === yesterdayKey) {
            streak++;
        } else {
            streak = 1;
        }
        
        localStorage.setItem('streak_count', streak);
        localStorage.setItem('last_visit_date', todayKey);
    }
    
    return streak;
}

function updateStreakDisplay() {
    var streak = updateStreak();
    var badge = document.getElementById('streakBadge');
    if (badge) badge.textContent = '🔥 ' + streak + ' Hari';
}

// ===== REWARD/ACHIEVEMENT SYSTEM =====
function openRewardGallery() {
    // ✅ PANGGIL checkAchievements() DULUAN biar achievement ter-update
    checkAchievements();
    
    var modal = document.getElementById('rewardModal');
    var content = document.getElementById('rewardContent');
    modal.classList.add('show');
    
    // Hitung statistik
    var gallery = JSON.parse(localStorage.getItem('mewarnai_gallery') || '[]');
    var streak = parseInt(localStorage.getItem('streak_count') || '0');
    var totalDrawings = gallery.length;
    
    var html = '<div class="reward-stats">';
    html += '<h4>📊 Statistik Kamu</h4>';
    html += '<p>🎨 Total Karya: ' + totalDrawings + '</p>';
    html += '<p>🔥 Streak: ' + streak + ' Hari</p>';
    html += '<p>🏆 Achievement: ' + state.achievements.length + '/' + achievementList.length + '</p>';
    html += '</div>';
    
    html += '<div class="reward-grid">';
    achievementList.forEach(function(ach) {
        var unlocked = state.achievements.includes(ach.id);
        html += '<div class="reward-item ' + (unlocked ? 'unlocked' : 'locked') + '" data-ach-id="' + ach.id + '">';
        html += '<div class="reward-icon">' + ach.icon + '</div>';
        html += '<div class="reward-name">' + ach.name + '</div>';
        html += '<div class="reward-desc">' + ach.desc + '</div>';
        html += '<div class="reward-status">' + (unlocked ? '✅ Terbuka' : '🔒 Terkunci') + '</div>';
        html += '</div>';
    });
    html += '</div>';
    
    content.innerHTML = html;
    
    // ✅ TAMBAH INI: Event listener untuk klik achievement card
    content.querySelectorAll('.reward-item').forEach(function(item) {
        item.addEventListener('click', function() {
            var achId = this.dataset.achId;
            var ach = achievementList.find(function(a) { return a.id === achId; });
            var unlocked = state.achievements.includes(achId);
            
            if (ach) {
                if (unlocked) {
                    showToast('🏆 ' + ach.name + ' - ' + ach.desc);
                } else {
                    showToast('🔒 ' + ach.name + ' belum terbuka. ' + ach.desc + '!');
                }
            }
        });
    });
}

function checkAndUnlockAchievement(achievementId) {
    if (!state.achievements.includes(achievementId)) {
        state.achievements.push(achievementId);
        localStorage.setItem('achievements', JSON.stringify(state.achievements));
        
        var ach = achievementList.find(function(a) { return a.id === achievementId; });
        if (ach) {
            showToast('🏆 Achievement Unlocked: ' + ach.name + '!');
            launchConfetti();
        }
    }
}

function checkAchievements() {
    var gallery = JSON.parse(localStorage.getItem('mewarnai_gallery') || '[]');
    var streak = parseInt(localStorage.getItem('streak_count') || '0');
    
    // First draw
    if (gallery.length >= 1) checkAndUnlockAchievement('first_draw');
    
    // 5 drawings
    if (gallery.length >= 5) checkAndUnlockAchievement('five_drawings');
    
    // 10 drawings
    if (gallery.length >= 10) checkAndUnlockAchievement('ten_drawings');
    
    // Streak 3 days
    if (streak >= 3) checkAndUnlockAchievement('streak_3');
    
    // Challenge completions
    var challengeCount = state.achievements.filter(function(a) { return a.startsWith('challenge_'); }).length;
    if (challengeCount >= 1) checkAndUnlockAchievement('challenge_draw_1');
    if (challengeCount >= 3) checkAndUnlockAchievement('challenge_draw_3');
}

const imageCache = {};

// ===== STICKER SETUP =====
function setupStickerPanel() {
    var grid = document.getElementById('stickerGrid');
    grid.innerHTML = '';
    stickers.forEach(function(emoji) {
        var item = document.createElement('div');
        item.className = 'sticker-item';
        item.textContent = emoji;
        item.addEventListener('click', function() {
            selectSticker(emoji, item);
        });
        grid.appendChild(item);
    });
}

function selectSticker(emoji, element) {
    state.selectedSticker = emoji;
    state.stickerMode = true;
    state.currentTool = 'sticker';
    
    document.querySelectorAll('.sticker-item').forEach(function(s) {
        s.classList.remove('selected');
    });
    if (element) element.classList.add('selected');
    
    document.getElementById('btnSticker').classList.add('active');
    showToast('Stiker: ' + emoji + ' - Klik di canvas!');
}

function placeSticker(x, y) {
    if (!state.selectedSticker) return;
    
    var fontSize = state.brushSize * 3; // Stiker 3x ukuran brush
    ctx.font = fontSize + 'px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.selectedSticker, x, y);
    
    saveUndoState();
    trackChallengeProgress('sticker', state.selectedSticker);
    var stickerCount = parseInt(localStorage.getItem('sticker_count') || '0');
    stickerCount++;
    localStorage.setItem('sticker_count', stickerCount);
    checkAchievements();
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(function() {
        var ls = document.getElementById('loadingScreen');
        var s1 = document.getElementById('slide1');
        if (ls) ls.classList.add('hidden');
        if (s1) s1.style.display = 'flex';
    }, 500);

    try { setupPalette(); } catch(e) { console.error('setupPalette:', e); }
    try { setupCategories(); } catch(e) { console.error('setupCategories:', e); }
    try { setupEventListeners(); } catch(e) { console.error('setupEventListeners:', e); }
    try { loadRecentDrawings(); } catch(e) { console.error('loadRecentDrawings:', e); }
    try { preloadAllImages(); } catch(e) { console.error('preloadAllImages:', e); }
    try { loadChallengeUI(); } catch(e) { console.error('loadChallengeUI:', e); }

    // MULAI MUSIK SAAT KLIK "MULAI BERMAIN"
    var btnStart = document.getElementById('btnStart');
    if (btnStart) {
        btnStart.addEventListener('click', function() {
            bgMusic.volume = 0.3;
            bgMusic.play().catch(e => console.log("Autoplay dicegah:", e));
            isMusicPlaying = true;
            musicButtons.forEach(mBtn => {
                mBtn.textContent = '🔊';
                mBtn.classList.add('playing');
            });
            showSlide(2);
        });
    }
});

function showSlide(n) {
    document.querySelectorAll('.slide').forEach(function(s) { s.style.display = 'none'; });
    if (n === 1) document.getElementById('slide1').style.display = 'flex';
    else if (n === 2) { document.getElementById('slide2').style.display = 'block'; loadRecentDrawings(); loadChallengeUI(); }
    else if (n === 3) { document.getElementById('slide3').style.display = 'block'; setupPicker(); }
    else if (n === 4) { document.getElementById('slide4').style.display = 'block'; setTimeout(setupCanvas, 100); }
}

function preloadAllImages() {
    images.forEach(function(img) {
        var image = new Image();
        image.onload = function() { imageCache[img.src] = image; };
        image.src = img.src;
    });
}

// ===== CATEGORIES =====
function setupCategories() {
    var grid = document.getElementById('categoryGrid');
    grid.innerHTML = '';
    categories.forEach(function(cat) {
        var card = document.createElement('div');
        card.className = 'category-card';
        var iconDiv = document.createElement('div');
        iconDiv.className = 'category-icon';
        iconDiv.textContent = cat.icon;
        var nameDiv = document.createElement('div');
        nameDiv.className = 'category-name';
        nameDiv.textContent = cat.name;
        card.appendChild(iconDiv);
        card.appendChild(nameDiv);
        card.addEventListener('click', function() {
            state.currentCategory = cat.id;
            state.currentImageIndex = 0;
            document.getElementById('pickerCategoryName').textContent = cat.icon + ' ' + cat.name;
            document.getElementById('pickerTitle').textContent = cat.name;
            showSlide(3);
        });
        grid.appendChild(card);
    });
}

// ===== PICKER =====
function setupPicker() {
    var grid = document.getElementById('pickerGrid');
    grid.innerHTML = '';
    var catImages = getImagesByCategory(state.currentCategory);
    if (catImages.length === 0) {
        grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#7A7A7A;padding:40px;">Belum ada gambar</p>';
        return;
    }
    catImages.forEach(function(img, index) {
        var card = document.createElement('div');
        card.className = 'picker-card';
        var imgEl = document.createElement('img');
        imgEl.className = 'picker-card-img';
        imgEl.src = img.src;
        imgEl.alt = img.name;
        var nameEl = document.createElement('div');
        nameEl.className = 'picker-card-name';
        nameEl.textContent = img.name;
        card.appendChild(imgEl);
        card.appendChild(nameEl);
        card.addEventListener('click', function() {
            state.currentImageIndex = index;
            document.getElementById('canvasTitle').textContent = img.name;
            document.getElementById('currentImageName').textContent = img.name;
            showSlide(4);
            setTimeout(function() { loadImageToCanvas(img); setupImageSelector(); }, 200);
        });
        grid.appendChild(card);
    });
}

function getImagesByCategory(catId) {
    return images.filter(function(img) { return img.category === catId; });
}

// ===== CANVAS =====
function setupCanvas() {
    if (state.canvasReady) return;
    var container = canvas.parentElement;
    var rect = container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) { setTimeout(setupCanvas, 100); return; }

    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;

    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    state.canvasReady = true;
    console.log("Canvas ready:", canvas.width, "x", canvas.height);

    if (currentLineArtImage) {
        drawLineArtToCanvas(currentLineArtImage);
    }
}

function drawLineArtToCanvas(img) {
    if (!state.canvasReady) { setTimeout(function() { drawLineArtToCanvas(img); }, 100); return; }
    var scale = Math.min(canvas.width / img.width, canvas.height / img.height) * 0.9;
    var x = (canvas.width - img.width * scale) / 2;
    var y = (canvas.height - img.height * scale) / 2;
    ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
}

function loadImageToCanvas(imgData) {
    var img = imageCache[imgData.src];
    if (img && img.complete) {
        currentLineArtImage = img;
        if (state.canvasReady) {
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            drawLineArtToCanvas(img);
            state.undoStack = [];
            saveUndoState();
        }
    } else {
        img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = function() {
            imageCache[imgData.src] = img;
            currentLineArtImage = img;
            if (state.canvasReady) {
                ctx.fillStyle = 'white';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                drawLineArtToCanvas(img);
                state.undoStack = [];
                saveUndoState();
            }
        };
        img.onerror = function() { console.error("Failed to load:", imgData.src); };
        img.src = imgData.src;
    }
}

function resizeCanvas() {
    if (!state.canvasReady) return;
    var container = canvas.parentElement;
    var rect = container.getBoundingClientRect();
    if (rect.width === 0) return;

    var tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width;
    tempCanvas.height = canvas.height;
    tempCanvas.getContext('2d').drawImage(canvas, 0, 0);

    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;

    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(tempCanvas, 0, 0, canvas.width, canvas.height);
    
    if (currentLineArtImage) drawLineArtToCanvas(currentLineArtImage);
}

function setupImageSelector() {
    var list = document.getElementById('imageList');
    list.innerHTML = '';
    var catImages = getImagesByCategory(state.currentCategory);
    catImages.forEach(function(img, index) {
        var thumb = document.createElement('div');
        thumb.className = 'image-thumb' + (index === state.currentImageIndex ? ' active' : '');
        var imgEl = document.createElement('img');
        imgEl.src = img.src;
        imgEl.alt = img.name;
        thumb.appendChild(imgEl);
        thumb.addEventListener('click', function() { selectImage(index, thumb, img); });
        list.appendChild(thumb);
    });
}

function selectImage(index, element, imgData) {
    if (state.undoStack.length > 1) { if (!confirm('Ganti gambar?')) return; }
    state.currentImageIndex = index;
    document.getElementById('currentImageName').textContent = imgData.name;
    document.getElementById('canvasTitle').textContent = imgData.name;
    document.querySelectorAll('.image-thumb').forEach(function(t) { t.classList.remove('active'); });
    if (element) element.classList.add('active');
    if (state.canvasReady) { loadImageToCanvas(imgData); }
    showToast(imgData.name + ' dipilih!');
}

// ===== PALETTE =====
function setupPalette() {
    var palette = document.getElementById('colorPalette');
    paletteColors.forEach(function(color, index) {
        var swatch = document.createElement('div');
        swatch.className = 'color-swatch' + (index === 0 ? ' active' : '');
        swatch.style.backgroundColor = color;
        swatch.addEventListener('click', function() { selectColor(color, swatch); });
        palette.appendChild(swatch);
    });
}

function selectColor(color, element) {
    state.currentColor = color;
    state.currentTool = 'brush';
    document.getElementById('customColor').value = color;
    document.querySelectorAll('.color-swatch').forEach(function(s) { s.classList.remove('active'); });
    if (element) element.classList.add('active');
    updateBrushIndicator();
    trackChallengeProgress('color', color);
}

// ===== EVENT LISTENERS =====
function setupEventListeners() {
    console.log('Setting up event listeners...');
    
    var brushButtons = document.querySelectorAll('.tool-btn[data-type]');
    console.log('Found brush buttons:', brushButtons.length);
    
// ===== STICKER BUTTON =====
document.getElementById('btnSticker').addEventListener('click', function() {
    var panel = document.getElementById('stickerPanel');
    if (panel.classList.contains('show')) {
        panel.classList.remove('show');
    } else {
        setupStickerPanel();
        panel.classList.add('show');
    }
});

document.getElementById('closeSticker').addEventListener('click', function() {
    document.getElementById('stickerPanel').classList.remove('show');
    state.stickerMode = false;
    state.currentTool = 'brush';
    document.getElementById('btnSticker').classList.remove('active');
});

    brushButtons.forEach(function(btn) {
        btn.addEventListener('click', function() {
            var type = this.dataset.type;
            console.log('Brush clicked:', type);
            
            state.brushType = type;
            state.currentTool = 'brush';
            
            var defaultSizes = { round: 14, marker: 20, pen: 3, spray: 15, crayon: 10, chalk: 14, watercolor: 18 };
            if (defaultSizes[type]) {
                state.brushSize = defaultSizes[type];
                document.getElementById('brushSize').value = state.brushSize;
                document.getElementById('sizeValue').textContent = state.brushSize;
            }
            
            updateBrushIndicator();
            trackChallengeProgress('brush', type);
            showToast('Kuas: ' + type);
            showToast('Kuas: ' + type);
        });
    });

    var brushSize = document.getElementById('brushSize');
    var sizeValue = document.getElementById('sizeValue');
    brushSize.addEventListener('input', function(e) {
        state.brushSize = parseInt(e.target.value);
        sizeValue.textContent = state.brushSize;
    });

    document.getElementById('customColor').addEventListener('input', function(e) {
        state.currentColor = e.target.value;
        state.currentTool = 'brush';
        document.querySelectorAll('.color-swatch').forEach(function(s) { s.classList.remove('active'); });
    });

    document.getElementById('btnUndo').addEventListener('click', undo);
    document.getElementById('btnClear').addEventListener('click', clearCanvas);
    document.getElementById('btnSave').addEventListener('click', function() { document.getElementById('saveModal').classList.add('show'); });
    document.getElementById('closeSave').addEventListener('click', function() { document.getElementById('saveModal').classList.remove('show'); });
    document.getElementById('btnDownload').addEventListener('click', downloadDrawing);
    document.getElementById('btnSaveCloud').addEventListener('click', saveToGallery);
    document.getElementById('btnGalleryHome').addEventListener('click', openGallery);
    document.getElementById('btnGalleryPicker').addEventListener('click', openGallery);
    document.getElementById('btnGalleryCanvas').addEventListener('click', openGallery);
    document.getElementById('closeGallery').addEventListener('click', function() { document.getElementById('galleryModal').classList.remove('show'); });
    document.getElementById('btnBackToHome').addEventListener('click', function() { showSlide(2); });
    document.getElementById('btnBackToPicker').addEventListener('click', function() { showSlide(3); });
// ===== REWARD MODAL EVENT LISTENERS =====
var btnReward = document.getElementById('btnReward');
if (btnReward) {
    btnReward.addEventListener('click', function() {
        openRewardGallery();
    });
}

var closeReward = document.getElementById('closeReward');
if (closeReward) {
    closeReward.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        document.getElementById('rewardModal').classList.remove('show');
        console.log('Reward modal closed');
    });
}

// Close modal saat klik di luar konten
var rewardModal = document.getElementById('rewardModal');
if (rewardModal) {
    rewardModal.addEventListener('click', function(e) {
        if (e.target === rewardModal) {
            rewardModal.classList.remove('show');
        }
    });
}

    canvas.addEventListener('mousedown', function(e) {
    // TAMBAH INI: Handle stiker
    if (state.stickerMode && state.selectedSticker) {
        var coords = getCanvasCoords(e);
        placeSticker(coords.x, coords.y);
        return;
    }
    
    if (state.currentTool === 'fill') {
        var coords = getCanvasCoords(e);
        floodFill(Math.round(coords.x), Math.round(coords.y), state.currentColor);
        saveUndoState();
        return;
    }
    state.isDrawing = true;
    var coords = getCanvasCoords(e);
    drawAt(coords.x, coords.y);
});

    canvas.addEventListener('mousemove', function(e) {
        if (!state.isDrawing) return;
        var coords = getCanvasCoords(e);
        drawAt(coords.x, coords.y);
    });

    canvas.addEventListener('mouseup', function() {
        if (state.isDrawing) { state.isDrawing = false; saveUndoState(); }
    });

    canvas.addEventListener('mouseout', function() {
        if (state.isDrawing) { state.isDrawing = false; saveUndoState(); }
    });

    canvas.addEventListener('touchstart', function(e) {
    e.preventDefault();
    
    // TAMBAH INI: Handle stiker
    if (state.stickerMode && state.selectedSticker) {
        var coords = getCanvasCoords(e);
        placeSticker(coords.x, coords.y);
        return;
    }
    
    if (state.currentTool === 'fill') {
        var coords = getCanvasCoords(e);
        floodFill(Math.round(coords.x), Math.round(coords.y), state.currentColor);
        saveUndoState();
        return;
    }
    state.isDrawing = true;
    var coords = getCanvasCoords(e);
    drawAt(coords.x, coords.y);
}, { passive: false });

    canvas.addEventListener('touchmove', function(e) {
        e.preventDefault();
        if (!state.isDrawing) return;
        var coords = getCanvasCoords(e);
        drawAt(coords.x, coords.y);
    }, { passive: false });

    canvas.addEventListener('touchend', function() {
        if (state.isDrawing) { state.isDrawing = false; saveUndoState(); }
    });

    canvas.addEventListener('touchcancel', function() {
        if (state.isDrawing) { state.isDrawing = false; saveUndoState(); }
    });

    window.addEventListener('resize', function() { 
        if (state.canvasReady) resizeCanvas(); 
    });
}

function updateBrushIndicator() {
    var indicator = document.getElementById('brushIndicator');
    if (indicator) {
        var icons = { round: '🖌️', marker: '🖊️', pen: '✒️', spray: '💨', crayon: '🖍️', chalk: '🎨', watercolor: '💧' };
        indicator.textContent = (icons[state.brushType] || '🖌️') + ' ' + state.brushType;
    }
    
    document.querySelectorAll('.tool-btn').forEach(function(btn) {
        if (btn.dataset.type) {
            btn.classList.toggle('active', btn.dataset.type === state.brushType);
        }
    });
}

// ===== DRAWING =====
function getCanvasCoords(e) {
    var rect = canvas.getBoundingClientRect();
    var scaleX = canvas.width / rect.width;
    var scaleY = canvas.height / rect.height;
    var clientX, clientY;
    if (e.touches && e.touches.length > 0) { 
        clientX = e.touches[0].clientX; clientY = e.touches[0].clientY; 
    } else if (e.changedTouches && e.changedTouches.length > 0) { 
        clientX = e.changedTouches[0].clientX; clientY = e.changedTouches[0].clientY; 
    } else { 
        clientX = e.clientX; clientY = e.clientY; 
    }
    return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
}

function drawAt(x, y) {
    if (state.currentTool === 'eraser') {
        ctx.beginPath();
        ctx.arc(x, y, state.brushSize / 2, 0, Math.PI * 2);
        ctx.fillStyle = 'white';
        ctx.fill();
    } else if (state.currentTool === 'brush') {
        drawWithBrush(x, y);
    }
}

function drawWithBrush(x, y) {
    var size = state.brushSize;
    var color = state.currentColor;
    
    switch(state.brushType) {
        case 'round':
            ctx.beginPath(); ctx.arc(x, y, size / 2, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
            break;
        case 'marker':
            ctx.beginPath(); ctx.arc(x, y, size / 2, 0, Math.PI * 2); ctx.globalAlpha = 0.7; ctx.fillStyle = color; ctx.fill(); ctx.globalAlpha = 1.0;
            break;
        case 'pen':
            ctx.beginPath(); ctx.arc(x, y, size / 2, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
            break;
        case 'spray':
            for (var i = 0; i < size * 2; i++) {
                var angle = Math.random() * Math.PI * 2;
                var distance = Math.random() * size * 2;
                ctx.beginPath(); ctx.arc(x + Math.cos(angle)*distance, y + Math.sin(angle)*distance, Math.random()*2+1, 0, Math.PI*2);
                ctx.fillStyle = color; ctx.globalAlpha = Math.random()*0.5+0.3; ctx.fill();
            }
            ctx.globalAlpha = 1.0;
            break;
        case 'crayon':
            for (var i = 0; i < 20; i++) {
                var ox = (Math.random()-0.5)*size, oy = (Math.random()-0.5)*size;
                var v = Math.random()*20-10;
                var r = Math.max(0, Math.min(255, parseInt(color.slice(1,3),16)+v));
                var g = Math.max(0, Math.min(255, parseInt(color.slice(3,5),16)+v));
                var b = Math.max(0, Math.min(255, parseInt(color.slice(5,7),16)+v));
                ctx.beginPath(); ctx.arc(x+ox, y+oy, Math.random()*3+1, 0, Math.PI*2);
                ctx.fillStyle = 'rgb('+r+','+g+','+b+')'; ctx.globalAlpha = Math.random()*0.3+0.7; ctx.fill();
            }
            ctx.globalAlpha = 1.0;
            break;
        case 'chalk':
            for (var i = 0; i < 15; i++) {
                ctx.beginPath(); ctx.arc(x+(Math.random()-0.5)*size*1.5, y+(Math.random()-0.5)*size*1.5, Math.random()*4+2, 0, Math.PI*2);
                ctx.fillStyle = color; ctx.globalAlpha = Math.random()*0.4+0.4; ctx.fill();
            }
            ctx.globalAlpha = 1.0;
            break;
        case 'watercolor':
            ctx.beginPath(); ctx.arc(x, y, size/2, 0, Math.PI*2); ctx.globalAlpha=0.3; ctx.fillStyle=color; ctx.fill();
            ctx.beginPath(); ctx.arc(x, y, size/3, 0, Math.PI*2); ctx.globalAlpha=0.5; ctx.fill();
            ctx.globalAlpha = 1.0;
            break;
    }
}

// ===== FLOOD FILL =====
function floodFill(startX, startY, fillColor) {
    var imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    var data = imageData.data;
    var width = canvas.width, height = canvas.height;
    var startPos = (startY * width + startX) * 4;
    var startR = data[startPos], startG = data[startPos+1], startB = data[startPos+2], startA = data[startPos+3];
    var fillR = parseInt(fillColor.slice(1,3), 16), fillG = parseInt(fillColor.slice(3,5), 16), fillB = parseInt(fillColor.slice(5,7), 16);
    if (startR === fillR && startG === fillG && startB === fillB) return;

    var tolerance = 30;
    var stack = [[startX, startY]];
    var visited = new Uint8Array(width * height);

    while (stack.length > 0) {
        var xy = stack.pop(); var x = xy[0], y = xy[1];
        var pos = (y * width + x) * 4; var visitedPos = y * width + x;
        if (x<0||x>=width||y<0||y>=height) continue;
        if (visited[visitedPos]) continue;
        if (data[pos] < 80 && data[pos+1] < 80 && data[pos+2] < 80) continue; 
        
        if (Math.abs(data[pos]-startR)<=tolerance && Math.abs(data[pos+1]-startG)<=tolerance && Math.abs(data[pos+2]-startB)<=tolerance) {
            visited[visitedPos] = 1;
            data[pos]=fillR; data[pos+1]=fillG; data[pos+2]=fillB; data[pos+3]=255;
            stack.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);
        }
    }
    ctx.putImageData(imageData, 0, 0);
}

// ===== UNDO =====
function saveUndoState() {
    if (canvas.width === 0 || canvas.height === 0) return;
    var imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    state.undoStack.push(imageData);
    if (state.undoStack.length > state.maxUndo) {
        state.undoStack.shift();
    }
}

function undo() {
    if (state.undoStack.length <= 1) {
        showToast('Tidak ada undo');
        return;
    }
    state.undoStack.pop();
    var previousState = state.undoStack[state.undoStack.length - 1];
    ctx.putImageData(previousState, 0, 0);
    showToast('Undo!');
}

// ===== CLEAR CANVAS =====
function clearCanvas() {
    if (!state.canvasReady) { showToast('Canvas belum siap'); return; }
    if (confirm('Hapus semua warna?')) {
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        if (currentLineArtImage) drawLineArtToCanvas(currentLineArtImage);
        state.undoStack = [];
        saveUndoState();
        showToast('Canvas dibersihkan!');
    }
}

// ===== SAVE TO GALLERY =====
function saveToGallery() {
    var title = document.getElementById('drawingTitle').value.trim();
    if (!title) { showToast('Masukkan judul dulu!'); return; }

    var saveStatus = document.getElementById('saveStatus');
    var btnSaveCloud = document.getElementById('btnSaveCloud');
    btnSaveCloud.disabled = true;
    btnSaveCloud.textContent = 'Menyimpan...';
    saveStatus.className = 'save-status';
    saveStatus.style.display = 'none';

    try {
        var imageDataUrl = canvas.toDataURL('image/png');
        var imageName = document.getElementById('currentImageName').textContent;
        
        var itemData = {
            id: 'draw_' + Date.now(),
            title: title,
            imageName: imageName,
            imageData: imageDataUrl,
            createdAt: new Date().toISOString(),
            color: state.currentColor
        };
        
        var gallery = JSON.parse(localStorage.getItem('mewarnai_gallery') || '[]');
        gallery.unshift(itemData);
        localStorage.setItem('mewarnai_gallery', JSON.stringify(gallery));
        
        var link = document.createElement('a');
        link.download = title.replace(/\s+/g, '_') + '_' + Date.now() + '.png';
        link.href = imageDataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        saveStatus.className = 'save-status success';
        saveStatus.textContent = 'Berhasil disimpan & didownload!';
        saveStatus.style.display = 'block';
        btnSaveCloud.textContent = 'Tersimpan!';
        showToast('Karya disimpan!');
        trackChallengeProgress('save', 'saved');
        checkAchievements();

        setTimeout(function() {
            document.getElementById('saveModal').classList.remove('show');
            btnSaveCloud.disabled = false;
            btnSaveCloud.textContent = 'Simpan ke Galeri';
            saveStatus.style.display = 'none';
            document.getElementById('drawingTitle').value = '';
        }, 1500);
    } catch (error) {
        console.error('Save error:', error);
        saveStatus.className = 'save-status error';
        saveStatus.textContent = 'Gagal: ' + error.message;
        saveStatus.style.display = 'block';
        btnSaveCloud.disabled = false;
        btnSaveCloud.textContent = 'Simpan ke Galeri';
    }
}

// ===== DOWNLOAD =====
function downloadDrawing() {
    var link = document.createElement('a');
    link.download = 'mewarnai-' + Date.now() + '.png';
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Download berhasil!');
    document.getElementById('saveModal').classList.remove('show');
}

// ===== GALLERY =====
function openGallery() {
    trackChallengeProgress('gallery', 'opened');
    var modal = document.getElementById('galleryModal');
    var content = document.getElementById('galleryContent');
    modal.classList.add('show');
    content.innerHTML = '<p style="text-align:center;padding:20px;">Memuat...</p>';

    var gallery = JSON.parse(localStorage.getItem('mewarnai_gallery') || '[]');
    if (gallery.length === 0) {
        content.innerHTML = '<p style="text-align:center;color:#7A7A7A;padding:40px;">Belum ada karya. Yuk mulai mewarnai!</p>';
        return;
    }

    var html = '<div class="gallery-grid">';
    gallery.forEach(function(item) {
        var date = new Date(item.createdAt).toLocaleDateString('id-ID');
        html += '<div class="gallery-item">';
        html += '<img src="' + item.imageData + '" alt="' + item.title + '">';
        html += '<div class="gallery-item-info"><strong>' + item.title + '</strong><small>' + item.imageName + ' - ' + date + '</small></div>';
        html += '<div class="gallery-item-actions">';
        html += '<button class="btn-view" data-id="' + item.id + '">Lihat</button>';
        html += '<button class="btn-download" data-id="' + item.id + '">Download</button>';
        html += '<button class="btn-delete" data-id="' + item.id + '">Hapus</button>';
        html += '</div></div>';
    });
    html += '</div>';
    content.innerHTML = html;

    content.querySelectorAll('.btn-view').forEach(function(btn) {
        btn.addEventListener('click', function() {
            var item = gallery.find(function(g) { return g.id === btn.dataset.id; });
            if (item) {
                var win = window.open();
                win.document.write('<html><head><title>'+item.title+'</title><style>body{margin:0;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#f0f0f0;}img{max-width:100%;}</style></head><body><img src="'+item.imageData+'"></body></html>');
            }
        });
    });

    content.querySelectorAll('.btn-download').forEach(function(btn) {
        btn.addEventListener('click', function() {
            var item = gallery.find(function(g) { return g.id === btn.dataset.id; });
            if (item) {
                var link = document.createElement('a');
                link.download = item.title+'.png';
                link.href = item.imageData;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                showToast('Download berhasil!');
            }
        });
    });

    content.querySelectorAll('.btn-delete').forEach(function(btn) {
        btn.addEventListener('click', function() {
            if (!confirm('Hapus karya ini?')) return;
            var updatedGallery = gallery.filter(function(g) { return g.id !== btn.dataset.id; });
            localStorage.setItem('mewarnai_gallery', JSON.stringify(updatedGallery));
            showToast('Dihapus!');
            openGallery();
        });
    });
}

function loadRecentDrawings() {
    var container = document.getElementById('recentDrawings');
    var gallery = JSON.parse(localStorage.getItem('mewarnai_gallery') || '[]');
    if (gallery.length === 0) {
        container.innerHTML = '<p style="text-align:center;color:#7A7A7A;grid-column:1/-1;">Belum ada karya</p>';
        return;
    }
    var html = '';
    gallery.slice(0, 6).forEach(function(item) {
        html += '<div class="recent-item"><img src="' + item.imageData + '" alt="' + item.title + '"></div>';
    });
    container.innerHTML = html;
}

function showToast(message) {
    var toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(function() { toast.classList.remove('show'); }, 2500);
}