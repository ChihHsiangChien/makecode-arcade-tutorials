// ============================================================
// 《星核皇冠大冒險 — 劇情驅動 × 四大遊戲類型 × 萬用函式融合版》
// 直接全選複製，貼到 MakeCode Arcade 的「JavaScript」分頁即可遊玩！
// 第一章：上帝視角冒險 ＋ 神殿記憶密碼鎖
// 第二章：縱向捲軸（射擊隕石 ＋ 分裂接寶）
// 第三章：橫向捲軸飛行 ＋ 視差背景（太陽/遠山/白雲）
// 第四章：橫向平台跳躍 ＋ 踩頭殺怪 ＋ 10 血二階段狂暴 BOSS 戰！
// 除錯測試：按 B 鍵（鍵盤 X/Enter）直接跳下一章！
// ============================================================

namespace SpriteKind {
    export const 高分食物 = SpriteKind.create()
    export const 寶石 = SpriteKind.create()
    export const 符號 = SpriteKind.create()
    export const 介面 = SpriteKind.create()
    export const 背景層 = SpriteKind.create()
    export const 山脈 = SpriteKind.create()
    export const 平台 = SpriteKind.create()
    export const 撞撞怪 = SpriteKind.create()
    export const BOSS = SpriteKind.create()
    export const 障礙物 = SpriteKind.create()
}

// ---------- 全域狀態 ----------
let 章節模式 = ""
let 目前章節 = 0
let 任務完成數 = 0
let 除錯模式 = true // 正式發布前改成 false

let 主角: Sprite = null
let 面向右 = true
let 可二段跳 = false
let 無敵中 = false
let BOSS血量 = 10
let BOSS狂暴 = false
let 隕石陣列: Image[] = []
let 最後產生的山: Sprite = null

// 記憶解謎變數
let 圖片清單: Image[] = []
let 音效清單: number[] = []
let 密碼序列: number[] = []
let 游標精靈: Sprite = null
let 游標X = 0
let 游標Y = 0
let 目前索引 = 0
let 輪到玩家 = false
let 賽車速度 = 110
let 賽道距離 = 0
let 賽道對手: { 車: Sprite, 車道: number, 進度: number }[] = []

// ---------- 各章節過關目標設定（改這裡就會自動連動劇情與過關條件） ----------
let 目標_收集分數 = 20
let 目標_密碼長度 = 8
let 目標_星辰寶石 = 6
let 目標_飛行秒數 = 12
let 目標_跑酷障礙 = 8
let 目標_賽道距離 = 1000
let 目標_接寶物數 = 10
let 目標_魔王血量 = 10

let 章節劇情 = [
    "【第一章｜上帝視角】魔王偷走星核皇冠！先在迷霧村莊收集 " + 目標_收集分數 + " 分補給（小心毒藥），打開神殿大門！",
    "【第二章｜神殿密碼鎖】破解神殿機關！記住符文與音符順序，從 3 個一路加碼答對 " + 目標_密碼長度 + " 個即可啟動星際傳送！",
    "【第三章｜縱向捲軸】主角飛上太空衝出隕石帶！按 A 射雷射打碎隕石，接住掉落的 " + 目標_星辰寶石 + " 顆星辰寶石！",
    "【第四章｜橫向飛行】進入雲海峽谷！按 A 拍動飛天翅膀閃避樹幹與飛鳥，撐過 " + 目標_飛行秒數 + " 秒降落恐龍荒漠！",
    "【第五章｜橫向跑酷】恐龍荒漠極限衝刺！按 A 或 ↑ 跳躍（↓ 急降）閃避仙人掌與翼龍，通過 " + 目標_跑酷障礙 + " 個障礙衝進賽道！",
    "【第六章｜F1 賽車】跳上 F1 賽車極速衝刺！按 ↑ 或 A 加速、↓ 煞車、← → 閃避對手賽車，跑完 " + 目標_賽道距離 + " 公尺衝過終點（加速越快越早到）！",
    "【第七章｜寶庫接寶】魔王城天花板掉下大量星核金幣與炸彈！左右移動接住 " + 目標_接寶物數 + " 個掉落寶物，開啟高塔傳送門！",
    "【第八章｜爬高塔與魔王決戰】覺醒二段跳與雷射槍！一路往上攀登高塔，在塔頂打倒 " + 目標_魔王血量 + " 滴血的星核大魔王！"
]

// ---------- 美術圖片（全章節統一 16x16 主角：冒險家） ----------
let 圖_冒險家 = img`
    . . . . . f f f f f f . . . . .
    . . . . f 2 2 2 2 2 2 f . . . .
    . . . f 2 2 5 5 5 5 2 2 f . . .
    . . . f d d d d d d d d f . . .
    . . f d d f d d d d f d d f . .
    . . f d d f d d d d f d d f . .
    . . f d d d d d d d d d d f . .
    . . . f d d d 2 2 d d d f . . .
    . . . . f 8 8 8 8 8 8 f . . . .
    . . . f 8 8 5 8 8 5 8 8 f . . .
    . . f 8 8 8 8 8 8 8 8 8 8 f . .
    . . f d 8 8 8 8 8 8 8 8 d f . .
    . . . . f 8 8 8 8 8 8 f . . . .
    . . . . f 8 8 f f 8 8 f . . . .
    . . . . f f f . . f f f . . . .
    . . . f 4 4 f . . f 4 4 f . . .
`
let 圖_翅膀冒險家 = img`
    1 1 . . . f f f f f f . . . 1 1
    1 1 1 . f 2 2 2 2 2 2 f . 1 1 1
    1 1 1 f 2 2 5 5 5 5 2 2 f 1 1 1
    . 1 1 f d d d d d d d d f 1 1 .
    . . f d d f d d d d f d d f . .
    . . f d d f d d d d f d d f . .
    . . f d d d d d d d d d d f . .
    . . . f d d d 2 2 d d d f . . .
    . . . . f 8 8 8 8 8 8 f . . . .
    . . . f 8 8 5 8 8 5 8 8 f . . .
    . . f 8 8 8 8 8 8 8 8 8 8 f . .
    . . f d 8 8 8 8 8 8 8 8 d f . .
    . . . . f 8 8 8 8 8 8 f . . . .
    . . . . f 8 8 f f 8 8 f . . . .
    . . . . f f f . . f f f . . . .
    . . . f 4 4 f . . f 4 4 f . . .
`

