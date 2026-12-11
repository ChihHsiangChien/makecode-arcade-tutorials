// ============================================================
// 《奇幻大冒險 — 11 合 1 主線串接完整版》
// 直接全選複製，貼到 MakeCode Arcade 的「JavaScript」分頁即可遊玩！
// 操作：方向鍵移動、A 鍵動作（射擊/作答/拍翅/噴火/跳躍/二段跳）、B 鍵跳下一關（除錯模式）
// ============================================================

namespace SpriteKind {
    export const 塔可 = SpriteKind.create()
    export const 彈跳球 = SpriteKind.create()
    export const 符號 = SpriteKind.create()
    export const 介面 = SpriteKind.create()
    export const 缺口 = SpriteKind.create()
    export const 背景層 = SpriteKind.create()
    export const 山脈 = SpriteKind.create()
    export const 障礙物 = SpriteKind.create()
    export const 金幣 = SpriteKind.create()
    export const 火球 = SpriteKind.create()
    export const 撞撞怪 = SpriteKind.create()
    export const 飛行怪 = SpriteKind.create()
    export const 平台 = SpriteKind.create()
    export const 終點 = SpriteKind.create()
}

// ---------- 全域變數 ----------
let 遊戲模式 = ""
let 目前關卡 = 0
let 關卡進度 = 0
let 除錯模式 = true // 正式發布前可改成 false 關閉 B 鍵跳關

let 主角: Sprite = null
let 可二段跳 = false
let 隕石陣列: Image[] = []

// 記憶關卡變數 (第 6 關)
let 圖片清單: Image[] = []
let 音效清單: number[] = []
let 密碼序列: number[] = []
let 精靈清單: Sprite[] = []
let 游標精靈: Sprite = null
let 游標X = 0
let 游標Y = 0
let 目前索引 = 0
let 輪到玩家 = false

// 氣球關卡變數 (第 8 關)
let 最後產生的山: Sprite = null

// ---------- 11 段冒險劇情 ----------
let 故事清單 = [
    "【第1關：草地探索】魔王偷走了黃金皇冠逃往天空之城！先閃過小怪，收集 5 顆能量草莓出發吧！",
    "【第2關：櫻桃林】暴風雪快來了！快在 15 秒內吃光 6 顆櫻桃補充體力！",
    "【第3關：塔可營地】遇見了公主！幫她拿滿 25 分補給（小心毒藥），就能換取星際飛船鑰匙！",
    "【第4關：星際航道】發動紅色飛船升空！按 A 鍵發射雷射，擊碎 8 顆隕石衝出包圍！",
    "【第5關：寶石流星】隕石炸裂成星辰寶石掉落！快左右移動籃子，接住 5 顆紅寶石！",
    "【第6關：神殿密碼鎖】神殿大門被 6 格圖騰鎖住了！方向鍵移動框框、按 A 鍵依序重播 3 個圖案！",
    "【第7關：飛天翅膀】主角裝上飛天翅膀！按 A 鍵拍動雙翼，穿過 4 座巨木樹幹峽谷！",
    "【第8關：熱氣球乘風】翅膀電力耗盡，快跳上熱氣球！按住 A 鍵噴火上升，撐過 10 秒安全降落！",
    "【第9關：極速彈簧靴】降落狂風草原！穿上極速彈簧靴，按 A 鍵跳過 5 個障礙物衝向魔王城！",
    "【第10關：壁虎攀牆手套】戴上壁虎手套！跳到高牆旁可貼牆緩停再蹬牆跳，吃到頂端終點皇冠！",
    "【第11關：魔王城終局】覺醒完美二段跳！踩死撞撞怪、閃避飛行怪，奪回終點的黃金皇冠！"
]

