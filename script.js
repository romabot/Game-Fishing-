const cvs = document.getElementById("canvas");
const ctx = cvs.getContext("2d");

// Элементы интерфейса
const startScreen = document.getElementById('start-screen');
const endScreen = document.getElementById('end-screen');
const btnStart = document.getElementById('btn-start');
const btnRestart = document.getElementById('btn-restart');
const scoreVal = document.getElementById('score-val');
const timeVal = document.getElementById('time-val');
const finalScore = document.getElementById('final-score');
const flash = document.getElementById('flash');

// Загрузка изображений
const bg = new Image(); bg.src = "background.jpg";
const fish1 = new Image(); fish1.src = "fish.png";
const fish2 = new Image(); fish2.src = "fish2.png";
const fish3 = new Image(); fish3.src = "nemo.png";
const fish4 = new Image(); fish4.src = "shark.png";
const fish5 = new Image(); fish5.src = "goldfish.png";
const fish6 = new Image(); fish6.src = "squid.png";
const hook = new Image(); hook.src = "hook.png";

// Шаблоны рыб
// facesRight: true — если на картинке рыба смотрит вправо, false — если влево
const FishTypes = [
    { img: fish1, direction: 1, bonus: 20, speed: 2, width: 90, height: 60, facesRight: true },
    { img: fish2, direction: 1, bonus: 10, speed: 1.5, width: 90, height: 60, facesRight: false }, // Исправлено: плывет направо, голова слева
    { img: fish3, direction: -1, bonus: -30, speed: 3, width: 90, height: 60, facesRight: true },
    { img: fish4, direction: 1, bonus: -50, speed: 3, width: 280, height: 190, facesRight: true },
    { img: fish5, direction: -1, bonus: 50, speed: 4, width: 90, height: 60, facesRight: true },
    { img: fish6, direction: 1, bonus: 40, speed: 3, width: 450, height: 150, facesRight: true }
];


// Переменные игры
let Total = 0;
let time = 120.0; // Время игры: 120 секунд (2 минуты)
let hh = 300;     // Позиция крючка по Y
let isPlaying = false;
let lastTime = 0;
let spawnTimer = 0;

let MAX_FISH = 6; // Увеличили количество рыб на экране
let f = new Array(MAX_FISH); 
let floatingTexts = []; 

// Управление
document.addEventListener('keydown', (e) => {
    if (!isPlaying) return;
    if (e.code === 'KeyZ' && hh < 675) hh += 10;
    if (e.code === 'KeyW' && hh >= 280) hh -= 10;
});