// ============================================================
// 萬用函式積木大字典（12 個可重複插拔的函式包）
// ============================================================
function 清除場上角色() {
    let 清單 = [
        SpriteKind.Food, SpriteKind.Enemy, SpriteKind.Projectile,
        SpriteKind.高分食物, SpriteKind.寶石, SpriteKind.符號,
        SpriteKind.介面, SpriteKind.背景層, SpriteKind.山脈,
        SpriteKind.平台, SpriteKind.撞撞怪, SpriteKind.BOSS,
        SpriteKind.障礙物
    ]
    for (let k of 清單) {
        for (let s of sprites.allOfKind(k)) { s.destroy() }
    }
    effects.clearParticles(主角)
    scene.cameraFollowSprite(null)
    scene.backgroundImage().fill(0)
    scene.setBackgroundColor(0)
    主角.ay = 0; 主角.vx = 0; 主角.vy = 0; 主角.z = 5
    主角.setFlag(SpriteFlag.Ghost, false)
    主角.setFlag(SpriteFlag.Invisible, false)
    主角.setStayInScreen(false)
    controller.moveSprite(主角, 0, 0)
    無敵中 = false
    賽道對手 = []
    info.stopCountdown()
}

function 產生四向主角(圖: Image, 速度: number) {
    主角.setImage(圖)
    主角.setPosition(80, 60)
    主角.setStayInScreen(true)
    controller.moveSprite(主角, 速度, 速度)
}

function 產生飛行主角(重力: number) {
    主角.setImage(圖_翅膀冒險家)
    主角.setPosition(36, 60)
    主角.ay = 重力
    主角.z = 100
    主角.setStayInScreen(true)
}

function 產生平台主角() {
    主角.setImage(圖_冒險家)
    主角.setPosition(20, 100)
    主角.ay = 294
    主角.z = 10
    主角.setStayInScreen(false)
    scene.cameraFollowSprite(主角)
    controller.moveSprite(主角, 100, 0)
    可二段跳 = true
}

function 發射子彈(方向X: number, 方向Y: number) {
    let 子彈 = sprites.createProjectileFromSprite(img`
        . 5 5 .
        5 7 7 5
        5 7 7 5
        . 5 5 .
    `, 主角, 方向X, 方向Y)
    子彈.startEffect(effects.coolRadial, 80)
}

function 從側邊生怪(速度X: number, 速度Y: number) {
    let 怪 = sprites.createProjectileFromSide(img`
        . . . . . f f f f f f . . . . .
        . . . f f 2 2 2 2 2 2 f f . . .
        . . f 2 2 2 2 2 2 2 2 2 2 f . .
        . f 2 2 2 2 2 2 2 2 2 2 2 2 f .
        . f 2 2 1 1 2 2 2 2 1 1 2 2 f .
        f 2 2 1 f 1 2 2 2 2 1 f 1 2 2 f
        f 2 2 2 1 2 2 2 2 2 2 1 2 2 2 f
        f 2 2 2 2 2 2 2 2 2 2 2 2 2 2 f
        f 2 2 2 2 f f f f f f 2 2 2 2 f
        . f 2 2 f 1 1 1 1 1 1 f 2 2 f .
        . f 2 2 2 2 2 2 2 2 2 2 2 2 f .
        . . f 2 2 2 2 2 2 2 2 2 2 f . .
        . . . f 2 2 f . . f 2 2 f . . .
        . . f 2 2 f . . . . f 2 2 f . .
        . . f f f . . . . . . f f f . .
        . . . . . . . . . . . . . . . .
    `, 速度X, 速度Y)
    怪.setKind(SpriteKind.Enemy)
    if (速度X == 0) { 怪.x = randint(10, 150) }
    else { 怪.y = randint(10, 110) }
}

function 隨機生道具(高分機率: number) {
    let f = sprites.create(img`
        . . . . . . 7 7 7 7 . . . . . .
        . . . . . 7 7 7 7 7 7 . . . . .
        . . . . f 2 2 2 2 2 2 f . . . .
        . . . f 2 2 1 2 2 2 2 2 f . . .
        . . f 2 2 2 2 2 1 2 2 2 2 f . .
        . . f 2 2 2 2 2 2 2 2 2 2 f . .
        . . f 2 1 2 2 2 2 2 1 2 2 f . .
        . . f 2 2 2 2 1 2 2 2 2 2 f . .
        . . . f 2 2 2 2 2 2 2 2 f . . .
        . . . f 2 2 2 2 2 1 2 2 f . . .
        . . . . f 2 2 2 2 2 2 f . . . .
        . . . . . f 2 2 2 2 f . . . . .
        . . . . . . f 2 2 f . . . . . .
        . . . . . . . f f . . . . . . .
        . . . . . . . . . . . . . . . .
        . . . . . . . . . . . . . . . .
    `, SpriteKind.Food)
    f.setPosition(randint(15, 145), randint(15, 105))
    if (Math.percentChance(高分機率)) {
        let t = sprites.create(img`
            . . . . . f f f f f f . . . . .
            . . . f f 5 5 5 5 5 5 f f . . .
            . . f 5 5 7 7 5 5 2 2 5 5 f . .
            . f 5 7 7 7 7 2 2 2 2 5 5 5 f .
            f 5 7 7 4 4 4 4 4 4 7 7 5 5 5 f
            f 5 4 4 4 5 5 4 4 5 5 4 4 5 5 f
            f 4 4 5 5 5 5 5 5 5 5 5 4 4 5 f
            f 4 5 5 5 4 5 5 5 4 5 5 5 4 4 f
            f 4 5 5 5 5 5 5 5 5 5 5 5 4 4 f
            . f 4 4 5 5 5 5 5 5 5 5 4 4 f .
            . . f 4 4 4 4 4 4 4 4 4 4 f . .
            . . . f f 4 4 4 4 4 4 f f . . .
            . . . . . f f f f f f . . . . .
            . . . . . . . . . . . . . . . .
            . . . . . . . . . . . . . . . .
            . . . . . . . . . . . . . . . .
        `, SpriteKind.高分食物)
        t.setPosition(randint(15, 145), randint(15, 105))
    } else {
        let p = sprites.create(img`
            . . . . . f f f f f f . . . . .
            . . . f f 1 1 1 1 1 1 f f . . .
            . . f 1 1 1 1 1 1 1 1 1 1 f . .
            . f 1 1 1 1 1 1 1 1 1 1 1 1 f .
            . f 1 1 f f 1 1 1 1 f f 1 1 f .
            . f 1 f f f f 1 1 f f f f 1 f .
            . f 1 f f f f 1 1 f f f f 1 f .
            . f 1 1 f f 1 1 1 1 f f 1 1 f .
            . . f 1 1 1 1 f f 1 1 1 1 f . .
            . . . f 1 1 1 f f 1 1 1 f . . .
            . . . . f 1 f 1 1 f 1 f . . . .
            . . . . f 1 f 1 1 f 1 f . . . .
            . . . . . f f f f f f . . . . .
            . . . . . . . . . . . . . . . .
            . . . . . . . . . . . . . . . .
            . . . . . . . . . . . . . . . .
        `, SpriteKind.Enemy)
        p.setPosition(randint(15, 145), randint(15, 105))
    }
}