// ---------- 常用圖片素材 ----------
let 圖_主角 = img`
    . . . . f f f f . . . .
    . . . f 2 2 2 2 f . . .
    . . f d d d d d d f . .
    . . f d f d d f d f . .
    . . f d d d d d d f . .
    . . . f 8 8 8 8 f . . .
    . . f 8 8 8 8 8 8 f . .
    . . . . f 8 8 f . . . .
    . . . . f . . f . . . .
`
let 圖_翅膀主角 = img`
    1 1 . . f f f f . . 1 1
    1 1 1 f 5 5 5 5 f 1 1 1
    . 1 f d d d d d d f 1 .
    . . f d f d d f d f . .
    . . f d d d d d d f . .
    . . . f 8 8 8 8 f . . .
    . . f 8 8 8 8 8 8 f . .
    . . . . f 8 8 f . . . .
`
let 圖_熱氣球 = img`
    . . . f f f f f . . .
    . . f 2 2 4 2 2 f . .
    . f 2 2 4 4 4 2 2 f .
    . f 2 2 2 4 2 2 2 f .
    . . f 2 2 2 2 2 f . .
    . . . f f f f f . . .
    . . . . f . f . . . .
    . . . f e e e f . . .
    . . . . f f f . . . .
`
let 圖_彈簧靴主角 = img`
    . . . . f f f f . . . .
    . . . f 7 7 7 7 f . . .
    . . f d d d d d d f . .
    . . f d f d d f d f . .
    . . . f 7 7 7 7 f . . .
    . . f 7 7 7 7 7 7 f . .
    . . . . f . . f . . . .
    . . . 5 5 . . 5 5 . . .
`
let 圖_攀牆主角 = img`
    . . . . f f f f . . . .
    . . . f a a a a f . . .
    . . f d d d d d d f . .
    . . f d f d d f d f . .
    . 5 5 f a a a a f 5 5 .
    . . . f a a a a f . . .
    . . . . f . . f . . . .
    . . . . f . . f . . . .
`

// ---------- 單元 0：清場重置 & 進入下一關 ----------
function 清場重置() {
    let 所有種類 = [
        SpriteKind.Food, SpriteKind.Enemy, SpriteKind.Projectile,
        SpriteKind.塔可, SpriteKind.彈跳球, SpriteKind.缺口,
        SpriteKind.障礙物, SpriteKind.金幣, SpriteKind.火球,
        SpriteKind.撞撞怪, SpriteKind.飛行怪, SpriteKind.符號,
        SpriteKind.介面, SpriteKind.背景層, SpriteKind.山脈,
        SpriteKind.平台, SpriteKind.終點
    ]
    for (let k of 所有種類) {
        for (let s of sprites.allOfKind(k)) {
            s.destroy()
        }
    }
    effects.clearParticles(主角)
    scene.cameraFollowSprite(null)
    scene.setBackgroundColor(0)
    主角.ay = 0
    主角.vx = 0
    主角.vy = 0
    主角.z = 5
    主角.setFlag(SpriteFlag.Ghost, false)
    主角.setStayInScreen(false)
    controller.moveSprite(主角, 0, 0)
    info.stopCountdown()
}

function 進入下一關() {
    目前關卡 += 1
    關卡進度 = 0
    清場重置()
    if (目前關卡 > 11) {
        game.setGameOverEffect(true, effects.confetti)
        game.gameOver(true)
        return
    }
    music.powerUp.play()
    game.splash("第 " + 目前關卡 + " 關")
    game.showLongText(故事清單[目前關卡 - 1], DialogLayout.Bottom)

    if (目前關卡 == 1) { 啟動第1關() }
    else if (目前關卡 == 2) { 啟動第2關() }
    else if (目前關卡 == 3) { 啟動第3關() }
    else if (目前關卡 == 4) { 啟動第4關() }
    else if (目前關卡 == 5) { 啟動第5關() }
    else if (目前關卡 == 6) { 啟動第6關() }
    else if (目前關卡 == 7) { 啟動第7關() }
    else if (目前關卡 == 8) { 啟動第8關() }
    else if (目前關卡 == 9) { 啟動第9關() }
    else if (目前關卡 == 10) { 啟動第10關() }
    else if (目前關卡 == 11) { 啟動第11關() }
}

// ---------- 各關啟動函式 ----------
function 啟動第1關() {
    遊戲模式 = "探索"
    scene.setBackgroundColor(13)
    主角.setImage(圖_主角)
    主角.setPosition(80, 60)
    主角.setStayInScreen(true)
    controller.moveSprite(主角, 100, 100)
}

