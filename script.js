// === EFECTO DE NIEVE CAYENDO ===
const snowCanvas = document.getElementById("snowCanvas");
const snowCtx = snowCanvas.getContext("2d");
let snowflakes = new Array();

function resizeSnow() {
    snowCanvas.width = window.innerWidth;
    snowCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeSnow);
resizeSnow();

for (let i = 0; i < 80; i++) {
    snowflakes.push({
        x: Math.random() * snowCanvas.width,
        y: Math.random() * snowCanvas.height,
        r: Math.random() * 3.5 + 1.5,
        speedY: Math.random() * 1.1 + 0.5,
        speedX: Math.random() * 0.5 - 0.25
    });
}

function animateSnow() {
    snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    snowCtx.fillStyle = "rgba(255, 255, 255, 0.85)";
    snowCtx.beginPath();
    snowflakes.forEach(f => {
        snowCtx.moveTo(f.x, f.y);
        snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        f.y += f.speedY;
        f.x += f.speedX;
        if (f.y > snowCanvas.height) {
            f.y = -5;
            f.x = Math.random() * snowCanvas.width;
        }
    });
    snowCtx.fill();
    requestAnimationFrame(animateSnow);
}
animateSnow();

// === CONFIGURACIÓN DEL JUEGO ===
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Banco de preguntas 100% de Roblox Studio (Herramientas, Paneles y Propiedades)
const studioQuestions = new Array(
    {
        topic: "Herramientas de Transformación",
        q: "¿Qué herramienta usamos en Roblox Studio para hacer un bloque más grande o más pequeño?",
        options: new Array("Scale (Escalar)", "Move (Mover)", "Rotate (Rotar)"),
        answer: 0
    },
    {
        topic: "Propiedades Básicas",
        q: "¿Qué botón debemos activar en la barra superior para que los bloques flotantes no se caigan al darle Play?",
        options: new Array("Anchor (Anclar)", "Group (Agrupar)", "Lock (Bloquear)"),
        answer: 0
    },
    {
        topic: "Paneles de Roblox Studio",
        q: "¿En qué ventana vemos la lista ordenada de todos los objetos que hay en nuestro juego (Workspace, Lighting, Players)?",
        options: new Array("Explorer (Explorador)", "Toolbox (Caja de herramientas)", "Output (Salida)"),
        answer: 0
    },
    {
        topic: "Paneles de Roblox Studio",
        q: "¿Qué panel nos permite cambiar el color, el material y el tamaño exacto de una Part seleccionada?",
        options: new Array("Properties (Propiedades)", "View (Vista)", "Terrain Editor"),
        answer: 0
    },
    {
        topic: "Construcción y Modelos",
        q: "¿Qué ventana usamos para buscar árboles, casas o autos creados por otros usuarios?",
        options: new Array("Toolbox (Caja de herramientas)", "Asset Manager", "Game Settings"),
        answer: 0
    },
    {
        topic: "Propiedades de Part",
        q: "¿Qué propiedad desactivamos en una Part si queremos que el jugador pueda caminar a través de ella como una puerta secreta?",
        options: new Array("CanCollide", "CastShadow", "Anchored"),
        answer: 0
    },
    {
        topic: "Propiedades Visuales",
        q: "Si cambiamos la propiedad Transparency de un bloque a 1, ¿cómo se verá en el juego?",
        options: new Array("Totalmente invisible", "De color blanco", "Brillando en la oscuridad"),
        answer: 0
    },
    {
        topic: "Organización",
        q: "¿Cómo se llama la acción de juntar varias Parts en un solo objeto llamado Model (Ctrl + G)?",
        options: new Array("Group (Agrupar)", "Union (Unión)", "Negate (Negar)"),
        answer: 0
    },
    {
        topic: "Iluminación y Ambiente",
        q: "¿En qué carpeta del Explorer cambiamos la hora del día (ClockTime) para hacer que sea de noche en nuestro mapa?",
        options: new Array("Lighting", "StarterPack", "ReplicatedStorage"),
        answer: 0
    },
    {
        topic: "Aparición del Jugador",
        q: "¿Cómo se llama la pieza especial con una estrella o símbolo donde aparece el personaje al iniciar el juego?",
        options: new Array("SpawnLocation", "Baseplate", "CheckpointPart"),
        answer: 0
    }
);

const GROUND_HEIGHT = 50;
const PIPE_WIDTH = 62;
const PIPE_GAP = 148;
const PIPE_SPEED = 2.7;

let score = 0;
let bestScore = 0;
let lives = 3;
let frameCount = 0;
let isPaused = false;
let isGameOver = false;
let shieldTimer = 0;
let gameStarted = false;
let animationId = null;

let bird = {
    x: 90,
    y: 230,
    width: 34,
    height: 34,
    vy: 0,
    gravity: 0.42,
    lift: -7.5
};