function 觸發無敵保護(毫秒: number) {
    if (無敵中) { return }
    無敵中 = true
    主角.setFlag(SpriteFlag.Ghost, true)
    let 次數 = Math.max(1, Math.idiv(毫秒, 100))
    for (let i = 0; i < 次數; i++) {
        主角.setFlag(SpriteFlag.Invisible, i % 2 == 0)
        pause(100)
    }
    主角.setFlag(SpriteFlag.Invisible, false)
    主角.setFlag(SpriteFlag.Ghost, false)
    無敵中 = false
}

function 放置山脈(左邊x: number) {
    let 山圖 = image.create(80, 32)
    山圖.fillTriangle(0, 31, 24, 6, 48, 31, 8)
    山圖.fillTriangle(32, 31, 58, 2, 79, 31, 6)
    最後產生的山 = sprites.create(山圖, SpriteKind.山脈)
    最後產生的山.setFlag(SpriteFlag.Ghost, true)
    最後產生的山.setFlag(SpriteFlag.AutoDestroy, true)
    最後產生的山.bottom = 120
    最後產生的山.left = 左邊x
    最後產生的山.z = -15
}

function 建立視差背景() {
    scene.setBackgroundColor(9)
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
}

function 播放記憶序列() {
    輪到玩家 = false
    for (let s of sprites.allOfKind(SpriteKind.符號)) { s.destroy() }
    let 起始X = 80 - Math.idiv((密碼序列.length - 1) * 18, 2)
    for (let i = 0; i < 密碼序列.length; i++) {
        let 圖示 = sprites.create(圖片清單[密碼序列[i]], SpriteKind.符號)
        圖示.setPosition(起始X + i * 18, 35)
        music.playTone(音效清單[密碼序列[i]], music.beat(BeatFraction.Half))
        pause(250)
    }
    pause(500)
    for (let s of sprites.allOfKind(SpriteKind.符號)) { s.destroy() }
    目前索引 = 0
    輪到玩家 = true
}

function 處理踩頭碰撞(玩家: Sprite, 怪物: Sprite) {
    if (玩家.vy > 0 || 玩家.y < 怪物.top) {
        怪物.destroy(effects.ashes, 200)
        玩家.vy = -70
        info.changeScoreBy(3)
        music.powerUp.play()
    } else {
        info.changeLifeBy(-1)
        觸發無敵保護(800)
    }
}

function 處理BOSS受傷(魔王: Sprite) {
    BOSS血量 += -1
    info.changeScoreBy(5)
    if (BOSS血量 <= 0) {
        魔王.destroy(effects.confetti, 500)
        info.changeScoreBy(100)
        主角.say("奪回星核皇冠!", 1500)
        pause(1000)
        game.setGameOverEffect(true, effects.confetti)
        game.gameOver(true)
    } else if (BOSS血量 <= Math.idiv(目標_魔王血量, 2) && !BOSS狂暴) {
        BOSS狂暴 = true
        魔王.say("我生氣了!", 1000)
        魔王.startEffect(effects.fire)
        魔王.vy = -60
    }
}

// ============================================================
// 八大章節啟動函式（直接組合上面的萬用函式！）
// ============================================================
function 進入下一章() {
    章節模式 = "過場"
    目前章節 += 1
    任務完成數 = 0
    清除場上角色()
    if (目前章節 > 8) {
        game.setGameOverEffect(true, effects.confetti)
        game.gameOver(true)
        return
    }
    music.powerUp.play()
    game.splash("第 " + 目前章節 + " 章")
    game.showLongText(章節劇情[目前章節 - 1], DialogLayout.Bottom)

    if (目前章節 == 1) { 進入第一章_上帝視角() }
    else if (目前章節 == 2) { 進入第二章_記憶解謎() }
    else if (目前章節 == 3) { 進入第三章_縱向捲軸() }
    else if (目前章節 == 4) { 進入第四章_橫向飛行() }
    else if (目前章節 == 5) { 進入第五章_恐龍跑酷() }
    else if (目前章節 == 6) { 進入第六章_F1賽車() }
    else if (目前章節 == 7) { 進入第七章_接寶物() }
    else if (目前章節 == 8) { 進入第八章_平台魔王() }
}

function 進入第一章_上帝視角() {
    章節模式 = "上帝視角"
    scene.setBackgroundColor(11)
    產生四向主角(圖_冒險家, 100)
}