function 啟動第2關() {
    遊戲模式 = "櫻桃"
    scene.setBackgroundColor(7)
    主角.setImage(圖_主角)
    主角.setPosition(80, 60)
    主角.setStayInScreen(true)
    controller.moveSprite(主角, 80, 80)
    for (let i = 0; i < 6; i++) {
        let 櫻桃 = sprites.create(sprites.food.smallCherries, SpriteKind.Food)
        櫻桃.setPosition(randint(20, 140), randint(20, 100))
    }
    info.startCountdown(15)
}

function 啟動第3關() {
    遊戲模式 = "公主"
    scene.setBackgroundColor(11)
    主角.setImage(sprites.castle.princessFront0)
    主角.setPosition(80, 60)
    主角.setStayInScreen(true)
    controller.moveSprite(主角, 100, 100)
}

function 啟動第4關() {
    遊戲模式 = "射擊"
    scene.setBackgroundColor(15)
    effects.starField.startScreenEffect()
    主角.setImage(sprites.space.spaceRedShip)
    主角.setPosition(80, 105)
    主角.setStayInScreen(true)
    controller.moveSprite(主角, 100, 100)
}

function 啟動第5關() {
    遊戲模式 = "接球"
    scene.setBackgroundColor(12)
    主角.setImage(img`
        7 7 7 7 7 7 7 7 7 7 7 7
        7 1 7 1 7 1 7 1 7 1 7 1
        7 1 7 1 7 1 7 1 7 1 7 1
        7 7 7 7 7 7 7 7 7 7 7 7
    `)
    主角.setPosition(80, 105)
    主角.setStayInScreen(true)
    controller.moveSprite(主角, 160, 0)
}

function 啟動第6關() {
    遊戲模式 = "記憶"
    scene.setBackgroundColor(15)
    主角.setFlag(SpriteFlag.Ghost, true)
    主角.setPosition(-50, -50)

    圖片清單 = [
        img`
            . . 5 5 5 5 . .
            . 5 5 4 4 5 5 .
            5 5 4 4 4 4 5 5
            5 5 5 5 5 5 5 5
            . 5 5 5 5 5 5 .
            . . 5 5 5 5 . .
        `,
        img`
            . . 2 2 2 2 . .
            . 2 2 2 2 2 2 .
            2 2 2 1 1 2 2 2
            2 2 2 2 2 2 2 2
            . 2 2 2 2 2 2 .
            . . 2 2 2 2 . .
        `,
        img`
            . . 7 7 7 7 . .
            . 7 7 7 7 7 7 .
            7 7 7 5 5 7 7 7
            7 7 7 7 7 7 7 7
            . 7 7 7 7 7 7 .
            . . 7 7 7 7 . .
        `,
        img`
            . . 8 8 8 8 . .
            . 8 8 8 8 8 8 .
            8 8 8 9 9 8 8 8
            8 8 8 8 8 8 8 8
            . 8 8 8 8 8 8 .
            . . 8 8 8 8 . .
        `,
        img`
            . . a a a a . .
            . a a a a a a .
            a a a 1 1 a a a
            a a a a a a a a
            . a a a a a a .
            . . a a a a . .
        `,
        img`
            . . 4 4 4 4 . .
            . 4 4 4 4 4 4 .
            4 4 4 5 5 4 4 4
            4 4 4 4 4 4 4 4
            . 4 4 4 4 4 4 .
            . . 4 4 4 4 . .
        `
    ]
    音效清單 = [165, 196, 220, 262, 294, 330]

    for (let i = 0; i < 6; i++) {
        let btn = sprites.create(圖片清單[i], SpriteKind.介面)
        btn.setFlag(SpriteFlag.Ghost, true)
        btn.setPosition(60 + (i % 3) * 20, 90 + Math.floor(i / 3) * 18)
    }
    游標精靈 = sprites.create(img`
        1 1 1 1 1 1 1 1 1 1
        1 . . . . . . . . 1
        1 . . . . . . . . 1
        1 . . . . . . . . 1
        1 . . . . . . . . 1
        1 . . . . . . . . 1
        1 . . . . . . . . 1
        1 . . . . . . . . 1
        1 . . . . . . . . 1
        1 1 1 1 1 1 1 1 1 1
    `, SpriteKind.介面)
    游標精靈.setFlag(SpriteFlag.Ghost, true)
    游標X = 0; 游標Y = 0
    游標精靈.setPosition(60, 90)

    密碼序列 = [randint(0, 5), randint(0, 5), randint(0, 5)]
    播放記憶序列()
}