let pipes = new Array();
let clouds = new Array(
    { x: 60, y: 70, w: 75 },
    { x: 250, y: 120, w: 90 },
    { x: 390, y: 50, w: 65 }
);

const scoreDisplay = document.getElementById("scoreDisplay");
const livesDisplay = document.getElementById("livesDisplay");
const bestDisplay = document.getElementById("bestDisplay");
const gameWrapper = document.getElementById("gameWrapper");

const quizModal = document.getElementById("quizModal");
const modalTopic = document.getElementById("modalTopic");
const questionText = document.getElementById("questionText");
const optionsContainer = document.getElementById("optionsContainer");
const feedbackText = document.getElementById("feedbackText");

const endModal = document.getElementById("endModal");
const endMessage = document.getElementById("endMessage");
function initGame() {
    cancelAnimationFrame(animationId);
    score = 0;
    lives = 3;
    frameCount = 0;
    isPaused = false;
    isGameOver = false;
    shieldTimer = 0;
    gameStarted = false;

    bird.y = 230;
    bird.vy = 0;
    pipes = new Array();

    quizModal.style.display = "none";
    endModal.style.display = "none";
    updateHUD();

    gameLoop();
}

function updateHUD() {
    scoreDisplay.textContent = score;
    livesDisplay.textContent = lives;
    bestDisplay.textContent = bestScore;
}

function flap() {
    if (isPaused || isGameOver) return;
    if (!gameStarted) gameStarted = true;
    bird.vy = bird.lift;
}

document.addEventListener("keydown", (e) => {
    if (e.code === "Space" || e.code === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        flap();
    }
});

gameWrapper.addEventListener("click", flap);

function spawnPipe() {
    const minTop = 65;
    const maxTop = canvas.height - GROUND_HEIGHT - PIPE_GAP - 65;
    const topHeight = Math.floor(Math.random() * (maxTop - minTop + 1)) + minTop;

    pipes.push({
        x: canvas.width + 10,
        topHeight: topHeight,
        passed: false
    });
}

function update() {
    clouds.forEach(c => {
        c.x -= 0.6;
        if (c.x + c.w < 0) c.x = canvas.width + 20;
    });

    if (!gameStarted) {
        frameCount++;
        bird.y = 230 + Math.sin(frameCount * 0.08) * 8;
        return;
    }

    frameCount++;
    if (shieldTimer > 0) shieldTimer--;

    bird.vy += bird.gravity;
    bird.y += bird.vy;

    if (bird.y < 0) {
        bird.y = 0;
        bird.vy = 0;
    }

    if (frameCount % 118 === 0) {
        spawnPipe();
    }

    // Choque con el suelo nevado
    if (bird.y + bird.height >= canvas.height - GROUND_HEIGHT) {
        if (shieldTimer > 0) {
            bird.y = canvas.height - GROUND_HEIGHT - bird.height;
            bird.vy = -6;
        } else {
            bird.y = canvas.height - GROUND_HEIGHT - bird.height;
            isPaused = true;
            triggerStudioQuestion();
            return;
        }
    }

    // Actualizar bastones navideños
    for (let i = pipes.length - 1; i >= 0; i--) {
        const p = pipes[i];
        p.x -= PIPE_SPEED;

        if (!p.passed && p.x + PIPE_WIDTH < bird.x) {
            p.passed = true;
            score++;
            if (score > bestScore) bestScore = score;
            updateHUD();
        }

        const withinX = (bird.x + bird.width - 3 > p.x) && (bird.x + 3 < p.x + PIPE_WIDTH);
        const hitTop = (bird.y + 3 < p.topHeight);
        const hitBottom = (bird.y + bird.height - 3 > p.topHeight + PIPE_GAP);

        if (withinX && (hitTop || hitBottom) && shieldTimer === 0) {
            isPaused = true;
            triggerStudioQuestion();
            return;
        }

        if (p.x + PIPE_WIDTH < 0) {
            pipes.splice(i, 1);
        }
    }
}
function triggerStudioQuestion() {
    const q = studioQuestions[Math.floor(Math.random() * studioQuestions.length)];
    modalTopic.textContent = `Tema: ${q.topic}`;
    questionText.textContent = q.q;
    feedbackText.textContent = "";

    optionsContainer.innerHTML = "";
    q.options.forEach((opt, idx) => {
        const btn = document.createElement("button");
        btn.className = "option-btn";
        btn.textContent = opt;
        btn.onclick = () => {
            const allBtns = optionsContainer.querySelectorAll("button");
            allBtns.forEach(b => b.disabled = true);

            if (idx === q.answer) {
                feedbackText.style.color = "#76e39e";
                feedbackText.textContent = "✅ ¡Correcto! Escudo navideño activado.";
                setTimeout(() => {
                    quizModal.style.display = "none";
                    bird.y = 220;
                    bird.vy = -4;
                    shieldTimer = 180;
                    isPaused = false;
                    gameLoop();
                }, 1000);
            } else {
                lives--;
                updateHUD();
                feedbackText.style.color = "#ffccd5";
                feedbackText.textContent = "❌ Respuesta incorrecta. Pierdes 1 vida.";
                setTimeout(() => {
                    quizModal.style.display = "none";
                    if (lives <= 0) {
                        endGame();
                    } else {
                        bird.y = 220;
                        bird.vy = -4;
                        shieldTimer = 150;
                        isPaused = false;
                        gameLoop();
                    }
                }, 1200);
            }
        };
        optionsContainer.appendChild(btn);
    });

    quizModal.style.display = "flex";
}

