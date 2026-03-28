// 全局变量
let bgMusic;
let musicStarted = false;
let gameState = -1; // -1:欢迎页 0:文化 1:玩法 2:主界面 3:教学 4-6:关卡 7:结束
let levelStep = 1;
let tutorialSubStep = 1;
let stars = 0;
let tutorialCompleted = false;
let maxUnlockedStage = 3; // 初始只解锁教学关

// 标记是否已完整看过开场介绍
let hasSeenIntro = false;

let curProblem = { title: "", target1: 0, finalTarget: 0, mnemonic: "" };
let toastMsg = "";
let toastTimer = 0;
let successTimer = 0;
let waitTimer = 0;
let particles = [];

// 配色定义
const COLORS = {
    bgDeep: [30, 60, 110],
    bgLight: [80, 140, 220],
    frame: [120, 85, 50],
    frameDark: [70, 45, 20],
    rod: [110, 80, 50],
    beam: [90, 60, 35],
    beadUp: [160, 75, 35],
    beadDown: [210, 170, 110],
    textBlue: [235, 250, 255],
    starGold: [255, 225, 50],
    medalPink: [255, 130, 170],
    locked: [100, 100, 100, 200]
};

let abacus, navButtons = [];

// 预加载音频
function preload() {
    bgMusic = loadSound('audio/bgm.mp3');
}

function setup() {
    createCanvas(windowWidth, windowHeight);
    initUI();
}

// 窗口大小改变时重绘
function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    initUI();
}

// 初始化界面
function initUI() {
    abacus = new Abacus(width / 2, height / 2 + 50, 820, 360);
    refreshNavButtons();
}

// 刷新导航按钮
function refreshNavButtons() {
    navButtons = [];
    let rX = width - 140;
    let rodTextY = abacus.y + abacus.h / 2 + 45;

    // 右侧关卡按钮
    navButtons.push(new NavButton("教学关卡", rX, height / 2 - 110, 3, maxUnlockedStage >= 3));
    navButtons.push(new NavButton("第一关", rX, height / 2 - 40, 4, maxUnlockedStage >= 4));
    navButtons.push(new NavButton("第二关", rX, height / 2 + 30, 5, maxUnlockedStage >= 5));
    navButtons.push(new NavButton("第三关", rX, height / 2 + 100, 6, maxUnlockedStage >= 6));

    // 左侧介绍按钮
    navButtons.push(new NavButton("文化背景", 140, rodTextY - 70, 0, true));
    navButtons.push(new NavButton("玩法介绍", 140, rodTextY, 1, true));
}

// 主渲染循环
function draw() {
    drawBackground();

    if (gameState === -1) drawSplashScreen();
    else if (gameState === 0) drawInfoPanel("文化背景", "\n\n\n\n珠算，是以算盘为工具进行数学计算的方法，伴随中国人经历了1800多年的漫长岁月。\n『珠算』一词最早见于东汉徐岳所撰《数术记遗》：『珠算，控带四时，经纬三才。』\n明代数学家程大位编撰《直指算法统宗》，该书在我国数学史上占有重要地位。\n确定了算盘结构和计算原理，系统总结了加、减、乘、除的珠算方法，并绘有算盘图式。\n2013年12月4日，珠算被联合国教科文组织正式列入『人类非物质文化遗产代表作名录』\n一种实用工具；这种计算技术经世代传承，融入日常生活的多个方面，具有多重社会文化功能，向世界提供了另一种知识体系。』");
    else if (gameState === 1) drawInfoPanel("玩法介绍", "\n\n\n\n你是一位初入书院的小学徒，书院中藏着一部失传的《算经》，\n只有集齐三颗『算圣星章』才能重新开启。\n东汉天文学家刘洪（算圣）将化作灵珠指引你，并在算盘左侧向你提醒进退口诀哦。\n当你集齐三颗星章，古老的算盘之魂将被唤醒，你将成为真正的珠算传承者！");
    else if (gameState >= 2 && gameState <= 6) renderMainStage();
    else if (gameState === 7) renderCelebration();

    handleToasts();
    if (waitTimer > 0) waitTimer--;
}

// 绘制渐变背景
function drawBackground() {
    noFill();
    for (let y = 0; y < height; y++) {
        let inter = map(y, 0, height, 0, 1);
        let c = lerpColor(color(COLORS.bgDeep), color(COLORS.bgLight), inter);
        stroke(c);
        line(0, y, width, y);
    }
}