function 播放記憶序列() {
    輪到玩家 = false
    for (let s of sprites.allOfKind(SpriteKind.符號)) { s.destroy() }
    for (let i = 0; i < 密碼序列.length; i++) {
        let 圖示 = sprites.create(圖片清單[密碼序列[i]], SpriteKind.符號)
        圖示.setPosition(55 + i * 24, 35)
        music.playTone(音效清單[密碼序列[i]], music.beat(BeatFraction.Half))
        pause(250)
    }
    pause(500)
    for (let s of sprites.allOfKind(SpriteKind.符號)) { s.destroy() }
    目前索引 = 0
    輪到玩家 = true
}

function 核對記憶答案() {
    if (!輪到玩家) { return }
    let 游標位置 = 游標X + 游標Y * 3
    if (游標位置 == 密碼序列[目前索引]) {
        let 圖示 = sprites.create(圖片清單[游標位置], SpriteKind.符號)
        圖示.setPosition(55 + 目前索引 * 24, 35)
        music.playTone(音效清單[游標位置], music.beat(BeatFraction.Quarter))
        info.changeScoreBy(1)
        目前索引 += 1
        if (目前索引 >= 密碼序列.length) {
            pause(300)
            進入下一關()
        }
    } else {
        info.changeLifeBy(-1)
        music.powerDown.play()
    }
}

function 啟動第7關() {
    遊戲模式 = "飛翼"
    scene.setBackgroundColor(9)
    effects.blizzard.startScreenEffect()
    主角.setImage(圖_翅膀主角)
    主角.setPosition(40, 60)
    主角.ay = 300
}

function 啟動第8關() {
    遊戲模式 = "氣球"
    scene.setBackgroundColor(9)
    主角.setImage(圖_熱氣球)
    主角.setPosition(50, 50)
    主角.ay = 35
    主角.z = 100
    主角.setStayInScreen(true)

    let 太陽 = sprites.create(img`
        . . 5 5 5 . .
        . 5 5 4 5 5 .
        5 5 4 4 4 5 5
        5 4 4 4 4 4 5
        5 5 4 4 4 5 5
        . 5 5 4 5 5 .
        . . 5 5 5 . .
    `, SpriteKind.背景層)
    太陽.setFlag(SpriteFlag.Ghost, true)
    太陽.setPosition(135, 25)
    太陽.z = -20

    放置山脈(0)
    放置山脈(最後產生的山.right)
    info.startCountdown(10)
}

function 放置山脈(左邊x: number) {
    let 山圖 = image.create(80, 32)
    山圖.fill(3)
    最後產生的山 = sprites.create(山圖, SpriteKind.山脈)
    最後產生的山.setFlag(SpriteFlag.Ghost, true)
    最後產生的山.setFlag(SpriteFlag.AutoDestroy, true)
    最後產生的山.bottom = 120
    最後產生的山.left = 左邊x
    最後產生的山.z = -15
}

function 啟動第9關() {
    遊戲模式 = "跑酷"
    scene.setBackgroundColor(13)
    主角.setImage(圖_彈簧靴主角)
    主角.setPosition(20, 95)
    主角.ay = 400
}

function 建立平台(x: number, y: number, 寬: number) {
    let pImg = image.create(寬, 8)
    pImg.fill(13)
    let p = sprites.create(pImg, SpriteKind.平台)
    p.setPosition(x, y)
    p.z = -1
    return p
}

