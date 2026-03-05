var w = c.width = window.innerWidth,
    h = c.height = window.innerHeight,
    ctx = c.getContext('2d'),

    hw = w / 2,
    hh = h / 2,

    opts = {
        strings: ['FELIZ', 'CUMPLEAÑOS', 'GETSI ✨'],
        charSize: 30,
        charSpacing: 35,
        lineHeight: 40,

        fireworkSpawnTime: 200,
        fireworkBaseReachTime: 30,
        fireworkAddedReachTime: 30,
        fireworkPrevPoints: 10,
        fireworkBaseLineWidth: 4,
        fireworkAddedLineWidth: 6,

        gravity: .1,
        letterContemplatingWaitTime: 360
    },

    Tau = Math.PI * 2,
    TauQuarter = Tau / 4,

    letters = [];

ctx.font = opts.charSize + 'px Verdana';

function Letter(char, x, y) {
    this.char = char;
    this.x = x;
    this.y = y;

    this.dx = -ctx.measureText(char).width / 2;
    this.dy = opts.charSize / 2;

    this.fireworkDy = this.y - hh;

    // 🎨 Color pastel suave
    var hue = Math.random() * 360;
    this.color = `hsl(${hue},70%,75%)`;
    this.alphaColor = `hsla(${hue},70%,75%,alp)`;

    this.reset();
}

Letter.prototype.reset = function () {
    this.phase = 'firework';
    this.tick = 0;
    this.spawned = false;
    this.spawningTime = opts.fireworkSpawnTime * Math.random() | 0;
    this.reachTime = opts.fireworkBaseReachTime + opts.fireworkAddedReachTime * Math.random() | 0;
    this.lineWidth = opts.fireworkBaseLineWidth + opts.fireworkAddedLineWidth * Math.random();
    this.prevPoints = [[0, hh, 0]];
};

Letter.prototype.step = function () {

    if (this.phase === 'firework') {

        if (!this.spawned) {
            ++this.tick;
            if (this.tick >= this.spawningTime) {
                this.tick = 0;
                this.spawned = true;
            }
        } else {

            ++this.tick;

            var linear = this.tick / this.reachTime,
                armonic = Math.sin(linear * TauQuarter),

                x = linear * this.x,
                y = hh + armonic * this.fireworkDy;

            if (this.prevPoints.length > opts.fireworkPrevPoints)
                this.prevPoints.shift();

            this.prevPoints.push([x, y, linear * this.lineWidth]);

            var lineWidthProp = 1 / (this.prevPoints.length - 1);

            for (var i = 1; i < this.prevPoints.length; ++i) {

                var p = this.prevPoints[i],
                    p2 = this.prevPoints[i - 1];

                ctx.strokeStyle = this.alphaColor.replace('alp', i / this.prevPoints.length);
                ctx.lineWidth = p[2] * lineWidthProp * i;
                ctx.beginPath();
                ctx.moveTo(p[0], p[1]);
                ctx.lineTo(p2[0], p2[1]);
                ctx.stroke();
            }

            if (this.tick >= this.reachTime) {
                this.phase = 'contemplate';
                this.tick = 0;
            }
        }

    } else if (this.phase === 'contemplate') {

        ctx.fillStyle = this.color;
        ctx.fillText(this.char, this.x + this.dx, this.y + this.dy);

        ++this.tick;

        if (this.tick > opts.letterContemplatingWaitTime) {
            this.phase = 'done';
        }
    }
};

function anim() {

    window.requestAnimationFrame(anim);

    // 🌌 Fondo elegante degradado oscuro
    var grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#1a1a2e");
    grad.addColorStop(1, "#16213e");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.translate(hw, hh);

    var done = true;

    for (var l = 0; l < letters.length; ++l) {
        letters[l].step();
        if (letters[l].phase !== 'done')
            done = false;
    }

    ctx.translate(-hw, -hh);

    if (done) {
        setTimeout(() => {
            document.getElementById("mensaje").style.display = "block";
        }, 1000);

        for (var l = 0; l < letters.length; ++l)
            letters[l].reset();
    }
}

for (var i = 0; i < opts.strings.length; ++i) {
    for (var j = 0; j < opts.strings[i].length; ++j) {

        letters.push(new Letter(
            opts.strings[i][j],
            j * opts.charSpacing + opts.charSpacing / 2 - opts.strings[i].length * opts.charSpacing / 2,
            i * opts.lineHeight + opts.lineHeight / 2 - opts.strings.length * opts.lineHeight / 2
        ));
    }
}

anim();

window.addEventListener('resize', function () {

    w = c.width = window.innerWidth;
    h = c.height = window.innerHeight;

    hw = w / 2;
    hh = h / 2;

    ctx.font = opts.charSize + 'px Verdana';
});

// 🎵 Música personalizada
function cargarMusica(e) {
    const archivo = e.target.files[0];
    if (archivo) {
        const audio = document.getElementById("musica");
        audio.src = URL.createObjectURL(archivo);
        audio.play();
    }
}