// Форматирование времени (120.0 -> 02:00)
function formatTime(seconds) {
    let m = Math.floor(seconds / 60);
    let s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

// Старт игры
function startGame() {
    Total = 0;
    time = 120.0;
    hh = 300;
    isPlaying = true;
    f = new Array(MAX_FISH);
    floatingTexts = [];
    
    scoreVal.innerText = "0";
    timeVal.innerText = formatTime(time);
    
    startScreen.classList.add('hidden');
    endScreen.classList.add('hidden');
    
    lastTime = performance.now();
    requestAnimationFrame(gameLoop);
}

// Конец игры
function endGame() {
    isPlaying = false;
    finalScore.innerText = Total;
    endScreen.classList.remove('hidden');
}

// Спавн рыб
function spawnFish() {
    for (let i = 0; i < MAX_FISH; i++) {
        if (!f[i]) {
            let k = Math.floor(Math.random() * FishTypes.length);
            
            // Клонируем объект
            let newFish = Object.assign({}, FishTypes[k]); 
            
            newFish.PosX = newFish.direction === -1 ? 1600 : 0;
            // Распределяем рыб по высоте (6 слотов)
            newFish.PosY = 230 + (i % MAX_FISH) * 80;
            
            if (k === 3 || k === 5) newFish.PosY -= 30;
            
            f[i] = newFish;
        }
    }
}

// Всплывающий текст
function addFloatingText(x, y, text, color) {
    floatingTexts.push({ x: x + 15, y: y, text: text, color: color, alpha: 1, yOffset: 0 });
}

// Главный цикл игры
function gameLoop(now) {
    if (!isPlaying) return;

    let dt = (now - lastTime) / 1000;
    lastTime = now;

    // Таймер
    if (time > 0) {
        time -= dt;
        if (time < 0) time = 0;
        timeVal.innerText = formatTime(time);
    } else {
        endGame();
        return;
    }

    // Отрисовка фона
    ctx.clearRect(0, 0, cvs.width, cvs.height);
    ctx.drawImage(bg, 0, 0, cvs.width, cvs.height);

    // Таймер спавна
    spawnTimer += dt;
    if (spawnTimer > 0.5) {
        spawnFish();
        spawnTimer = 0;
    }

    // Логика и отрисовка рыб
    for (let i = 0; i < MAX_FISH; i++) {
        if (!f[i]) continue;

        let fish = f[i];
        fish.PosX += fish.speed * fish.direction * (dt * 60);

        // Отрисовка с учетом направления картинки
        ctx.save();
        // Если рыба плывет влево, а картинка смотрит вправо (и наоборот) - отражаем
        let shouldFlip = (fish.direction === -1 && fish.facesRight) || (fish.direction === 1 && !fish.facesRight);
        
        if (shouldFlip) {
            ctx.translate(fish.PosX + fish.width, fish.PosY);
            ctx.scale(-1, 1);
            ctx.drawImage(fish.img, 0, 0, fish.width, fish.height);
        } else {
            ctx.drawImage(fish.img, fish.PosX, fish.PosY, fish.width, fish.height);
        }
        ctx.restore();

        // Коллизия
        let hookX = 650;
        let hookW = 30;
        let hookH = 30;

        if (hookX < fish.PosX + fish.width && 
            hookX + hookW > fish.PosX && 
            hh < fish.PosY + fish.height && 
            hh + hookH > fish.PosY) {
            
            Total += fish.bonus;
            scoreVal.innerText = Total;
            
            let color = fish.bonus > 0 ? "#4ade80" : "#ef4444";
            addFloatingText(hookX, hh, (fish.bonus > 0 ? "+" : "") + fish.bonus, color);

            if (fish.bonus < 0) {
                flash.style.opacity = "1";
                setTimeout(() => flash.style.opacity = "0", 150);
            }

            f[i] = null;
            continue;
        }

        // Удаление
        if (fish.PosX < -500 || fish.PosX > 2100) {
            f[i] = null;
        }
    }

    // Отрисовка лески
    ctx.beginPath();
    ctx.moveTo(665, 0);
    ctx.lineTo(665, hh + 15);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Отрисовка крючка
    ctx.drawImage(hook, 650, hh, 30, 30);

    // Отрисовка всплывающего текста
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
        let ft = floatingTexts[i];
        ft.alpha -= dt * 1.5;
        ft.yOffset -= dt * 80;
        
        if (ft.alpha <= 0) {
            floatingTexts.splice(i, 1);
            continue;
        }

        ctx.save();
        ctx.globalAlpha = ft.alpha;
        ctx.fillStyle = ft.color;
        ctx.font = "bold 36px Nunito";
        ctx.strokeStyle = "#000";
        ctx.lineWidth = 5;
        ctx.strokeText(ft.text, ft.x, ft.y + ft.yOffset);
        ctx.fillText(ft.text, ft.x, ft.y + ft.yOffset);
        ctx.restore();
    }

    requestAnimationFrame(gameLoop);
}

// Обработчики кнопок
btnStart.addEventListener('click', startGame);
btnRestart.addEventListener('click', startGame);

// Первичная отрисовка
bg.onload = () => {
    ctx.drawImage(bg, 0, 0, cvs.width, cvs.height);
};