function 啟動第10關() {
    遊戲模式 = "攀牆"
    scene.setBackgroundColor(9)
    主角.setImage(圖_攀牆主角)
    主角.setPosition(20, 100)
    主角.ay = 350
    主角.setStayInScreen(true)
    controller.moveSprite(主角, 80, 0)

    建立平台(50, 92, 40)
    建立平台(110, 68, 40)
    建立平台(60, 42, 40)

    let 終點門 = sprites.create(img`
        . 5 5 5 5 .
        5 4 4 4 4 5
        5 4 5 5 4 5
        5 4 4 4 4 5
        5 5 5 5 5 5
    `, SpriteKind.終點)
    終點門.setPosition(60, 30)
}

function 啟動第11關() {
    遊戲模式 = "平台"
    scene.setBackgroundColor(15)
    主角.setImage(圖_彈簧靴主角)
    主角.setPosition(20, 100)
    主角.ay = 294
    主角.setStayInScreen(true)
    controller.moveSprite(主角, 100, 0)
    可二段跳 = true

    建立平台(70, 88, 50)
    建立平台(130, 58, 44)

    let 撞怪 = sprites.create(img`
        . 7 7 7 7 .
        7 2 7 7 2 7
        7 7 7 7 7 7
        7 7 2 2 7 7
        . 7 7 7 7 .
    `, SpriteKind.撞撞怪)
    撞怪.setPosition(100, 104)
    撞怪.vx = -40
    撞怪.setBounceOnWall(true)

    let 飛怪 = sprites.create(img`
        . 4 4 4 4 .
        4 5 4 4 5 4
        4 4 2 2 4 4
        . 4 4 4 4 .
    `, SpriteKind.飛行怪)
    飛怪.setPosition(120, 35)

    let 皇冠 = sprites.create(img`
        5 . 5 . 5
        5 5 5 5 5
        5 4 5 4 5
        5 5 5 5 5
    `, SpriteKind.終點)
    皇冠.setPosition(135, 45)
}

function 嘗試跳躍() {
    if (主角.vy == 0) {
        主角.vy = -120
        可二段跳 = true
    } else if (可二段跳) {
        if (主角.vy >= -40) {
            主角.vy = -135
            主角.startEffect(effects.trail, 400)
            scene.cameraShake(2, 200)
        } else {
            主角.vy = -90
        }
        可二段跳 = false
    }
}

// ---------- 按鍵總控分流 ----------
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (遊戲模式 == "射擊") {
        let 雷射 = sprites.createProjectileFromSprite(img`
            . 7 7 .
            . 7 7 .
            . 7 7 .
            . 7 7 .
        `, 主角, 0, -140)
        雷射.startEffect(effects.coolRadial, 100)
    } else if (遊戲模式 == "記憶") {
        核對記憶答案()
    } else if (遊戲模式 == "飛翼") {
        主角.vy = -100
    } else if (遊戲模式 == "氣球") {
        主角.ay = -50
        主角.startEffect(effects.fire, 200)
    } else if (遊戲模式 == "跑酷" && 主角.ay == 0) {
        主角.vy = -160
        主角.ay = 400
    } else if (遊戲模式 == "攀牆" && 主角.vy == 0) {
        主角.vy = -150
    } else if (遊戲模式 == "平台") {
        嘗試跳躍()
    }
})

controller.A.onEvent(ControllerButtonEvent.Released, function () {
    if (遊戲模式 == "氣球") {
        主角.ay = 50
    }
})

controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    if (除錯模式) {
        進入下一關()
    }
})

controller.up.onEvent(ControllerButtonEvent.Pressed, function () {
    if (遊戲模式 == "記憶") {
        游標Y = Math.max(0, 游標Y - 1)
        游標精靈.setPosition(60 + 20 * 游標X, 90 + 18 * 游標Y)
    }
})
controller.down.onEvent(ControllerButtonEvent.Pressed, function () {
    if (遊戲模式 == "記憶") {
        游標Y = Math.min(1, 游標Y + 1)
        游標精靈.setPosition(60 + 20 * 游標X, 90 + 18 * 游標Y)
    } else if (遊戲模式 == "平台" && 主角.vy != 0) {
        主角.vy += 80
    }
})
controller.left.onEvent(ControllerButtonEvent.Pressed, function () {
    if (遊戲模式 == "記憶") {
        游標X = Math.max(0, 游標X - 1)
        游標精靈.setPosition(60 + 20 * 游標X, 90 + 18 * 游標Y)
    }
})
controller.right.onEvent(ControllerButtonEvent.Pressed, function () {
    if (遊戲模式 == "記憶") {
        游標X = Math.min(2, 游標X + 1)
        游標精靈.setPosition(60 + 20 * 游標X, 90 + 18 * 游標Y)
    }
})

