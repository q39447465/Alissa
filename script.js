// ==========================================
// НАСТРОЙКИ ОБЛАКА (JSONBin)
// ==========================================
const JSONBIN_BIN_ID = "6b217b681b791d55a1f5f910";
const JSONBIN_MASTER_KEY = "$2a$10$lMmUMZcCjr6DSGQdMx56luxfS2YLa1OR9cHXR65z2b.ONaE5RdGkW";

// ==========================================
// 1. КЛИКЕР
// ==========================================
let score = 0;
let scorePerSecond = 0;

const upgrades = {
    cursor: { price: 15, count: 0, cps: 1 },
    grandma: { price: 100, count: 0, cps: 5 },
    farm: { price: 500, count: 0, cps: 20 }
};

const scoreEl = document.getElementById('score');
const clickArea = document.getElementById('clickArea');

if (clickArea && scoreEl) {
    function saveGame() {
        localStorage.setItem('clickerSave', JSON.stringify({ score, upgrades }));
    }

    function loadGame() {
        const saved = localStorage.getItem('clickerSave');
        if (saved) {
            const data = JSON.parse(saved);
            score = data.score;
            for (const key in data.upgrades) {
                if (upgrades[key]) upgrades[key] = data.upgrades[key];
            }
            recalculateCPS();
            updateUI();
        }
    }

    clickArea.addEventListener('click', (e) => {
        score++;
        updateUI();
        createFloatingText(e);
    });

    function createFloatingText(e) {
        const text = document.createElement('div');
        text.className = 'floating-text';
        text.textContent = '+1';
        const rect = clickArea.getBoundingClientRect();
        text.style.left = (e.clientX - rect.left) + 'px';
        text.style.top = (e.clientY - rect.top) + 'px';
        clickArea.appendChild(text);
        setTimeout(() => text.remove(), 1000);
    }

    function buyUpgrade(key) {
        const item = upgrades[key];
        if (score >= item.price) {
            score -= item.price;
            item.count++;
            item.price = Math.floor(item.price * 1.15);
            recalculateCPS();
            updateUI();
            saveGame();
        }
    }

    const b1 = document.getElementById('buy-cursor');
    const b2 = document.getElementById('buy-grandma');
    const b3 = document.getElementById('buy-farm');
    if (b1) b1.addEventListener('click', () => buyUpgrade('cursor'));
    if (b2) b2.addEventListener('click', () => buyUpgrade('grandma'));
    if (b3) b3.addEventListener('click', () => buyUpgrade('farm'));

    function recalculateCPS() {
        scorePerSecond =
            (upgrades.cursor.count * upgrades.cursor.cps) +
            (upgrades.grandma.count * upgrades.grandma.cps) +
            (upgrades.farm.count * upgrades.farm.cps);
    }

    function updateUI() {
        scoreEl.textContent = Math.floor(score);
        for (const key in upgrades) {
            const btn = document.getElementById(`buy-${key}`);
            const countEl = document.getElementById(`count-${key}`);
            if (btn) {
                btn.textContent = upgrades[key].price;
                btn.disabled = score < upgrades[key].price;
            }
            if (countEl) countEl.textContent = `Куплено: ${upgrades[key].count}`;
        }
    }

    setInterval(() => {
        if (scorePerSecond > 0) {
            score += scorePerSecond / 10;
            updateUI();
        }
    }, 100);

    setInterval(saveGame, 5000);
    loadGame();
}

// ==========================================
// 2. ДОБАВЛЕНИЕ ИГРЫ (работает на add.html)
// ==========================================
const gameForm = document.getElementById('gameForm');
const imageInput = document.getElementById('gameImage');
const fileInput = document.getElementById('gameFile');
const previewImg = document.getElementById('previewImg');

let base64Image = "";
let gameCode = "";

if (gameForm) {
    if (imageInput) {
        imageInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    base64Image = event.target.result;
                    previewImg.src = base64Image;
                    previewImg.style.display = 'block';
                };
                reader.readAsDataURL(file);
            }
        });
    }

    if (fileInput) {
        fileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    gameCode = event.target.result;
                };
                reader.readAsText(file);
            }
        });
    }

    gameForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = document.getElementById('gameTitle').value;
        const desc = document.getElementById('gameDesc').value;

        if (!base64Image) {
            alert("Пожалуйста, выберите картинку!");
            return;
        }

        const newGame = { title, desc, image: base64Image, code: gameCode };
        const customGames = await getCloudGames();
        customGames.push(newGame);
        await saveCloudGames(customGames);

        alert('Игра успешно добавлена!');
        window.location.href = 'index.html';
    });
}