// 绘制欢迎页
function drawSplashScreen() {
    push();
    noStroke();
    textAlign(CENTER, CENTER);
    fill(255);
    textSize(45);
    textStyle(BOLD);
    text("算法之韵：算盘原理的交互式可视化", width / 2, height / 2 - 20);
    fill(255, 180);
    textSize(24);
    textStyle(NORMAL);
    text("— 点击进入体验 —", width / 2, height / 2 + 60);
    pop();
}

// 绘制主界面
function renderMainStage() {
    // 顶部标题
    push();
    noStroke();
    textAlign(CENTER);
    fill(255);
    textSize(40);
    textStyle(BOLD);
    text("算法之韵：算盘原理交互式可视化", width / 2, 60);
    pop();

    // 主界面提示
    if (gameState === 2) {
        push();
        noStroke();
        textAlign(CENTER);
        fill(255, 230);
        textSize(20);
        let txt = "✨ 请点击右侧【教学关卡】开始学习，主界面算盘可自由试拨 ✨";
        if (tutorialCompleted) txt = "✨ 关卡已解锁！你可以继续挑战或反复练习已通关内容 ✨";
        text(txt, width / 2, 110);
        pop();
    }

    // 左侧口诀提示
    if (gameState >= 3 && curProblem.mnemonic !== "") {
        push();
        noStroke();
        textAlign(LEFT, TOP);
        fill(255, 255, 0);
        textSize(24);
        textLeading(35);
        let abacusLeftEdge = abacus.x - abacus.w / 2;
        let availableWidth = abacusLeftEdge - 50;
        if (availableWidth < 200) availableWidth = 200;
        text(curProblem.mnemonic, 30, height / 2 - 150, availableWidth, 400);
        pop();
    }

    drawTaskIndicator();
    abacus.display();
    for (let b of navButtons) b.display();
    drawProgressBar();

    // 底部提示
    if (gameState >= 3) {
        push();
        noStroke();
        textAlign(CENTER);
        fill(255, 200);
        textSize(18);
        text("珠算的加减法都从高位到低位（从左到右）运算哦~", width / 2, height - 105);
        pop();
    }

    // 关卡逻辑
    if (successTimer > 0) {
        successTimer--;
        if (successTimer === 1) triggerNext();
    } else if (gameState >= 3 && waitTimer === 0) {
        checkLevelLogic();
    }
}

// 绘制任务标题栏
function drawTaskIndicator() {
    if (gameState < 3) return;
    let t = (gameState === 3) ? "教学关卡" : "挑战关卡";
    let h = "";
    if (gameState === 3) {
        if (levelStep === 1) {
            if (tutorialSubStep === 1) h = "任务1：在个位拨出数字“3”";
            else if (tutorialSubStep === 2) h = "任务2：在个位拨出数字“5”";
            else if (tutorialSubStep === 3) h = "任务3：在十位拨出数字“20”";
        } else if (levelStep === 2) h = "任务：在算盘上拨出 123，然后加上 456";
        else if (levelStep === 3) h = "任务：拨出 121，然后加 213";
    } else h = "任务：" + curProblem.title;

    push();
    rectMode(CENTER);
    fill(0, 100);
    noStroke();
    rect(width / 2, 160, 750, 90, 20);
    noStroke();
    textAlign(CENTER);
    fill(255);
    textSize(28);
    text(t, width / 2, 150);
    fill(COLORS.textBlue);
    textSize(22);
    text(h, width / 2, 185);
    pop();
}

// 设置关卡内容
function setLevel(lv) {
    abacus.reset();
    curProblem.mnemonic = "";
    if (lv === 3) {
        levelStep = 1;
        tutorialSubStep = 1;
    } else if (lv === 4) {
        curProblem.title = "五位数不进位加法：53216 + 41203";
        curProblem.target1 = 53216;
        curProblem.finalTarget = 94419;
    } else if (lv === 5) {
        curProblem.title = "两位数进位加法：24 + 18";
        curProblem.target1 = 24;
        curProblem.finalTarget = 42;
        curProblem.mnemonic = "4+8口诀：八去二进一，\n4+8超过10，需要进位。\n去二：从个位档拨去两颗下珠\n（因为 8 的补数是 2，去掉 2 \n后个位剩下两颗下珠，即 4-2=2）。\n进一：向十位档拨上一颗下珠，\n表示进位 1。";
    } else if (lv === 6) {
        curProblem.title = "两位数减法：81 - 23";
        curProblem.target1 = 81;
        curProblem.finalTarget = 58;
        curProblem.mnemonic = "个位需用口诀：三退一还七\n退一：从十位档拨去一颗下珠\n（即退掉 1 个十）。\n还七：在个位档拨上七颗珠子";
    }
}