function 進入第二章_記憶解謎() {
    章節模式 = "記憶解謎"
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

function 進入第三章_縱向捲軸() {
    章節模式 = "縱向射擊"
    scene.setBackgroundColor(15)
    effects.starField.startScreenEffect()
    產生四向主角(圖_冒險家, 110)
    主角.setPosition(80, 105)
}

function 進入第四章_橫向飛行() {
    章節模式 = "橫向飛行"
    建立視差背景()
    產生飛行主角(200)
    info.startCountdown(目標_飛行秒數)
}

function 建立平台(x: number, y: number, 寬: number) {
    let pImg = image.create(寬, 8); pImg.fill(13)
    let p = sprites.create(pImg, SpriteKind.平台)
    p.setPosition(x, y); p.z = -1
}

function 建立塔樓守衛(x: number, y: number) {
    let 怪 = sprites.create(img`
        . . . . . f f f f f f . . . . .
        . . . f f 7 7 7 7 7 7 f f . . .
        . . f 7 7 7 7 7 7 7 7 7 7 f . .
        . f 7 7 7 7 7 7 7 7 7 7 7 7 f .
        . f 7 7 2 2 7 7 7 7 2 2 7 7 f .
        . f 7 7 2 1 7 7 7 7 1 2 7 7 f .
        . f 7 7 7 7 7 7 7 7 7 7 7 7 f .
        . f 7 7 7 7 2 2 2 2 7 7 7 7 f .
        . . f 7 7 2 1 1 1 1 2 7 7 f . .
        . . f 7 7 7 7 7 7 7 7 7 7 f . .
        . . . f 7 7 7 7 7 7 7 7 f . . .
        . . . . f 7 7 f f 7 7 f . . . .
        . . . . f 7 7 f f 7 7 f . . . .
        . . . f f f f . . f f f f . . .
        . . . . . . . . . . . . . . . .
        . . . . . . . . . . . . . . . .
    `, SpriteKind.撞撞怪)
    怪.setPosition(x, y)
    怪.vx = -35
}

function 進入第五章_恐龍跑酷() {
    章節模式 = "恐龍跑酷"
    scene.setBackgroundColor(13)
    let 地板圖 = image.create(160, 15)
    地板圖.fill(14)
    let 地板 = sprites.create(地板圖, SpriteKind.背景層)
    地板.setPosition(80, 113)
    地板.z = -5
    for (let cx of [45, 115]) {
        let 雲 = sprites.create(img`
            . . 1 1 1 1 . .
            1 1 1 1 1 1 1 1
            . 1 1 1 1 1 1 .
        `, SpriteKind.背景層)
        雲.setFlag(SpriteFlag.Ghost, true); 雲.setFlag(SpriteFlag.AutoDestroy, true)
        雲.setPosition(cx, randint(15, 42)); 雲.vx = -22; 雲.z = -10
    }
    主角.setImage(圖_冒險家)
    主角.setPosition(24, 95)
    主角.bottom = 105
    主角.ay = 0
    主角.vy = 0
    主角.setStayInScreen(true)
}

function 進入第六章_F1賽車() {
    章節模式 = "F1賽車"
    賽車速度 = 110
    賽道距離 = 0
    賽道對手 = []
    主角.setImage(img`
        . . . . . . 1 1 1 1 . . . . . .
        . . . . . 1 2 2 2 2 1 . . . . .
        . . . . . 1 2 d d 2 1 . . . . .
        . . . f f 1 2 2 2 2 1 f f . . .
        . . f f f 2 2 1 1 2 2 f f f . .
        . . f f f 2 2 1 1 2 2 f f f . .
        . . . f f 1 2 2 2 2 1 f f . . .
        . . . . 1 1 2 2 2 2 1 1 . . . .
        . . f f 1 1 1 2 2 1 1 1 f f . .
        . f f f f 1 1 1 1 1 1 f f f f .
        . f f f f 2 2 1 1 2 2 f f f f .
        . f f f f 2 2 1 1 2 2 f f f f .
        . f f f f 1 1 2 2 1 1 f f f f .
        . . f f . . 1 2 2 1 . . f f . .
        . . . . . . 1 1 1 1 . . . . . .
        . . . . . . . . . . . . . . . .
    `)
    主角.setPosition(80, 104)
    主角.setStayInScreen(true)
    主角.ay = 0
    主角.vy = 0
    主角.z = 10
    controller.moveSprite(主角, 110, 0)
}

function 進入第七章_接寶物() {
    章節模式 = "接寶物"
    scene.setBackgroundColor(12)
    主角.setImage(圖_冒險家)
    主角.setPosition(80, 108)
    主角.setStayInScreen(true)
    主角.ay = 0
    主角.vy = 0
    controller.moveSprite(主角, 130, 0)
}

function 進入第八章_平台魔王() {
    章節模式 = "橫向平台"
    scene.setBackgroundColor(15)
    BOSS血量 = 目標_魔王血量
    BOSS狂暴 = false
    產生平台主角()

    // 地面地板 + 1F ~ 7F 攀登高塔平台
    建立平台(80, 116, 160)
    建立平台(55, 82, 50)
    建立平台(110, 50, 52)
    建立平台(48, 18, 52)
    建立平台(108, -14, 54)
    建立平台(48, -46, 52)
    建立平台(108, -78, 54)
    建立平台(48, -110, 52)
    // 塔頂魔王競技場
    建立平台(80, -142, 150)

    // 塔樓守衛（可踩頭或射擊）
    建立塔樓守衛(105, 38)
    建立塔樓守衛(100, -26)
    建立塔樓守衛(100, -90)

    // 塔頂星核大魔王
    let 大魔王 = sprites.create(img`
        . . 5 5 . . . . . . . . 5 5 . .
        . 5 4 5 5 . f f f f . 5 5 4 5 .
        . . . 5 f f 2 2 2 2 f f 5 . . .
        . . . f 2 2 2 2 2 2 2 2 f . . .
        . . f 2 2 5 2 2 2 2 5 2 2 f . .
        . f 2 2 2 2 2 2 2 2 2 2 2 2 f .
        . f 2 2 1 1 2 2 2 2 1 1 2 2 f .
        . f 2 2 1 5 2 2 2 2 5 1 2 2 f .
        . f 2 2 2 2 2 2 2 2 2 2 2 2 f .
        . . f 2 2 4 4 4 4 4 4 2 2 f . .
        . . f 2 2 4 1 4 4 1 4 2 2 f . .
        . . . f 2 2 4 4 4 4 2 2 f . . .
        . . . . f 2 2 2 2 2 2 f . . . .
        . . . f 2 2 f . . f 2 2 f . . .
        . . f 2 2 f . . . . f 2 2 f . .
        . . . . . . . . . . . . . . . .
    `, SpriteKind.BOSS)
    大魔王.setPosition(132, -172)
    大魔王.vy = 30
}

// ============================================================
// 按鍵與事件總控
// ============================================================
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    if (章節模式 == "縱向射擊") {
        發射子彈(0, -140)
    } else if (章節模式 == "記憶解謎" && 輪到玩家) {
        let 位置 = 游標X + 游標Y * 3
        if (位置 == 密碼序列[目前索引]) {
            let 起始X = 80 - Math.idiv((密碼序列.length - 1) * 18, 2)
            let 圖示 = sprites.create(圖片清單[位置], SpriteKind.符號)
            圖示.setPosition(起始X + 目前索引 * 18, 35)
            music.playTone(音效清單[位置], music.beat(BeatFraction.Quarter))
            目前索引 += 1
            if (目前索引 >= 密碼序列.length) {
                if (密碼序列.length >= 目標_密碼長度) {
                    pause(300)
                    game.splash("神殿解鎖!")
                    進入下一章()
                } else {
                    info.changeScoreBy(5)
                    music.baDing.play()
                    pause(400)
                    密碼序列.push(randint(0, 5))
                    播放記憶序列()
                }
            }
        } else {
            info.changeLifeBy(-1)
            music.powerDown.play()
            pause(400)
            播放記憶序列()
        }
    } else if (章節模式 == "橫向飛行") {
        主角.vy = -90
    } else if (章節模式 == "恐龍跑酷") {
        if (主角.bottom >= 105) {
            主角.vy = -145; 主角.ay = 420; music.jumpUp.play()
        } else if (主角.top > 18) {
            主角.vy = Math.max(-195, 主角.vy - 55)
            主角.startEffect(effects.trail, 150)
        }
    } else if (章節模式 == "橫向平台") {
        發射子彈(面向右 ? 150 : -150, 0)
    }
})

