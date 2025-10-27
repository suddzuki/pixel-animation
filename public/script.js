const Character = {
    canvasEl: null,
    ctx: null,
    animations: {},
    currentAnimation: null,
    currentFrame: 0,
    frameRate: 120, // Показывать новый кадр каждые 120 мс
    lastFrameTime: 0,
    ART_SIZE: 512 ,
    state: 'idle',

    setupCanvas() {
        this.canvasEl = document.querySelector('.character');
        if (this.canvasEl) {
            this.ctx = this.canvasEl.getContext('2d');
            this.canvasEl.width = this.ART_SIZE;
            this.canvasEl.height = this.ART_SIZE;
            console.log('Canvas настроен.');
        } else {
            console.error('Canvas не найден!');
        }
    },

    setupInput(){
        window.addEventListener('keydown', e => {
            if (e.key === 'd' || e.key === 'D') {
                this.state = 'run-east';
            } else if (e.key === 'a' || e.key === 'A'){
                this.state = 'run-west';
            }
        });
        window.addEventListener('keyup', e => {
            if ((e.key === 'd' || e.key === 'D') && this.state === 'run-east') {
                this.state = 'idle';
            } else if ((e.key === 'a' || e.key === 'A') && this.state === 'run-west'){
                this.state = 'idle';
            }
        });

    },

    checkInput(){
        let nextAnimation;
        switch (this.state) {
            case 'run-east':
                nextAnimation = this.animations['running-4-frames-east'];
                break;
            case 'run-west':
                nextAnimation = this.animations['running-4-frames-west'];
                break;
            case 'idle':
            default:
                nextAnimation = this.animations[`fight-stance-idle-8-frames-south`];
                break;
        }
        if (this.currentAnimation !== nextAnimation){
            this.currentAnimation = nextAnimation;
            this.currentFrame = 0;
      }
    },



    loadFrames: function(animationName, direction, frameCount) {
        const animationKey = `${animationName}-${direction}`;
        const framePromises = [];

        for (let i = 0; i < frameCount; i++) {
            const frameNumber = String(i).padStart(3, '0');
            const imageUrl = `/pixel/animations/${animationName}/${direction}/frame_${frameNumber}.png`;

            const promise = new Promise((resolve, reject) => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.onerror = () => reject(new Error(`Ошибка загрузки: ${imageUrl}`));
                img.src = imageUrl;
            });
            framePromises.push(promise);
        }

        return Promise.all(framePromises).then(loadedFrames => {
            this.animations[animationKey] = loadedFrames;
            console.log(`Анимация '${animationKey}' загружена.`);
        });
    },

    // Главный цикл, который будет рисовать кадры
    animate(timestamp) {
        this.checkInput();
        requestAnimationFrame(this.animate.bind(this));

        const deltaTime = timestamp - this.lastFrameTime;
        if (deltaTime < this.frameRate) {
            return;
        }
        this.lastFrameTime = timestamp;

        if (!this.currentAnimation) return;

        // 1. Очищаем холст
        this.ctx.clearRect(0, 0, this.canvasEl.width, this.canvasEl.height);

        // 2. Рисуем новый кадр
        
        this.ctx.imageSmoothingEnabled = false;
        const frameImage = this.currentAnimation[this.currentFrame];
        this.ctx.drawImage(frameImage, 0, 0, this.canvasEl.width, this.canvasEl.height);

        this.currentFrame = (this.currentFrame + 1) % this.currentAnimation.length;
    },

    // Метод, который делает первый вызов animate
    start() {
        Character.setupInput();
        console.log('Запускаю цикл анимации...');
        this.animate(0);
    }
};

// --- Порядок запуска ---

Character.setupCanvas();

Promise.all([
    Character.loadFrames('fight-stance-idle-8-frames', 'south', 8),
    Character.loadFrames('running-4-frames', 'east', 4),
    Character.loadFrames('running-4-frames', 'west', 4)
])
    .then(() => {
        console.log('Все стартовые анимации загружены.');
        Character.start();
    })
    .catch(error => {
        console.error("Ошибка в цепочке загрузки:", error);
    });