// 检查关卡逻辑
function checkLevelLogic() {
    let v = abacus.getVal();
    if (gameState === 3) {
        if (levelStep === 1) {
            if (tutorialSubStep === 1 && v === 3) {
                showToast("下珠每颗代表1");
                tutorialSubStep = 2;
                waitTimer = 90;
                setTimeout(() => abacus.reset(), 1200);
            } else if (tutorialSubStep === 2 && v === 5) {
                showToast("上珠一颗代表5");
                tutorialSubStep = 3;
                waitTimer = 90;
                setTimeout(() => abacus.reset(), 1200);
            } else if (tutorialSubStep === 3 && v === 20) {
                showToast("不同数位代表不同单位");
                levelStep = 2;
                waitTimer = 90;
                setTimeout(() => abacus.reset(), 1200);
            }
        } else if (levelStep === 2 && v === 579) {
            showToast("不进位加法正确！进入下一节");
            levelStep = 3;
            waitTimer = 90;
            curProblem.mnemonic = "";
            setTimeout(() => abacus.reset(), 1200);
        } else if (levelStep === 3 && v === 334) {
            successTimer = 100;
            showToast("教学完成！");
        }
    } else {
        if (v === curProblem.finalTarget) {
            successTimer = 100;
            showToast("正确！已通过本关");
        }
    }
}

// 鼠标点击事件
function mousePressed() {
    // 首次点击播放音乐
    if (!musicStarted) {
        bgMusic.loop();
        bgMusic.setVolume(0.5);
        musicStarted = true;
    }

    // 顺次跳转逻辑
    if (gameState === -1) {
        gameState = 0;
        return;
    }

    if (gameState === 0) {
        if (!hasSeenIntro) {
            gameState = 1;
        } else {
            gameState = 2;
        }
        return;
    }

    if (gameState === 1) {
        gameState = 2;
        hasSeenIntro = true;
        return;
    }

    if (gameState === 7) {
        gameState = 2;
        stars = 0;
        abacus.reset();
        return;
    }

    // 按钮点击
    for (let b of navButtons) {
        if (b.isH()) {
            if (b.unlocked) {
                gameState = b.trg;
                setLevel(gameState);
            } else {
                showToast("关卡暂未解锁，请先完成前置内容！");
            }
            return;
        }
    }

    // 算盘点击
    if (gameState >= 2 && waitTimer === 0) {
        abacus.rods.forEach(r => r.click(mouseX, mouseY));
    }
}

// 触发下一关
function triggerNext() {
    if (gameState === 3) {
        tutorialCompleted = true;
        maxUnlockedStage = max(maxUnlockedStage, 4);
    } else if (gameState >= 4 && gameState <= 6) {
        stars = max(stars, gameState - 3);
        maxUnlockedStage = max(maxUnlockedStage, gameState + 1);
    }

    refreshNavButtons();
    if (stars >= 3) gameState = 7;
    else gameState = 2;
    abacus.reset();
}

// 算盘类
class Abacus {
    constructor(x, y, w, h) {
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
        this.rods = [];
        let sp = w / 6;
        for (let i = 0; i < 5; i++) this.rods.push(new Rod(x - w / 2 + (i + 1) * sp, y, h));
    }

    display() {
        push();
        rectMode(CENTER);
        fill(COLORS.frame);
        rect(this.x, this.y, this.w, this.h, 25);
        fill(COLORS.frameDark);
        rect(this.x, this.y, this.w - 24, this.h - 24, 15);
        let bY = this.y - this.h / 2 + this.h * 0.35;
        fill(COLORS.beam);
        rect(this.x, bY, this.w - 36, 18, 5);
        for (let r of this.rods) r.display(bY);
        pop();
        this.drawLabels();
    }