controller.up.onEvent(ControllerButtonEvent.Pressed, function () {
    if (章節模式 == "記憶解謎") {
        游標Y = Math.max(0, 游標Y - 1); 游標精靈.setPosition(60 + 20 * 游標X, 90 + 18 * 游標Y)
    } else if (章節模式 == "恐龍跑酷") {
        if (主角.bottom >= 105) {
            主角.vy = -145; 主角.ay = 420; music.jumpUp.play()
        } else if (主角.top > 18) {
            主角.vy = Math.max(-195, 主角.vy - 55)
            主角.startEffect(effects.trail, 150)
        }
    } else if (章節模式 == "橫向平台") {
        if (主角.vy == 0) { 主角.vy = -125; 可二段跳 = true }
        else if (可二段跳) { 主角.vy = -120; 可二段跳 = false; 主角.startEffect(effects.trail, 300) }
    }
})

controller.down.onEvent(ControllerButtonEvent.Pressed, function () {
    if (章節模式 == "記憶解謎") {
        游標Y = Math.min(1, 游標Y + 1); 游標精靈.setPosition(60 + 20 * 游標X, 90 + 18 * 游標Y)
    } else if (章節模式 == "恐龍跑酷") {
        if (主角.bottom < 105) { 主角.vy = 140 }
    }
})

controller.left.onEvent(ControllerButtonEvent.Pressed, function () {
    面向右 = false
    if (章節模式 == "記憶解謎") {
        游標X = Math.max(0, 游標X - 1); 游標精靈.setPosition(60 + 20 * 游標X, 90 + 18 * 游標Y)
    }
})

controller.right.onEvent(ControllerButtonEvent.Pressed, function () {
    面向右 = true
    if (章節模式 == "記憶解謎") {
        游標X = Math.min(2, 游標X + 1); 游標精靈.setPosition(60 + 20 * 游標X, 90 + 18 * 游標Y)
    }
})

controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    if (除錯模式) { 進入下一章() }
})