function endGame() {
    isGameOver = true;
    isPaused = true;
    endMessage.textContent = `Cruzaste ${score} bastones navideños. ¡Récord: ${bestScore}!`;
    endModal.style.display = "flex";
}

function drawCandyPipe(x, y, w, h, isTop) {
    // Base blanca del bastón de caramelo
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x, y, w, h);

    // Franjas rojas festivas
    ctx.fillStyle = "#d62828";
    for (let stripeY = y; stripeY < y + h - 10; stripeY += 24) {
        ctx.fillRect(x, stripeY, w, 12);
    }

    ctx.strokeStyle = "#9b2226";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);

    // Remate verde pino con borde dorado en la boca de la torre
    const capY = isTop ? (y + h - 18) : y;
    ctx.fillStyle = "#1b4332";
    ctx.fillRect(x - 4, capY, w + 8, 18);
    ctx.strokeStyle = "#fcbf49";
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 4, capY, w + 8, 18);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Nubes cuadradas estilo Roblox
    ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
    clouds.forEach(c => {
        ctx.fillRect(c.x, c.y, c.w, 22);
        ctx.fillRect(c.x + 12, c.y - 10, c.w - 24, 12);
    });

    // Torres de bastón de caramelo
    pipes.forEach(p => {
        const bottomY = p.topHeight + PIPE_GAP;
        const bottomHeight = canvas.height - GROUND_HEIGHT - bottomY;

        drawCandyPipe(p.x, 0, PIPE_WIDTH, p.topHeight, true);
        drawCandyPipe(p.x, bottomY, PIPE_WIDTH, bottomHeight, false);
    });

    // Suelo nevado Baseplate
    ctx.fillStyle = "#1b4332";
    ctx.fillRect(0, canvas.height - GROUND_HEIGHT, canvas.width, GROUND_HEIGHT);
    // Capa de nieve encima del suelo
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, canvas.height - GROUND_HEIGHT, canvas.width, 10);

    // Personaje Blox Bird con gorrito de Santa
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(bird.x, bird.y, bird.width, bird.height);
    ctx.strokeStyle = "#14171f";
    ctx.lineWidth = 2;
    ctx.strokeRect(bird.x, bird.y, bird.width, bird.height);

    // Gorrito de Santa
    ctx.fillStyle = "#d62828";
    ctx.beginPath();
    ctx.moveTo(bird.x - 2, bird.y);
    ctx.lineTo(bird.x + bird.width + 2, bird.y);
    ctx.lineTo(bird.x + bird.width / 2, bird.y - 16);
    ctx.closePath();
    ctx.fill();

    // Borde blanco y pompón del gorro
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(bird.x - 2, bird.y - 4, bird.width + 4, 5);
    ctx.beginPath();
    ctx.arc(bird.x + bird.width / 2, bird.y - 17, 4, 0, Math.PI * 2);
    ctx.fill();

    // Ojo y pico
    ctx.fillStyle = "#14171f";
    ctx.fillRect(bird.x + 22, bird.y + 9, 4, 4);
    ctx.fillStyle = "#e63946";
    ctx.fillRect(bird.x + 30, bird.y + 16, 8, 7);

    // Alita animada
    ctx.fillStyle = "#ffffff";
    const wingY = (bird.vy < 0) ? bird.y + 19 : bird.y + 13;
    ctx.fillRect(bird.x + 6, wingY, 12, 8);

    // Escudo dorado si está activo
    if (shieldTimer > 0) {
        ctx.strokeStyle = "#fcbf49";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(bird.x + bird.width / 2, bird.y + bird.height / 2, 28, 0, Math.PI * 2);
        ctx.stroke();
    }

    // Mensaje inicial
    if (!gameStarted) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
        ctx.fillRect(55, 130, 310, 46);
        ctx.strokeStyle = "#fcbf49";
        ctx.strokeRect(55, 130, 310, 46);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 15px Segoe UI";
        ctx.textAlign = "center";
        ctx.fillText("Presiona ESPACIO o CLIC para volar 🎅", canvas.width / 2, 158);
    }
}

function gameLoop() {
    if (isPaused || isGameOver) return;
    update();
    draw();
    animationId = requestAnimationFrame(gameLoop);
}

initGame();