    drawLabels() {
        let txts = ["万位", "千位", "百位", "十位", "个位"];
        push();
        noStroke();
        for (let i = 0; i < 5; i++) {
            fill(255);
            textSize(20);
            textAlign(CENTER);
            text(txts[i], this.rods[i].x, this.y + this.h / 2 + 45);
        }
        pop();
    }

    getVal() {
        let v = 0, m = [10000, 1000, 100, 10, 1];
        for (let i = 0; i < 5; i++) v += this.rods[i].getVal() * m[i];
        return v;
    }

    reset() {
        this.rods.forEach(r => r.reset());
    }
}

// 档杆类
class Rod {
    constructor(x, cy, h) {
        this.x = x;
        this.cy = cy;
        this.h = h;
        let bY = cy - h / 2 + h * 0.35;
        this.up = { active: false, defY: cy - h / 2 + 45, actY: bY - 28, curY: cy - h / 2 + 45 };
        this.low = [];
        for (let i = 0; i < 4; i++) this.low.push({ active: false, defY: cy + h / 2 - 45 - (3 - i) * 38, actY: bY + 28 + i * 38, curY: cy + h / 2 - 45 - (3 - i) * 38 });
    }

    getVal() {
        let v = this.up.active ? 5 : 0;
        for (let b of this.low) if (b.active) v += 1;
        return v;
    }

    display(bY) {
        stroke(COLORS.rod);
        strokeWeight(6);
        line(this.x, this.cy - this.h / 2 + 20, this.x, this.cy + this.h / 2 - 20);
        this.up.curY = lerp(this.up.curY, this.up.active ? this.up.actY : this.up.defY, 0.25);
        this.drawBead(this.x, this.up.curY, true);
        for (let b of this.low) {
            b.curY = lerp(b.curY, b.active ? b.actY : b.defY, 0.25);
            this.drawBead(this.x, b.curY, false);
        }
    }

    drawBead(x, y, isUp) {
        push();
        noStroke();
        fill(0, 50);
        ellipse(x + 4, y + 4, 48, 32);
        fill(isUp ? COLORS.beadUp : COLORS.beadDown);
        ellipse(x, y, 48, 32);
        fill(255, 100);
        ellipse(x - 8, y - 6, 12, 8);
        pop();
    }

    click(mx, my) {
        if (dist(mx, my, this.x, this.up.curY) < 25) {
            this.up.active = !this.up.active;
            return true;
        }
        for (let i = 0; i < 4; i++) {
            if (dist(mx, my, this.x, this.low[i].curY) < 25) {
                if (!this.low[i].active) {
                    for (let j = 0; j <= i; j++) this.low[j].active = true;
                } else {
                    for (let j = i; j < 4; j++) this.low[j].active = false;
                }
                return true;
            }
        }
        return false;
    }

    reset() {
        this.up.active = false;
        this.low.forEach(b => b.active = false);
    }
}

// 导航按钮类
class NavButton {
    constructor(t, x, y, trg, unlocked) {
        this.t = t;
        this.x = x;
        this.y = y;
        this.trg = trg;
        this.w = 140;
        this.h = 55;
        this.unlocked = unlocked;
    }

    display() {
        push();
        rectMode(CENTER);
        let h = this.isH();
        if (!this.unlocked) fill(COLORS.locked);
        else fill(h ? 255 : [40, 80, 140]);
        stroke(255, 50);
        rect(this.x, this.y, this.w, this.h, 10);
        noStroke();
        fill(h && this.unlocked ? 0 : 255);
        textAlign(CENTER, CENTER);
        textSize(20);
        text(this.t, this.x, this.y);
        if (!this.unlocked) {
            textSize(12);
            text("🔒", this.x + 50, this.y - 15);
        }
        pop();
    }

    isH() {
        return mouseX > this.x - 70 && mouseX < this.x + 70 && mouseY > this.y - 27 && mouseY < this.y + 27;
    }
}