// ---------- 碰撞處理 ----------
sprites.onOverlap(SpriteKind.Player, SpriteKind.Food, function (s, o) {
    info.changeScoreBy(2); 任務完成數 += 2; o.destroy(); music.baDing.play()
    if (章節模式 == "上帝視角" && 任務完成數 >= 目標_收集分數) { 進入下一章() }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.高分食物, function (s, o) {
    info.changeScoreBy(10); 任務完成數 += 10; o.destroy(); music.baDing.play()
    if (章節模式 == "上帝視角" && 任務完成數 >= 目標_收集分數) { 進入下一章() }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (s, o) {
    o.destroy(effects.disintegrate, 200)
    info.changeLifeBy(-1)
    scene.cameraShake(4, 300)
    if (章節模式 == "上帝視角") {
        info.changeScoreBy(5); 任務完成數 += 5
        if (任務完成數 >= 目標_收集分數) { 進入下一章() }
    }
})

sprites.onOverlap(SpriteKind.Projectile, SpriteKind.Enemy, function (s, o) {
    if (章節模式 == "橫向飛行") { return }
    s.destroy(); o.destroy(effects.disintegrate, 200); info.changeScoreBy(2)
    if (章節模式 == "縱向射擊") {
        let 寶 = sprites.create(img`
            . 5 5 .
            5 4 4 5
            5 4 4 5
            . 5 5 .
        `, SpriteKind.寶石)
        寶.setPosition(o.x, o.y)
        寶.setVelocity(randint(-40, 40), -20)
        寶.ay = 30
        寶.setBounceOnWall(true)
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.寶石, function (s, o) {
    o.destroy(); info.changeScoreBy(5); 任務完成數 += 1; music.baDing.play()
    if (章節模式 == "縱向射擊" && 任務完成數 >= 目標_星辰寶石) { 進入下一章() }
    else if (章節模式 == "接寶物" && 任務完成數 >= 目標_接寶物數) { 進入下一章() }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Projectile, function (s, o) {
    if (章節模式 == "橫向飛行") {
        info.changeLifeBy(-1); o.destroy(); 觸發無敵保護(800)
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.撞撞怪, function (s, o) {
    處理踩頭碰撞(s, o)
})

sprites.onOverlap(SpriteKind.Projectile, SpriteKind.BOSS, function (s, o) {
    s.destroy()
    處理BOSS受傷(o)
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.BOSS, function (s, o) {
    info.changeLifeBy(-1)
    觸發無敵保護(800)
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.平台, function (s, o) {
    if (s.vy >= 0 && s.bottom <= o.top + 8) {
        s.bottom = o.top; s.vy = 0; 可二段跳 = true
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.障礙物, function (s, o) {
    info.changeLifeBy(-1)
    o.destroy()
    scene.cameraShake(4, 200)
    觸發無敵保護(600)
})

sprites.onDestroyed(SpriteKind.障礙物, function (o) {
    if (章節模式 == "恐龍跑酷") {
        info.changeScoreBy(2)
        任務完成數 += 1
        if (任務完成數 >= 目標_跑酷障礙) { 進入下一章() }
    }
})

info.onCountdownEnd(function () {
    if (章節模式 == "橫向飛行") { 進入下一章() }
})

// ---------- 定時與每幀更新 ----------
game.onUpdateInterval(1500, function () {
    if (章節模式 == "上帝視角") {
        隨機生道具(20)
        從側邊生怪(60, 0)
    } else if (章節模式 == "橫向飛行") {
        let g = randint(0, 3)
        let 上高 = 16 + g * 10
        let 下高 = 54 - g * 10
        let 上圖 = image.create(16, 上高)
        上圖.fillRect(2, 0, 12, 上高, 7)
        上圖.drawRect(2, 0, 12, 上高, 15)
        上圖.fillRect(0, 上高 - 6, 16, 6, 7)
        上圖.drawRect(0, 上高 - 6, 16, 6, 15)
        let 下圖 = image.create(16, 下高)
        下圖.fillRect(2, 0, 12, 下高, 7)
        下圖.drawRect(2, 0, 12, 下高, 15)
        下圖.fillRect(0, 0, 16, 6, 7)
        下圖.drawRect(0, 0, 16, 6, 15)
        let 上 = sprites.createProjectileFromSide(上圖, -45, 0); 上.top = 0
        let 下 = sprites.createProjectileFromSide(下圖, -45, 0); 下.bottom = 120
        let 縫隙金幣 = sprites.createProjectileFromSide(img`
            . . . . . 5 5 5 5 5 . . . . . .
            . . . 5 5 4 4 4 4 4 5 5 . . . .
            . . 5 4 4 5 5 5 5 5 4 4 5 . . .
            . 5 4 5 5 5 1 1 5 5 5 4 4 5 . .
            . 5 4 5 5 1 4 4 1 5 5 4 4 5 . .
            5 4 5 5 5 1 4 4 1 5 5 5 4 4 5 .
            5 4 5 5 5 1 4 4 1 5 5 5 4 4 5 .
            5 4 5 5 5 1 4 4 1 5 5 5 4 4 5 .
            . 5 4 5 5 1 4 4 1 5 5 4 4 5 . .
            . 5 4 5 5 5 1 1 5 5 5 4 4 5 . .
            . . 5 4 4 5 5 5 5 5 4 4 5 . . .
            . . . 5 5 4 4 4 4 4 5 5 . . . .
            . . . . . 5 5 5 5 5 . . . . . .
            . . . . . . . . . . . . . . . .
            . . . . . . . . . . . . . . . .
            . . . . . . . . . . . . . . . .
        `, -45, 0)
        縫隙金幣.setKind(SpriteKind.寶石)
        縫隙金幣.y = 上高 + 25
        let 飛鳥 = sprites.createProjectileFromSide(img`
            . . . . . . . . . . . . . . . .
            . . . . . . 4 4 4 4 . . . . . .
            . . . . 4 4 4 4 4 4 4 . . . . .
            . . . 4 4 4 1 1 4 4 2 2 . . . .
            . . 4 4 4 4 1 f 4 4 2 2 2 . . .
            . . . . 4 4 4 4 4 4 4 . . . . .
            . . . 4 4 5 5 4 4 4 . . . . . .
            . 4 4 5 5 5 5 5 4 4 4 4 . . . .
            4 4 5 5 5 5 5 4 4 4 4 4 4 . . .
            . . 4 4 4 4 4 4 4 4 4 . . . . .
            . . . . 4 4 4 4 4 . . . . . . .
            . . . . . . 2 . 2 . . . . . . .
            . . . . . 2 2 . 2 2 . . . . . .
            . . . . . . . . . . . . . . . .
            . . . . . . . . . . . . . . . .
            . . . . . . . . . . . . . . . .
        `, -60, 0)
        飛鳥.setKind(SpriteKind.Enemy)
        飛鳥.y = randint(25, 95)
    } else if (章節模式 == "恐龍跑酷") {
        if (randint(0, 1) == 0) {
            let 仙人掌 = sprites.createProjectileFromSide(img`
                . . . . . . 7 7 7 7 . . . . . .
                . . . . . 7 7 6 7 7 7 . . . . .
                . . . . . 7 7 6 7 7 7 . . . . .
                . 7 7 . . 7 7 6 7 7 7 . . 7 7 .
                7 7 6 7 . 7 7 6 7 7 7 . 7 6 7 7
                7 7 6 7 . 7 7 6 7 7 7 . 7 6 7 7
                7 7 6 7 7 7 7 6 7 7 7 7 7 6 7 7
                . 7 7 6 7 7 7 6 7 7 7 7 7 6 7 .
                . . 7 7 7 7 7 6 7 7 7 7 7 7 . .
                . . . . . 7 7 6 7 7 7 . . . . .
                . . . . . 7 7 6 7 7 7 . . . . .
                . . . . . 7 7 6 7 7 7 . . . . .
                . . . . . 7 7 6 7 7 7 . . . . .
                . . . . . 7 7 6 7 7 7 . . . . .
                . . . . . 7 7 6 7 7 7 . . . . .
                . . . . . 7 7 6 7 7 7 . . . . .
            `, -100, 0)
            仙人掌.setKind(SpriteKind.障礙物)
            仙人掌.bottom = 105
        } else {
            let 翼龍 = sprites.createProjectileFromSide(img`
                . . . . . . . . . . . . . . . .
                . . . . . 2 2 2 . . . . . . . .
                . . . . 2 2 4 2 2 . . . . . . .
                . 2 2 2 2 2 2 2 2 2 . . . . . .
                2 2 4 1 2 2 2 2 2 2 2 . . . . .
                . . . . 2 2 2 2 2 2 2 2 2 . . .
                . . . . . . 2 2 2 2 2 2 2 2 2 .
                . . . . . . . 2 2 2 2 2 2 . . .
                . . . . . . 2 2 4 2 2 . . . . .
                . . . . . 2 2 4 4 2 . . . . . .
                . . . . 2 2 4 2 . . . . . . . .
                . . . . . . . . . . . . . . . .
                . . . . . . . . . . . . . . . .
                . . . . . . . . . . . . . . . .
                . . . . . . . . . . . . . . . .
                . . . . . . . . . . . . . . . .
            `, -110, 0)
            翼龍.setKind(SpriteKind.障礙物)
            翼龍.y = randint(0, 1) == 0 ? 82 : 95
        }
    } else if (章節模式 == "F1賽車") {
        let 對手 = sprites.create(img`
            . . . . . . 8 8 8 8 . . . . . .
            . . . . . 8 8 5 5 8 8 . . . . .
            . . . f f 8 8 8 8 8 8 f f . . .
            . . f f f 8 8 1 1 8 8 f f f . .
            . . f f f 5 8 8 8 8 5 f f f . .
            . . . f f 8 8 8 8 8 8 f f . . .
            . . . . 8 8 8 8 8 8 8 8 . . . .
            . . f f 8 8 8 5 5 8 8 8 f f . .
            . f f f f 8 8 8 8 8 8 f f f f .
            . f f f f 5 8 8 8 8 5 f f f f .
            . f f f f 8 8 8 8 8 8 f f f f .
            . . f f . . 8 8 8 8 . . f f . .
            . . . . . . 8 8 8 8 . . . . . .
            . . . . . . . . . . . . . . . .
            . . . . . . . . . . . . . . . .
            . . . . . . . . . . . . . . . .
        `, SpriteKind.Enemy)
        對手.setPosition(80, 53)
        對手.z = 8
        賽道對手.push({ 車: 對手, 車道: [-0.6, 0, 0.6]._pickRandom(), 進度: 0.04 })
    } else if (章節模式 == "橫向平台" && BOSS狂暴) {
        for (let b of sprites.allOfKind(SpriteKind.BOSS)) {
            let 火球 = sprites.createProjectileFromSprite(img`
                . 2 2 .
                2 4 4 2
                . 2 2 .
            `, b, -70, randint(-20, 20))
            火球.setKind(SpriteKind.Enemy)
        }
    }
})

game.onUpdateInterval(600, function () {
    if (章節模式 == "縱向射擊") {
        let 隕石 = sprites.createProjectileFromSide(隕石陣列._pickRandom(), 0, 75)
        隕石.setKind(SpriteKind.Enemy)
        隕石.x = randint(10, 150)
    } else if (章節模式 == "橫向飛行" || 章節模式 == "恐龍跑酷") {
        let 雲 = sprites.createProjectileFromSide(img`
            . . 1 1 1 1 . .
            1 1 1 1 1 1 1 1
            . 1 1 1 1 1 1 .
        `, 章節模式 == "恐龍跑酷" ? -22 : -8, 0)
        雲.setFlag(SpriteFlag.Ghost, true); 雲.z = -10
        雲.y = randint(10, 章節模式 == "恐龍跑酷" ? 45 : 60)
    } else if (章節模式 == "接寶物") {
        if (randint(1, 100) <= 75) {
            let 掉落寶 = sprites.createProjectileFromSide(img`
                . . . . . 5 5 5 5 5 . . . . . .
                . . . 5 5 4 4 4 4 4 5 5 . . . .
                . . 5 4 4 5 5 5 5 5 4 4 5 . . .
                . 5 4 5 5 5 1 1 5 5 5 4 4 5 . .
                . 5 4 5 5 1 4 4 1 5 5 4 4 5 . .
                5 4 5 5 5 1 4 4 1 5 5 5 4 4 5 .
                5 4 5 5 5 1 4 4 1 5 5 5 4 4 5 .
                5 4 5 5 5 1 4 4 1 5 5 5 4 4 5 .
                . 5 4 5 5 1 4 4 1 5 5 4 4 5 . .
                . 5 4 5 5 5 1 1 5 5 5 4 4 5 . .
                . . 5 4 4 5 5 5 5 5 4 4 5 . . .
                . . . 5 5 4 4 4 4 4 5 5 . . . .
                . . . . . 5 5 5 5 5 . . . . . .
                . . . . . . . . . . . . . . . .
                . . . . . . . . . . . . . . . .
                . . . . . . . . . . . . . . . .
            `, 0, randint(60, 95))
            掉落寶.setKind(SpriteKind.寶石)
            掉落寶.x = randint(12, 148)
        } else {
            let 炸彈 = sprites.createProjectileFromSide(img`
                . . . . . . . . . 4 2 . . . . .
                . . . . . . . . 4 5 4 . . . . .
                . . . . . . . 4 . . . . . . . .
                . . . . . . 1 1 1 . . . . . . .
                . . . . . f f f f f . . . . . .
                . . . . f f f f f f f . . . . .
                . . . f f 1 1 f f f f f . . . .
                . . f f f 1 f f f f f f f . . .
                . . f f f f f f 2 2 f f f . . .
                . . f f f f f f 2 2 f f f . . .
                . . f f f f f f f f f f f . . .
                . . . f f f f f f f f f . . . .
                . . . . f f f f f f f . . . . .
                . . . . . f f f f f . . . . . .
                . . . . . . . . . . . . . . . .
                . . . . . . . . . . . . . . . .
            `, 0, randint(70, 105))
            炸彈.setKind(SpriteKind.Enemy)
            炸彈.x = randint(12, 148)
        }
    }
})

game.onUpdateInterval(200, function () {
    if (章節模式 == "橫向飛行") {
        for (let m of sprites.allOfKind(SpriteKind.山脈)) { m.x += -1 }
        if (最後產生的山 && 最後產生的山.right < 160) { 放置山脈(最後產生的山.right) }
    }
})

game.onUpdate(function () {
    if (章節模式 == "橫向飛行") {
        主角.vy = Math.constrain(主角.vy, -90, 90)
        for (let 鳥 of sprites.allOfKind(SpriteKind.Enemy)) {
            鳥.vy = Math.sin(game.runtime() / 180 + 鳥.x / 18) * 35
        }
    } else if (章節模式 == "恐龍跑酷") {
        if (主角.bottom >= 105) {
            主角.bottom = 105
            主角.vy = 0
            主角.ay = 0
        }
    } else if (章節模式 == "F1賽車") {
        if (controller.up.isPressed() || controller.A.isPressed()) {
            賽車速度 = Math.min(220, 賽車速度 + 3)
        } else if (controller.down.isPressed()) {
            賽車速度 = Math.max(40, 賽車速度 - 5)
        } else {
            賽車速度 = Math.max(95, 賽車速度 - 1)
        }
        if (主角.x < 26) { 主角.x = 26 } else if (主角.x > 134) { 主角.x = 134 }
        賽道距離 = (賽道距離 + 賽車速度 / 60) % 24
        任務完成數 += 賽車速度 / 60
        if (任務完成數 >= 目標_賽道距離) {
            game.splash("衝過終點線!")
            進入下一章()
            return
        }

        let bg = scene.backgroundImage()
        bg.fillRect(0, 0, 160, 50, 9)
        bg.fillTriangle(14, 50, 38, 32, 62, 50, 6)
        bg.fillTriangle(98, 50, 126, 26, 152, 50, 6)
        let 剩餘 = Math.max(0, Math.round(目標_賽道距離 - 任務完成數))
        bg.fillRect(50, 2, 60, 17, 15)
        bg.print(剩餘 + "m", 62, 4, 1)
        bg.fillRect(54, 14, 52, 3, 11)
        bg.fillRect(54, 14, Math.min(52, Math.idiv(任務完成數 * 52, 目標_賽道距離)), 3, 5)
        for (let y = 50; y < 120; y++) {
            let t = (y - 50) / 70
            let 條紋 = Math.floor((賽道距離 + 60 / (t + 0.2)) / 12) % 2 == 0
            let 半寬 = Math.idiv(6 + t * 52, 1)
            let 左邊 = 80 - 半寬
            let 右邊 = 80 + 半寬
            bg.drawLine(0, y, 左邊, y, 條紋 ? 7 : 6)
            bg.drawLine(右邊, y, 159, y, 條紋 ? 7 : 6)
            bg.drawLine(左邊 - 2, y, 左邊, y, 條紋 ? 2 : 1)
            bg.drawLine(右邊, y, 右邊 + 2, y, 條紋 ? 2 : 1)
            bg.drawLine(左邊 + 1, y, 右邊 - 1, y, 11)
            if (條紋 && t > 0.08) {
                bg.drawLine(79, y, 81, y, 1)
            }
        }

        let 存活對手: { 車: Sprite, 車道: number, 進度: number }[] = []
        let 場上敵車 = sprites.allOfKind(SpriteKind.Enemy)
        for (let d of 賽道對手) {
            if (場上敵車.indexOf(d.車) < 0) { continue }
            d.進度 += Math.max(0.003, (賽車速度 - 55) * 0.00016)
            if (d.進度 >= 1.05) {
                d.車.destroy()
                info.changeScoreBy(5)
            } else {
                let t = d.進度
                let 半寬 = Math.idiv(6 + t * 52, 1)
                d.車.setPosition(80 + Math.idiv(d.車道 * 半寬 * 0.72, 1), 50 + Math.idiv(t * 70, 1))
                存活對手.push(d)
            }
        }
        賽道對手 = 存活對手
    } else if (章節模式 == "橫向平台") {
        if (主角.x < 8) { 主角.x = 8 } else if (主角.x > 152) { 主角.x = 152 }
        if (主角.bottom >= 112) { 主角.bottom = 112; 主角.vy = 0; 可二段跳 = true }
        for (let z of sprites.allOfKind(SpriteKind.撞撞怪)) {
            if (z.left <= 15) { z.vx = 35 } else if (z.right >= 145) { z.vx = -35 }
        }
        for (let b of sprites.allOfKind(SpriteKind.BOSS)) {
            if (b.top <= -205) { b.vy = BOSS狂暴 ? 60 : 30 }
            else if (b.bottom >= -146) { b.vy = BOSS狂暴 ? -60 : -30 }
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
主角 = sprites.create(圖_冒險家, SpriteKind.Player)
info.setScore(0)
info.setLife(5)
目前章節 = 0
進入下一章()