// ==========================================
// 3. ВХОД / РОЛИ
// ==========================================
const loginForm = document.getElementById('loginForm');

if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = document.getElementById('username').value.toLowerCase();
        const pass = document.getElementById('password').value;

        if (user === 'admin' && pass === '123') {
            localStorage.setItem('currentUser', 'admin');
            alert('Добро пожаловать, Создатель!');
        } else {
            localStorage.setItem('currentUser', 'user');
            alert('Вы вошли как Игрок.');
        }

        window.location.href = 'index.html';
    });
}

// ==========================================
// 4. ГЛАВНАЯ СТРАНИЦА (Профиль, Роли, Игры)
// ==========================================
const gamesGrid = document.getElementById('gamesGrid');
const adminBlock = document.getElementById('adminBlock');
const profileIcon = document.getElementById('profileIcon');
const profileMenu = document.getElementById('profileMenu');
const menuAddGame = document.getElementById('menuAddGame');
const menuLogout = document.getElementById('menuLogout');
const menuLogin = document.getElementById('menuLogin');

const currentUser = localStorage.getItem('currentUser');

if (currentUser) {
    const currencyEl = document.getElementById('userCurrency');
    if (currencyEl) currencyEl.textContent = localStorage.getItem('userCurrency') || '100';

    if (menuLogin) menuLogin.style.display = 'none';
    if (menuLogout) menuLogout.style.display = 'flex';

    if (currentUser === 'admin') {
        if (menuAddGame) menuAddGame.style.display = 'flex';
        if (adminBlock) adminBlock.style.display = 'block';
    } else {
        if (menuAddGame) menuAddGame.style.display = 'none';
        if (adminBlock) adminBlock.style.display = 'none';
    }
} else {
    if (menuLogout) menuLogout.style.display = 'none';
    if (menuLogin) menuLogin.style.display = 'flex';
    if (menuAddGame) menuAddGame.style.display = 'none';
    if (adminBlock) adminBlock.style.display = 'none';
}

if (profileIcon) {
    profileIcon.addEventListener('click', (e) => {
        e.stopPropagation();
        profileMenu.classList.toggle('active');
    });
}

document.addEventListener('click', (e) => {
    if (profileMenu && !profileMenu.contains(e.target) && !profileIcon.contains(e.target)) {
        profileMenu.classList.remove('active');
    }
});

if (menuLogout) {
    menuLogout.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('currentUser');
        window.location.reload();
    });
}

// Функции облака
async function getCloudGames() {
    try {
        const res = await fetch(`https://api.jsonbin.io/v3/b/${JSONBIN_BIN_ID}/latest`, {
            headers: { "X-Master-Key": JSONBIN_MASTER_KEY }
        });
        const data = await res.json();
        return data.record.games || [];
    } catch (e) {
        console.error("Ошибка загрузки:", e);
        return [];
    }
}