// 绘制进度条
function drawProgressBar() {
    let px = width / 2 - 240, py = height - 60, pw = 480;
    stroke(255, 50);
    strokeWeight(4);
    line(px, py, px + pw, py);
    let pts = [px, px + pw * 0.25, px + pw * 0.5, px + pw * 0.75, px + pw];
    fill(tutorialCompleted ? COLORS.medalPink : 80);
    noStroke();
    rect(pts[0] - 15, py - 15, 30, 30, 8);
    noStroke();
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(14);
    text("教", pts[0], py);

    for (let i = 1; i <= 3; i++) drawStar(pts[i], py, 10, 22, 5, stars >= i ? COLORS.starGold : color(100));
    drawMedal(pts[4], py, stars >= 3);
}

// 绘制星星
function drawStar(x, y, r1, r2, n, col) {
    push();
    fill(col);
    noStroke();
    translate(x, y);
    let angle = TWO_PI / n;
    beginShape();
    for (let a = -HALF_PI; a < TWO_PI - HALF_PI; a += angle) {
        vertex(cos(a) * r2, sin(a) * r2);
        vertex(cos(a + angle / 2) * r1, sin(a + angle / 2) * r1);
    }
    endShape(CLOSE);
    pop();
}

// 绘制奖章
function drawMedal(x, y, active) {
    push();
    translate(x, y);
    if (active) {
        fill(255, 80, 80);
        noStroke();
        beginShape();
        vertex(-15, 0);
        vertex(15, 0);
        vertex(22, 35);
        vertex(0, 25);
        vertex(-22, 35);
        endShape(CLOSE);
        fill(255, 215, 0);
        stroke(255, 160, 0);
        strokeWeight(3);
        ellipse(0, 0, 45, 45);
        noStroke();
        fill(255, 100, 0);
        textAlign(CENTER, CENTER);
        textSize(20);
        text("🏆", 0, -2);
    } else {
        fill(0, 40);
        noStroke();
        ellipse(0, 0, 40, 40);
        noStroke();
        fill(255, 120);
        textAlign(CENTER, CENTER);
        text("?", 0, 0);
    }
    pop();
}

// 绘制信息面板
function drawInfoPanel(title, content) {
    push();
    rectMode(CENTER);
    fill(20, 50, 90, 250);
    stroke(255, 100);
    strokeWeight(2);
    rect(width / 2, height / 2, 1000, 330, 20);

    noStroke();
    fill(255);
    textAlign(CENTER);
    textSize(45);
    textStyle(BOLD);
    text(title, width / 2, height / 2 - 120);

    textSize(26);
    textStyle(NORMAL);
    textAlign(LEFT, TOP);
    text(content, width / 2 - 171, height / 2 - 30, 640, 320);

    fill(255, 150);
    textAlign(CENTER);
    textSize(18);
    text("— 点击背景空白处返回主界面 —", width / 2, height / 2 + 200);
    pop();
}

// 显示提示
function showToast(m) {
    toastMsg = m;
    toastTimer = 100;
}

// 处理提示
function handleToasts() {
    if (toastTimer > 0) {
        push();
        fill(0, 180);
        noStroke();
        rect(width / 2 - 150, height - 150, 300, 50, 25);
        noStroke();
        fill(255);
        textAlign(CENTER, CENTER);
        textSize(20);
        text(toastMsg, width / 2, height - 125);
        toastTimer--;
        pop();
    }
}

// 绘制庆祝页面
function renderCelebration() {
    background(20, 40, 80);
    if (particles.length < 300) {
        particles.push(new Particle());
        particles.push(new Particle());
    }
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].display();
        if (particles[i].y > height + 50) particles.splice(i, 1);
    }
    push();
    rectMode(CENTER);
    fill(0, 180);
    noStroke();
    rect(width / 2, height / 2, 600, 200, 25);
    noStroke();
    textAlign(CENTER);
    fill(COLORS.starGold);
    textSize(65);
    textStyle(BOLD);
    text("🎊 挑战成功 🎊", width / 2, height / 2 - 10);
    fill(255);
    textSize(24);
    text("你已初步了解珠算规律，让我们一起传承珠算文化！", width / 2, height / 2 + 65);
    pop();
}

// 粒子类
class Particle {
    constructor() {
        this.x = random(width / 2 - 150, width / 2 + 150);
        this.y = height + 10;
        this.vx = random(-8, 8);
        this.vy = random(-20, -10);
        this.col = color(random(100, 255), random(100, 255), random(100, 255));
        this.size = random(8, 18);
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.35;
    }

    display() {
        fill(this.col);
        noStroke();
        ellipse(this.x, this.y, this.size);
    }
}