// ---------- 碰撞與事件 ----------
sprites.onOverlap(SpriteKind.Player, SpriteKind.Food, function (s, o) {
    info.changeScoreBy(1)
    o.destroy()
    s.startEffect(effects.hearts, 100)
    music.baDing.play()
    關卡進度 += 1
    if ((遊戲模式 == "探索" && 關卡進度 >= 5) ||
        (遊戲模式 == "櫻桃" && 關卡進度 >= 6) ||
        (遊戲模式 == "公主" && 關卡進度 >= 25)) {
        進入下一關()
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.塔可, function (s, o) {
    info.changeScoreBy(10)
    關卡進度 += 10
    o.destroy()
    music.baDing.play()
    if (遊戲模式 == "公主" && 關卡進度 >= 25) {
        進入下一關()
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (s, o) {
    o.destroy(effects.disintegrate, 200)
    info.changeLifeBy(-1)
    scene.cameraShake(4, 300)
    if (遊戲模式 == "公主") {
        info.changeScoreBy(15)
        關卡進度 += 15
        if (關卡進度 >= 25) {
            進入下一關()
        }
    }
})

sprites.onOverlap(SpriteKind.Projectile, SpriteKind.Enemy, function (s, o) {
    s.destroy()
    o.destroy(effects.disintegrate, 200)
    info.changeScoreBy(1)
    if (遊戲模式 == "射擊") {
        關卡進度 += 1
        if (關卡進度 >= 8) {
            進入下一關()
        }
    }
})

sprites.onOverlap(SpriteKind.彈跳球, SpriteKind.Player, function (s, o) {
    let 紅球 = sprites.create(img`
        . 2 2 2 2 .
        2 2 2 2 2 2
        2 2 2 2 2 2
        2 2 2 2 2 2
        . 2 2 2 2 .
    `, SpriteKind.Projectile)
    紅球.setBounceOnWall(true)
    紅球.setPosition(s.x, s.y - 5)
    紅球.setVelocity(s.vx, 0 - s.vy)
    紅球.ay = s.ay
    s.destroy()
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Projectile, function (s, o) {
    if (遊戲模式 == "接球") {
        info.changeScoreBy(1)
        o.destroy()
        music.baDing.play()
        關卡進度 += 1
        if (關卡進度 >= 5) {
            進入下一關()
        }
    } else if (遊戲模式 == "飛翼") {
        info.changeLifeBy(-1)
        s.setPosition(40, 60)
        s.vy = 0
        scene.cameraShake(4, 300)
    } else {
        info.changeLifeBy(-1)
        o.destroy(effects.bubbles, 200)
        scene.cameraShake(4, 300)
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.缺口, function (s, o) {
    if (o.right - s.left < 2) {
        info.changeScoreBy(1)
        music.baDing.play()
        關卡進度 += 1
        if (遊戲模式 == "飛翼" && 關卡進度 >= 4) {
            進入下一關()
        }
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.障礙物, function (s, o) {
    o.destroy()
    info.changeLifeBy(-1)
    scene.cameraShake(4, 300)
})

sprites.onDestroyed(SpriteKind.障礙物, function (s) {
    if (遊戲模式 == "跑酷") {
        info.changeScoreBy(1)
        關卡進度 += 1
        if (關卡進度 >= 5) {
            進入下一關()
        }
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.撞撞怪, function (s, o) {
    if (s.vy > 0 || s.y < o.top) {
        o.destroy(effects.ashes, 200)
        s.vy = -60
        info.changeScoreBy(1)
        music.powerUp.play()
    } else {
        info.changeLifeBy(-1)
        s.say("Ow!", 600)
        pause(600)
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.飛行怪, function (s, o) {
    info.changeLifeBy(-1)
    s.say("Ow!", 600)
    pause(600)
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.終點, function (s, o) {
    if (遊戲模式 == "攀牆" || 遊戲模式 == "平台") {
        進入下一關()
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.平台, function (s, o) {
    if (s.vy >= 0 && s.bottom <= o.top + 8) {
        s.bottom = o.top
        s.vy = 0
        if (遊戲模式 == "平台") {
            可二段跳 = true
        }
    }
})

info.onCountdownEnd(function () {
    if (遊戲模式 == "氣球") {
        進入下一關()
    } else if (遊戲模式 == "櫻桃") {
        game.gameOver(false)
    }
})

// ---------- 定時生成迴圈 ----------
game.onUpdateInterval(500, function () {
    if (遊戲模式 == "探索") {
        let r = randint(1, 3)
        let p: Sprite = null
        if (r == 1) {
            p = sprites.createProjectileFromSide(img`
                . . 2 2 . .
                . 2 2 2 2 .
                2 2 1 1 2 2
                . 2 2 2 2 .
            `, -60, 0)
        } else if (r == 2) {
            p = sprites.createProjectileFromSide(img`
                . . 8 8 . .
                . 8 8 8 8 .
                8 8 1 1 8 8
                . 8 8 8 8 .
            `, 60, 0)
        } else {
            p = sprites.createProjectileFromSide(img`
                . . 2 2 . .
                . 2 7 7 2 .
                2 2 2 2 2 2
                . 2 2 2 2 .
            `, 55, 0)
            p.setKind(SpriteKind.Food)
        }
        p.y = randint(10, 110)
    } else if (遊戲模式 == "射擊") {
        let m = sprites.createProjectileFromSide(隕石陣列._pickRandom(), 0, 75)
        m.setKind(SpriteKind.Enemy)
        m.x = randint(10, 150)
    }
})

game.onUpdateInterval(1500, function () {
    if (遊戲模式 == "公主") {
        let f1 = sprites.create(img`
            . . 2 2 . .
            . 2 7 7 2 .
            2 2 2 2 2 2
            . 2 2 2 2 .
        `, SpriteKind.Food)
        f1.setPosition(randint(10, 150), randint(10, 110))
        if (Math.percentChance(20)) {
            let t = sprites.create(img`
                . . 4 4 4 .
                . 4 5 5 4 .
                4 5 7 7 5 4
                . 4 4 4 4 .
            `, SpriteKind.塔可)
            t.setPosition(randint(10, 150), randint(10, 110))
        } else {
            let d = sprites.create(img`
                . . f f . .
                . f 1 1 f .
                f 1 f 1 1 f
                . f f f f .
            `, SpriteKind.Enemy)
            d.setPosition(randint(10, 150), randint(10, 110))
        }
    } else if (遊戲模式 == "接球") {
        let 球: Sprite = null
        if (Math.percentChance(70)) {
            球 = sprites.create(img`
                . 2 2 2 2 .
                2 2 2 2 2 2
                2 2 2 2 2 2
                . 2 2 2 2 .
            `, SpriteKind.Projectile)
        } else {
            球 = sprites.create(img`
                . 8 8 8 8 .
                8 8 8 8 8 8
                8 8 8 8 8 8
                . 8 8 8 8 .
            `, SpriteKind.彈跳球)
        }
        球.setPosition(randint(20, 140), 20)
        球.setVelocity(randint(-80, 80), 0)
        球.ay = 20
        球.setBounceOnWall(true)
    } else if (遊戲模式 == "飛翼") {
        let g = randint(0, 3)
        let 上高 = 18 + g * 12
        let 下高 = 56 - g * 12
        let 上圖 = image.create(14, 上高); 上圖.fill(7)
        let 下圖 = image.create(14, 下高); 下圖.fill(7)
        let 缺圖 = image.create(2, 120); 缺圖.fill(1)
        let 缺 = sprites.create(缺圖, SpriteKind.缺口)
        缺.setFlag(SpriteFlag.AutoDestroy, true)
        缺.setFlag(SpriteFlag.Invisible, true)
        缺.left = 160; 缺.vx = -45
        let 上 = sprites.createProjectileFromSide(上圖, -45, 0); 上.top = 0
        let 下 = sprites.createProjectileFromSide(下圖, -45, 0); 下.bottom = 120
    }
})

game.onUpdateInterval(1800, function () {
    if (遊戲模式 == "跑酷") {
        let 障 = sprites.createProjectileFromSide(img`
            . . 7 . .
            . 7 7 7 .
            7 7 7 7 7
            . 7 7 7 .
        `, -100, 0)
        障.bottom = 105
        障.setKind(SpriteKind.障礙物)
    }
})

game.onUpdateInterval(750, function () {
    if (遊戲模式 == "氣球") {
        let roll = randint(0, 100)
        if (roll <= 15) {
            let 鳥 = sprites.createProjectileFromSide(img`
                . 8 8 8 .
                5 8 8 8 8
                . 8 8 8 .
            `, -25, 0)
            鳥.y = randint(15, 100)
        } else if (roll <= 40) {
            let 雲 = sprites.createProjectileFromSide(img`
                . . 1 1 1 1 . .
                1 1 1 1 1 1 1 1
                . 1 1 1 1 1 1 .
            `, -8, 0)
            雲.setFlag(SpriteFlag.Ghost, true); 雲.z = -10; 雲.y = randint(10, 60)
        }
    }
})

game.onUpdateInterval(200, function () {
    if (遊戲模式 == "氣球") {
        for (let m of sprites.allOfKind(SpriteKind.山脈)) { m.x += -1 }
        if (最後產生的山 && 最後產生的山.right < 160) { 放置山脈(最後產生的山.right) }
    }
})

// ---------- 每幀更新總控 ----------
game.onUpdate(function () {
    if (遊戲模式 == "接球") {
        for (let p of sprites.allOfKind(SpriteKind.Projectile)) {
            if (p.bottom >= 118) { info.changeLifeBy(-1); p.destroy() }
        }
        for (let b of sprites.allOfKind(SpriteKind.彈跳球)) {
            if (b.bottom >= 118) { info.changeLifeBy(-1); b.destroy() }
        }
    } else if (遊戲模式 == "飛翼") {
        if (主角.bottom > 120 || 主角.top < 0) {
            info.changeLifeBy(-1)
            主角.setPosition(40, 60)
            主角.vy = 0
        }
    } else if (遊戲模式 == "氣球") {
        主角.vy = Math.constrain(主角.vy, -25, 25)
    } else if (遊戲模式 == "跑酷") {
        if (主角.bottom > 105) {
            主角.bottom = 105; 主角.vy = 0; 主角.ay = 0
        }
    } else if (遊戲模式 == "攀牆") {
        if (主角.bottom >= 112) { 主角.bottom = 112; 主角.vy = 0 }
        if ((主角.left <= 2 || 主角.right >= 158) && 主角.vy >= 0) {
            主角.vy = 0; 主角.ay = 0
        } else {
            主角.ay = 350
        }
    } else if (遊戲模式 == "平台") {
        if (主角.bottom >= 112) {
            主角.bottom = 112; 主角.vy = 0; 可二段跳 = true
        }
        for (let fg of sprites.allOfKind(SpriteKind.飛行怪)) {
            if (Math.abs(fg.x - 主角.x) < 60) {
                fg.vx = fg.x < 主角.x ? 25 : -25
                fg.vy = fg.y < 主角.y ? 25 : -25
            } else {
                fg.vx = 0; fg.vy = 0
            }
        }
        for (let zg of sprites.allOfKind(SpriteKind.撞撞怪)) {
            if (zg.left <= 5) { zg.vx = 40 }
            else if (zg.right >= 155) { zg.vx = -40 }
        }
    }
})

// ---------- 當啟動時 ----------
隕石陣列 = [
    sprites.space.spaceSmallAsteroid1,
    sprites.space.spaceSmallAsteroid0,
    sprites.space.spaceAsteroid0,
    sprites.space.spaceAsteroid1,
    sprites.space.spaceAsteroid4,
    sprites.space.spaceAsteroid3
]
主角 = sprites.create(圖_主角, SpriteKind.Player)
info.setScore(0)
info.setLife(5)
目前關卡 = 0
進入下一關()