async function saveCloudGames(games) {
    try {
        await fetch(`https://api.jsonbin.io/v3/b/${JSONBIN_BIN_ID}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "X-Master-Key": JSONBIN_MASTER_KEY
            },
            body: JSON.stringify({ games: games })
        });
    } catch (e) {
        console.error("Ошибка сохранения:", e);
    }
}

if (gamesGrid) {
    async function renderGames() {
        document.querySelectorAll('.custom-game-card').forEach(card => card.remove());

        const customGames = await getCloudGames();
        const userRole = localStorage.getItem('currentUser');

        customGames.forEach((game, index) => {
            const a = document.createElement('a');
            a.className = 'game-card custom-game-card';

            if (game.code) {
                a.href = '#';
                a.addEventListener('click', (e) => {
                    if (e.target.classList.contains('delete-btn') || e.target.classList.contains('download-btn')) return;
                    e.preventDefault();
                    const blob = new Blob([game.code], { type: 'text/html' });
                    window.open(URL.createObjectURL(blob), '_blank');
                });
            } else {
                a.href = '#';
            }

            const imgWrapper = document.createElement('div');
            imgWrapper.className = 'image-placeholder';

            if (game.image && game.image !== 'placeholder') {
                const img = document.createElement('img');
                img.src = game.image;
                img.alt = game.title;
                img.className = 'game-img';
                imgWrapper.appendChild(img);
            } else {
                imgWrapper.textContent = 'картинка';
            }
            a.appendChild(imgWrapper);

            const titleDiv = document.createElement('div');
            titleDiv.className = 'game-title';
            titleDiv.textContent = game.title;
            a.appendChild(titleDiv);

            if (game.code) {
                const dlBtn = document.createElement('button');
                dlBtn.className = 'download-btn';
                dlBtn.innerHTML = '⬇️';
                dlBtn.title = 'Скачать игру';
                dlBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const blob = new Blob([game.code], { type: 'text/html' });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = `${game.title}.html`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    URL.revokeObjectURL(url);
                });
                a.appendChild(dlBtn);
            }

            if (userRole === 'admin') {
                const delBtn = document.createElement('button');
                delBtn.className = 'delete-btn';
                delBtn.innerHTML = '🗑️';
                delBtn.title = 'Удалить игру';

                delBtn.addEventListener('click', async (e) => {
                    e.preventDefault();
                    e.stopPropagation();

                    if (confirm(`Удалить игру "${game.title}"?`)) {
                        const currentGames = await getCloudGames();
                        currentGames.splice(index, 1);
                        await saveCloudGames(currentGames);
                        renderGames();
                    }
                });
                a.appendChild(delBtn);
            }

            gamesGrid.appendChild(a);
        });
    }

    renderGames();
}

// ==========================================
// 3. ВХОД / РОЛИ
// ==========================================
const loginForm = document.getElementById('loginForm');

if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = document.getElementById('username').value.toLowerCase();
        const pass = document.getElementById('password').value;

        if (user === 'admin' && pass === '123') {
            localStorage.setItem('currentUser', 'admin');
            alert('Добро пожаловать, Создатель!');
        } else {
            localStorage.setItem('currentUser', 'user');
            alert('Вы вошли как Игрок.');
        }

        window.location.href = 'index.html';
    });
}

// ==========================================
// 4. ГЛАВНАЯ СТРАНИЦА (Профиль, Роли, Игры)
// ==========================================
const gamesGrid = document.getElementById('gamesGrid');
const adminBlock = document.getElementById('adminBlock');
const profileIcon = document.getElementById('profileIcon');
const profileMenu = document.getElementById('profileMenu');
const menuAddGame = document.getElementById('menuAddGame');
const menuLogout = document.getElementById('menuLogout');
const menuLogin = document.getElementById('menuLogin');

const currentUser = localStorage.getItem('currentUser');

if (currentUser) {
    const currencyEl = document.getElementById('userCurrency');
    if (currencyEl) currencyEl.textContent = localStorage.getItem('userCurrency') || '100';

    if (menuLogin) menuLogin.style.display = 'none';
    if (menuLogout) menuLogout.style.display = 'flex';

    if (currentUser === 'admin') {
        if (menuAddGame) menuAddGame.style.display = 'flex';
        if (adminBlock) adminBlock.style.display = 'block';
    } else {
        if (menuAddGame) menuAddGame.style.display = 'none';
        if (adminBlock) adminBlock.style.display = 'none';
    }
} else {
    if (menuLogout) menuLogout.style.display = 'none';
    if (menuLogin) menuLogin.style.display = 'flex';
    if (menuAddGame) menuAddGame.style.display = 'none';
    if (adminBlock) adminBlock.style.display = 'none';
}

if (profileIcon) {
    profileIcon.addEventListener('click', (e) => {
        e.stopPropagation();
        profileMenu.classList.toggle('active');
    });
}

document.addEventListener('click', (e) => {
    if (profileMenu && !profileMenu.contains(e.target) && !profileIcon.contains(e.target)) {
        profileMenu.classList.remove('active');
    }
});

if (menuLogout) {
    menuLogout.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('currentUser');
        window.location.reload();
    });
}

if (gamesGrid) {
    function renderGames() {
        document.querySelectorAll('.custom-game-card').forEach(card => card.remove());

        const customGames = JSON.parse(localStorage.getItem('customGames')) || [];
        const userRole = localStorage.getItem('currentUser');

        customGames.forEach((game, index) => {
            const a = document.createElement('a');
            a.className = 'game-card custom-game-card';

            if (game.code) {
                a.href = '#';
                a.addEventListener('click', (e) => {
                    if (e.target.classList.contains('delete-btn') || e.target.classList.contains('download-btn')) return;
                    e.preventDefault();
                    const blob = new Blob([game.code], { type: 'text/html' });
                    window.open(URL.createObjectURL(blob), '_blank');
                });
            } else {
                a.href = '#';
            }

            const imgWrapper = document.createElement('div');
            imgWrapper.className = 'image-placeholder';

            if (game.image && game.image !== 'placeholder') {
                const img = document.createElement('img');
                img.src = game.image;
                img.alt = game.title;
                img.className = 'game-img';
                imgWrapper.appendChild(img);
            } else {
                imgWrapper.textContent = 'картинка';
            }
            a.appendChild(imgWrapper);

            const titleDiv = document.createElement('div');
            titleDiv.className = 'game-title';
            titleDiv.textContent = game.title;
            a.appendChild(titleDiv);

            // Кнопка скачивания (доступна ВСЕМ)
            if (game.code) {
                const dlBtn = document.createElement('button');
                dlBtn.className = 'download-btn';
                dlBtn.innerHTML = '⬇️';
                dlBtn.title = 'Скачать игру';
                dlBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();

                    const blob = new Blob([game.code], { type: 'text/html' });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = `${game.title}.html`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    URL.revokeObjectURL(url);
                });
                a.appendChild(dlBtn);
            }

            // Кнопка удаления (только для админа)
            if (userRole === 'admin') {
                const delBtn = document.createElement('button');
                delBtn.className = 'delete-btn';
                delBtn.innerHTML = '🗑️';
                delBtn.title = 'Удалить игру';

                delBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();

                    if (confirm(`Удалить игру "${game.title}"?`)) {
                        let currentGames = JSON.parse(localStorage.getItem('customGames')) || [];
                        currentGames.splice(index, 1);
                        localStorage.setItem('customGames', JSON.stringify(currentGames));
                        renderGames();
                    }
                });
                a.appendChild(delBtn);
            }

            gamesGrid.appendChild(a);
        });
    }

    renderGames();
}
// ==========================================
// 5. НАСТРОЙКА ПРОФИЛЯ (profile.html)
// ==========================================
const profileForm = document.getElementById('profileForm');

if (profileForm) {
    const nameInput = document.getElementById('profileName');
    const avatarInput = document.getElementById('profileAvatar');
    const passInput = document.getElementById('profilePassword');
    const currInput = document.getElementById('profileCurrency');
    const currencyGroup = document.getElementById('currencyGroup');
    const currencyInfo = document.getElementById('currencyInfo');
    const currencyValue = document.getElementById('currencyValue');

    const currentUser = localStorage.getItem('currentUser');

    // Загружаем текущие данные в поля
    if (nameInput) nameInput.value = localStorage.getItem('profileName') || 'Игрок';
    if (avatarInput) avatarInput.value = localStorage.getItem('profileAvatar') || '👤';

    // Если АДМИН — показываем поле ввода валюты
    if (currentUser === 'admin') {
        if (currencyGroup) currencyGroup.style.display = 'flex';
        if (currencyInfo) currencyInfo.style.display = 'none';
        if (currInput) currInput.value = localStorage.getItem('userCurrency') || '100';
    } else {
        // Если обычный игрок — скрываем поле ввода и показываем только число
        if (currencyGroup) currencyGroup.style.display = 'none';
        if (currencyInfo) currencyInfo.style.display = 'flex';
        if (currencyValue) {
            currencyValue.textContent = localStorage.getItem('userCurrency') || '100';
        }
    }

    profileForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const userName = nameInput.value.trim() || 'Игрок';
        const userAvatar = avatarInput.value.trim() || '👤';
        const userPass = passInput.value.trim();

        localStorage.setItem('profileName', userName);
        localStorage.setItem('profileAvatar', userAvatar);

        // Валюта сохраняется ТОЛЬКО если пользователь админ
        if (currentUser === 'admin' && currInput) {
            const userCurr = currInput.value || '100';
            localStorage.setItem('userCurrency', userCurr);
        }

        if (userPass) {
            if (currentUser === 'admin') {
                alert('Пароль создателя лучше не менять (он должен оставаться 123).');
            } else {
                localStorage.setItem('profilePassword', userPass);
            }
        }

        alert('Настройки профиля сохранены!');
        window.location.href = 'index.html';
    });
}

// Обновляем иконку профиля на главной
const profileIconLabel = document.querySelector('.profile-label');
const profileIconAvatar = document.querySelector('.profile-icon .avatar');

if (profileIconLabel) {
    profileIconLabel.textContent = localStorage.getItem('profileName') || 'Профиль';
}
if (profileIconAvatar) {
    profileIconAvatar.textContent = localStorage.getItem('profileAvatar') || '👤';
}
