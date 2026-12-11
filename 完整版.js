// ============================================================
// 《奇幻大冒險 — 11 合 1 豪華強化版》
// 全選複製，貼到 MakeCode Arcade 的「JavaScript」分頁即可遊玩！
// 操作：方向鍵移動、A 鍵動作（衝刺/射擊/作答/拍翅/噴火/跳躍/二段跳/蹬牆）
// 想測試關卡：把下方「除錯模式」改成 true，按 B 鍵可跳下一關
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
    export const 撞撞怪 = SpriteKind.create()
    export const 飛行怪 = SpriteKind.create()
    export const 平台 = SpriteKind.create()
    export const 終點 = SpriteKind.create()
    export const 雷射 = SpriteKind.create()
}

// ---------- 全域變數 ----------
let 除錯模式 = false
let 遊戲模式 = ""
let 目前關卡 = 0
let 關卡進度 = 0
let 轉場中 = false
let 無敵中 = false
let 基礎速度 = 100
let 衝刺冷卻 = 0
let 下次射擊 = 0
let 下次障礙時間 = 0
let 可二段跳 = false
let 空中 = false
let 最後落地時間 = -1000
let 最後貼牆時間 = -1000
let 主角: Sprite = null

// 記憶關卡（第 6 關）
let 密碼序列: number[] = []
let 精靈清單: Sprite[] = []
let 游標精靈: Sprite = null
let 游標X = 0
let 游標Y = 0
let 目前索引 = 0
let 輪到玩家 = false

// 熱氣球關卡（第 8 關）
let 最後遠山: Sprite = null
let 最後近山: Sprite = null

// ---------- 11 段冒險劇情 ----------
let 關卡名稱 = [
    "草地探索", "櫻桃林", "塔可營地", "星際航道", "寶石流星", "神殿密碼鎖",
    "飛天翅膀", "熱氣球乘風", "極速彈簧靴", "壁虎攀牆", "魔王城終局"
]
let 故事清單 = [
    "魔王偷走了黃金皇冠逃往天空之城！閃過史萊姆和刺球，收集 5 顆能量草莓出發吧！（A 鍵可以衝刺）",
    "暴風雪快來了！在 20 秒內吃光 6 顆櫻桃補充體力，小心滾動的雪球！（A 鍵衝刺）",
    "遇見了公主！幫她收集補給拿滿 25 分：草莓 +3、塔可 +8，紫色毒藥瓶千萬別碰！",
    "發動紅色飛船升空！按 A 鍵發射雷射，擊碎 8 顆隕石衝出包圍！",
    "隕石炸成寶石雨！左右移動籃子：紅寶石 +1、紫寶石 +2，湊滿 5 點過關，小心黑炸彈！",
    "神殿大門被圖騰鎖住了！先記住 3 個圖案的順序，再用方向鍵移動框框、按 A 鍵依序選出來！",
    "主角裝上飛天翅膀！按 A 鍵拍動雙翼，穿過 4 座巨木樹幹峽谷！",
    "翅膀電力耗盡，快跳上熱氣球！按住 A 噴火上升、放開下降，撐過 10 秒，順手撈金幣！",
    "降落狂風草原！穿上極速彈簧靴，按 A 鍵跳過 5 個障礙物衝向魔王城！",
    "戴上壁虎手套！貼牆會慢慢滑下，貼牆時按 A 可以蹬牆跳，吃到頂端的終點之星！",
    "覺醒完美二段跳！踩扁撞撞怪、閃避飛行怪，奪回終點的黃金皇冠！"
]
let 花色 = [2, 5, 1, 3]

// ---------- 像素素材 ----------
let 圖_主角 = img`
    . . . . f f f f . . . .
    . . f f 2 2 2 2 f f . .
    . f 2 2 2 2 2 2 2 2 f .
    . . f f f f f f f f . .
    . . f d d d d d d f . .
    . . f d f d d f d f . .
    . . f d d d d d d f . .
    . . . f d 2 2 d f . . .
    . . f 8 8 8 8 8 8 f . .
    . f d f 8 5 5 8 f d f .
    . . . f 8 8 8 8 f . . .
    . . . f 8 f f 8 f . . .
    . . . f e f f e f . . .
    . . f e e f f e e f . .
`
let 圖_翅膀上 = img`
    . . . . . . f f f f . . . . . .
    . 1 1 . . f 2 2 2 2 f . . 1 1 .
    1 1 1 1 f 2 2 2 2 2 2 f 1 1 1 1
    1 1 1 1 f f f f f f f f 1 1 1 1
    . 1 1 1 f d d d d d d f 1 1 1 .
    . . 1 1 f d f d d f d f 1 1 . .
    . . . . f d d d d d d f . . . .
    . . . . . f 8 8 8 8 f . . . . .
    . . . . f 8 8 5 5 8 8 f . . . .
    . . . . f 8 8 8 8 8 8 f . . . .
    . . . . . f e f f e f . . . . .
    . . . . . f e f f e f . . . . .
`
let 圖_翅膀下 = img`
    . . . . . . f f f f . . . . . .
    . . . . . f 2 2 2 2 f . . . . .
    . . . . f 2 2 2 2 2 2 f . . . .
    . . . . f f f f f f f f . . . .
    1 . . . f d d d d d d f . . . 1
    1 1 . . f d f d d f d f . . 1 1
    1 1 1 . f d d d d d d f . 1 1 1
    1 1 1 1 f 8 8 8 8 8 8 f 1 1 1 1
    . 1 1 . f 8 8 5 5 8 8 f . 1 1 .
    . . . . f 8 8 8 8 8 8 f . . . .
    . . . . . f e f f e f . . . . .
    . . . . . f e f f e f . . . . .
`
let 圖_熱氣球 = img`
    . . . . f f f f f f . . . .
    . . f f 2 2 4 4 2 2 f f . .
    . f 2 2 2 4 4 4 4 2 2 2 f .
    f 2 2 2 4 4 1 1 4 4 2 2 2 f
    f 2 2 4 4 4 1 1 4 4 4 2 2 f
    f 2 2 4 4 4 1 1 4 4 4 2 2 f
    . f 2 2 4 4 1 1 4 4 2 2 f .
    . f 2 2 2 4 4 4 4 2 2 2 f .
    . . f 2 2 2 4 4 2 2 2 f . .
    . . . f f 2 2 2 2 f f . . .
    . . . . . f f f f . . . . .
    . . . . . f . . f . . . . .
    . . . . . f . . f . . . . .
    . . . . f e e e e f . . . .
    . . . . f e d d e f . . . .
    . . . . f e e e e f . . . .
    . . . . . f f f f . . . . .
`
let 圖_草莓 = img`
    . . 7 7 7 7 . .
    . 7 7 7 7 7 7 .
    . 2 2 2 2 2 2 .
    2 2 1 2 2 1 2 2
    2 2 2 2 2 2 2 2
    . 2 2 1 2 2 2 .
    . . 2 2 2 2 . .
    . . . 2 2 . . .
`
let 圖_史萊姆 = img`
    . . 8 8 8 8 . .
    . 8 8 8 8 8 8 .
    8 8 1 f 8 1 f 8
    8 8 8 8 8 8 8 8
    8 9 8 8 8 8 9 8
    . 8 8 8 8 8 8 .
`
let 圖_刺球 = img`
    . . . 2 2 . . .
    2 . 2 2 2 2 . 2
    . 2 2 2 2 2 2 .
    2 2 1 2 2 1 2 2
    2 2 2 2 2 2 2 2
    . 2 f f f f 2 .
    2 . 2 2 2 2 . 2
    . . . 2 2 . . .
`
let 圖_雪球 = img`
    . . 1 1 1 1 . .
    . 1 1 1 1 1 1 .
    1 1 f 1 1 f 1 1
    1 1 1 1 1 1 9 1
    1 1 1 1 1 9 9 1
    . 1 1 1 9 9 9 .
    . . 1 9 9 9 . .
`
let 圖_塔可 = img`
    . . 7 2 7 7 2 7 . .
    . 7 2 7 7 2 7 7 7 .
    5 5 7 7 7 7 7 7 5 5
    5 4 5 5 5 5 5 5 4 5
    . 5 4 5 5 5 5 4 5 .
    . . 5 4 4 4 4 5 . .
`
let 圖_毒藥 = img`
    . . . e e . . .
    . . . 1 1 . . .
    . . 1 a a 1 . .
    . 1 a b a a 1 .
    1 a a a b a a 1
    1 a b a a a a 1
    . 1 a a a a 1 .
    . . 1 1 1 1 . .
`
let 圖_紅寶石 = img`
    . . 2 2 2 2 . .
    . 2 3 3 2 2 2 .
    2 3 1 2 2 2 c 2
    2 2 2 2 2 c c 2
    . 2 2 2 c c 2 .
    . . 2 2 c 2 . .
    . . . 2 2 . . .
`
let 圖_紫寶石 = 圖_紅寶石.clone()
圖_紫寶石.replace(2, 10)
圖_紫寶石.replace(3, 11)
圖_紫寶石.replace(12, 8)
let 圖_炸彈 = img`
    . . . . . 5 . .
    . . . . e . . .
    . . b b b b . .
    . b f f f f b .
    b f 1 f f f f b
    b f f f f f f b
    . b f f f f b .
    . . b b b b . .
`
let 圖_籃子 = img`
    e e e e e e e e e e e e e e
    . e d 4 d 4 d 4 d 4 d 4 e .
    . e 4 d 4 d 4 d 4 d 4 d e .
    . . e d 4 d 4 d 4 d 4 e . .
    . . . e e e e e e e e . . .
`
let 圖_雷射 = img`
    . 5 5 .
    . 1 1 .
    . 1 1 .
    . 5 5 .
    . 4 4 .
`
let 圖_石頭 = img`
    . . . f f f f . . .
    . . f d d d d f . .
    . f d d 1 d d d f .
    f d d d d d d d e f
    f d d d d d d e e f
    f f f f f f f f f f
`
let 圖_仙人掌 = img`
    . . . 7 7 . . .
    . 7 . 7 7 . 7 .
    . 7 . 7 7 . 7 .
    . 7 7 7 7 7 7 .
    . . . 7 7 . . .
    . . . 7 7 . . .
    . . . 7 7 . . .
    . . . 7 6 . . .
`
let 圖_草叢 = img`
    . 7 . 7 .
    7 7 7 7 7
`
let 圖_金幣 = img`
    . . 5 5 . .
    . 5 4 4 5 .
    5 4 5 5 4 5
    5 4 5 5 4 5
    . 5 4 4 5 .
    . . 5 5 . .
`
let 圖_皇冠 = img`
    5 . . . 5 5 . . . 5
    5 5 . 5 5 5 5 . 5 5
    5 5 5 5 5 5 5 5 5 5
    5 5 2 5 5 8 5 5 2 5
    5 5 5 5 5 5 5 5 5 5
    4 4 4 4 4 4 4 4 4 4
`
let 圖_撞撞怪 = img`
    . . . e e e e . . .
    . . e e e e e e . .
    . e e e e e e e e .
    e e 1 1 e e 1 1 e e
    e e 1 f e e 1 f e e
    e e e e e e e e e e
    . . d d d d d d . .
    . f f f . . f f f .
`
let 圖_飛行怪 = img`
    a . . . . . . . . a
    a a . . a a . . a a
    a a a a a a a a a a
    . a a 5 a a 5 a a .
    . . a a a a a a . .
    . . . a 1 1 a . . .
    . . . . a a . . . .
`
let 圖_鳥 = img`
    . . 4 . . . 4 .
    . 4 4 4 . 4 4 4
    5 4 f 4 4 4 4 .
    . 5 4 4 4 4 . .
    . . . 4 4 . . .
`
let 圖_火把1 = img`
    . . 4 . .
    . 4 5 4 .
    . 4 5 4 .
    . . e . .
    . . e . .
    . . e . .
    . . e . .
`
let 圖_火把2 = img`
    . 4 . . .
    . 4 5 4 .
    . 4 5 4 .
    . . e . .
    . . e . .
    . . e . .
    . . e . .
`
// 6 種圖騰（第 6 關）＋ 終點之星（第 10 關）
let 圖_星星 = img`
    . . . . 5 . . . .
    . . . . 5 . . . .
    . . . 5 5 5 . . .
    5 5 5 5 5 5 5 5 5
    . 5 5 5 5 5 5 5 .
    . . 5 5 5 5 5 . .
    . . 5 5 . 5 5 . .
    . 5 5 . . . 5 5 .
`
let 圖_愛心 = img`
    . 2 2 . . . 2 2 .
    2 2 2 2 . 2 2 2 2
    2 3 2 2 2 2 2 2 2
    2 2 2 2 2 2 2 2 2
    . 2 2 2 2 2 2 2 .
    . . 2 2 2 2 2 . .
    . . . 2 2 2 . . .
    . . . . 2 . . . .
`
let 圖_翡翠 = img`
    . . . . 7 . . . .
    . . . 7 7 7 . . .
    . . 7 7 1 7 7 . .
    . 7 7 7 7 7 7 7 .
    . . 7 7 7 7 7 . .
    . . . 7 7 7 . . .
    . . . . 7 . . . .
`
let 圖_月亮 = img`
    . . 1 1 1 1 . . .
    . 1 1 1 . . . . .
    1 1 1 . . . . . .
    1 1 1 . . . . . .
    1 1 1 . . . . . .
    . 1 1 1 . . . 1 .
    . . 1 1 1 1 1 . .
`
let 圖_水滴 = img`
    . . . . 8 . . . .
    . . . 8 8 8 . . .
    . . 8 8 8 8 8 . .
    . 8 8 9 8 8 8 8 .
    8 8 9 8 8 8 8 8 8
    8 8 9 8 8 8 8 8 8
    . 8 8 8 8 8 8 8 .
    . . 8 8 8 8 8 . .
`
let 圖_火焰 = img`
    . . . . 4 . . . .
    . . . 4 4 . . . .
    . . 4 4 4 4 . 4 .
    . 4 4 5 4 4 4 4 .
    4 4 5 5 5 4 4 4 4
    4 4 5 5 5 5 4 4 4
    . 4 4 5 5 5 4 4 .
    . . 4 4 4 4 4 . .
`
let 圖片清單: Image[] = [圖_星星, 圖_愛心, 圖_翡翠, 圖_月亮, 圖_水滴, 圖_火焰]
let 音效清單 = [262, 294, 330, 392, 440, 523]

// 主角各形態（用複製＋換色，不必重畫）
let 圖_彈簧靴主角 = 圖_主角.clone()
圖_彈簧靴主角.replace(2, 7)
圖_彈簧靴主角.replace(14, 5)
let 圖_攀牆主角 = 圖_主角.clone()
圖_攀牆主角.replace(2, 10)
圖_攀牆主角.setPixel(2, 9, 5)
圖_攀牆主角.setPixel(9, 9, 5)

let 拍翅動畫: Image[] = [圖_翅膀下, 圖_翅膀上]
let 隕石陣列: Image[] = []
let 雲圖組: Image[] = []

// ---------- 繪圖小工具 ----------
function 畫圓(g: Image, cx: number, cy: number, r: number, c: number) {
    for (let dy = -r; dy <= r; dy++) {
        let w = Math.round(Math.sqrt(r * r - dy * dy))
        g.fillRect(cx - w, cy + dy, w * 2 + 1, 1, c)
    }
}

function 畫三角(g: Image, cx: number, 頂: number, 半寬: number, 高: number, c: number) {
    for (let r = 0; r < 高; r++) {
        let hw = Math.idiv(半寬 * r, 高)
        g.fillRect(cx - hw, 頂 + r, hw * 2 + 1, 1, c)
    }
}

function 畫山(g: Image, cx: number, 底: number, 半寬: number, 高: number, c: number, 雪: number) {
    畫三角(g, cx, 底 - 高, 半寬, 高, c)
    if (雪 > 0) {
        畫三角(g, cx, 底 - 高, Math.idiv(半寬, 4) + 1, Math.idiv(高, 4) + 1, 雪)
    }
}

function 畫雲(g: Image, cx: number, cy: number, s: number, c: number) {
    let 小 = Math.idiv(s * 3, 4)
    畫圓(g, cx, cy, s, c)
    畫圓(g, cx + s, cy + Math.idiv(s, 3), 小, c)
    畫圓(g, cx - s, cy + Math.idiv(s, 3), 小, c)
    g.fillRect(cx - s, cy + Math.idiv(s, 3), s * 2 + 1, 小, c)
}

function 畫樹(g: Image, x: number, 底: number, 高: number) {
    g.fillRect(x - 1, 底 - Math.idiv(高, 2), 3, Math.idiv(高, 2), 14)
    畫圓(g, x, 底 - 高 + 5, 7, 6)
    畫圓(g, x - 1, 底 - 高 + 4, 6, 7)
}

function 畫松(g: Image, x: number, 底: number, 高: number) {
    g.fillRect(x - 1, 底 - 3, 3, 4, 14)
    for (let i = 0; i < 3; i++) {
        let 頂 = 底 - 高 + i * Math.idiv(高 - 8, 3)
        畫三角(g, x, 頂, 4 + i * 2, Math.idiv(高, 2), 7)
        畫三角(g, x, 頂, 2 + i, 4, 1)
    }
}

function 畫櫻樹(g: Image, x: number, 底: number) {
    g.fillRect(x - 1, 底 - 12, 3, 12, 14)
    畫圓(g, x, 底 - 18, 9, 3)
    畫圓(g, x - 6, 底 - 14, 6, 3)
    畫圓(g, x + 6, 底 - 14, 6, 3)
    for (let i = 0; i < 10; i++) {
        g.setPixel(x + randint(-10, 10), 底 - 18 + randint(-6, 6), 2)
    }
}

function 撒點(g: Image, 數量: number, c: number, y0: number, y1: number) {
    for (let i = 0; i < 數量; i++) {
        g.setPixel(randint(0, 159), randint(y0, y1), c)
    }
}

function 漸層(g: Image, 顏色: number[], 高: number) {
    let 帶 = Math.idiv(高, 顏色.length) + 1
    for (let i = 0; i < 顏色.length; i++) {
        g.fillRect(0, i * 帶, 160, 帶 + 1, 顏色[i])
        if (i > 0) {
            for (let dy = 0; dy < 2; dy++) {
                for (let x = 0; x < 160; x++) {
                    if ((x + dy) % 2 == 0) {
                        g.setPixel(x, i * 帶 + dy, 顏色[i - 1])
                    }
                }
            }
        }
    }
}

function 雲圖(s: number): Image {
    let g = image.create(s * 4 + 2, s * 2 + 4)
    畫雲(g, s * 2 + 1, s + 1, s, 1)
    return g
}

function 樹幹圖(高: number, 缺口在下: boolean): Image {
    let g = image.create(18, 高)
    g.fillRect(1, 0, 16, 高, 14)
    g.fillRect(3, 0, 3, 高, 13)
    g.fillRect(1, 0, 1, 高, 15)
    g.fillRect(16, 0, 1, 高, 15)
    for (let y = 5; y < 高; y += 9) {
        g.fillRect(7 + (y % 5), y, 4, 1, 15)
        g.fillRect(11, y + 3, 3, 1, 15)
    }
    let 帽 = 缺口在下 ? 高 - 6 : 0
    g.fillRect(0, 帽, 18, 6, 7)
    g.fillRect(0, 缺口在下 ? 高 - 1 : 帽, 18, 1, 6)
    g.fillRect(0, 缺口在下 ? 帽 : 帽 + 5, 18, 1, 6)
    return g
}

function 平台圖(寬: number, 頂色: number, 身色: number): Image {
    let g = image.create(寬, 8)
    g.fillRect(0, 0, 寬, 8, 身色)
    g.fillRect(0, 0, 寬, 3, 頂色)
    g.fillRect(0, 7, 寬, 1, 15)
    for (let x = 2; x < 寬 - 2; x += 5) {
        g.setPixel(x, 5, 13)
        g.setPixel(x + 1, 5, 13)
    }
    return g
}

function 符號磚(i: number): Image {
    let g = image.create(24, 18)
    g.fill(11)
    g.fillRect(1, 1, 22, 16, 12)
    g.drawTransparentImage(圖片清單[i], 7, 5)
    return g
}

function 問號磚(): Image {
    let g = image.create(24, 18)
    g.fill(11)
    g.fillRect(1, 1, 22, 16, 15)
    g.print("?", 9, 5, 5, image.font8)
    return g
}

// ---------- 每關背景（用程式畫出來，不佔素材空間）----------
function 佈置背景(關: number) {
    let g = image.create(160, 120)
    if (關 == 1) {
        漸層(g, [9, 9, 9, 9, 1], 92)
        畫雲(g, 28, 18, 8, 1)
        畫雲(g, 112, 12, 6, 1)
        畫雲(g, 78, 36, 5, 1)
        畫山(g, 28, 94, 46, 36, 6, 0)
        畫山(g, 120, 94, 52, 30, 6, 0)
        g.fillRect(0, 92, 160, 28, 7)
        for (let i = 0; i < 160; i += 2) {
            g.setPixel(i, 92, 6)
            g.setPixel(i + 1, 93, 6)
        }
        畫樹(g, 18, 100, 30)
        畫樹(g, 140, 96, 26)
        撒點(g, 70, 6, 96, 118)
        for (let i = 0; i < 26; i++) {
            g.setPixel(randint(2, 157), randint(96, 118), 花色[randint(0, 3)])
        }
    } else if (關 == 2) {
        漸層(g, [8, 8, 9, 9, 1], 84)
        畫山(g, 36, 88, 50, 44, 11, 1)
        畫山(g, 124, 88, 46, 36, 11, 1)
        g.fillRect(0, 88, 160, 32, 1)
        撒點(g, 40, 9, 90, 118)
        畫松(g, 14, 104, 30)
        畫松(g, 148, 100, 28)
        畫松(g, 52, 96, 24)
        畫櫻樹(g, 104, 108)
        畫櫻樹(g, 128, 98)
    } else if (關 == 3) {
        漸層(g, [12, 10, 11, 3, 4, 5], 90)
        撒點(g, 25, 1, 0, 40)
        畫圓(g, 80, 90, 16, 5)
        畫山(g, 25, 94, 50, 30, 12, 0)
        畫山(g, 135, 94, 48, 34, 12, 0)
        g.fillRect(0, 92, 160, 28, 14)
        撒點(g, 60, 13, 94, 118)
        畫三角(g, 32, 76, 18, 18, 2)
        畫三角(g, 32, 86, 4, 8, 15)
        畫三角(g, 62, 80, 14, 14, 8)
        畫三角(g, 62, 88, 3, 6, 15)
        g.fillRect(104, 102, 14, 3, 14)
        畫三角(g, 111, 90, 6, 12, 4)
        畫三角(g, 111, 94, 3, 8, 5)
    } else if (關 == 4) {
        g.fill(15)
        for (let i = 0; i < 160; i++) {
            g.setPixel(70 + randint(-35, 35), 85 + randint(-22, 22), 12)
            g.setPixel(30 + randint(-25, 25), 40 + randint(-20, 20), 10)
        }
        撒點(g, 50, 1, 0, 119)
        撒點(g, 20, 9, 0, 119)
        撒點(g, 14, 5, 0, 119)
        畫圓(g, 128, 30, 16, 10)
        畫圓(g, 125, 27, 12, 11)
        for (let x = 104; x < 152; x++) {
            g.setPixel(x, 30 + Math.idiv(x - 128, 4), 5)
            g.setPixel(x, 31 + Math.idiv(x - 128, 4), 4)
        }
        畫圓(g, 22, 96, 7, 11)
        畫圓(g, 20, 94, 2, 10)
    } else if (關 == 5) {
        漸層(g, [15, 15, 12, 12, 10], 114)
        撒點(g, 40, 1, 0, 100)
        撒點(g, 20, 9, 0, 100)
        for (let i = 0; i < 9; i++) {
            let x = randint(10, 150)
            let y = randint(0, 80)
            g.drawLine(x, y, x + 10, y + 20, 9)
            g.drawLine(x + 1, y, x + 11, y + 20, 1)
        }
        g.fillRect(0, 114, 160, 6, 10)
        for (let x = 0; x < 160; x += 2) {
            g.setPixel(x, 114, 11)
        }
    } else if (關 == 6) {
        g.fill(12)
        for (let y = 0; y < 112; y += 10) {
            g.fillRect(0, y, 160, 1, 15)
            for (let x = (Math.idiv(y, 10) % 2) * 10; x < 160; x += 20) {
                g.fillRect(x, y, 1, 10, 15)
            }
        }
        撒點(g, 100, 10, 0, 110)
        畫圓(g, 80, 60, 40, 11)
        畫圓(g, 80, 60, 38, 12)
        畫圓(g, 80, 60, 26, 10)
        畫圓(g, 80, 60, 24, 12)
        let 柱 = [4, 24, 124, 144]
        for (let x of 柱) {
            g.fillRect(x, 0, 12, 120, 10)
            g.fillRect(x + 2, 0, 2, 120, 11)
            g.fillRect(x + 9, 0, 3, 120, 12)
            g.fillRect(x - 2, 0, 16, 6, 11)
            g.fillRect(x - 2, 112, 16, 8, 11)
        }
        for (let x = 0; x < 160; x += 16) {
            g.fillRect(x, 114, 8, 6, 10)
            g.fillRect(x + 8, 114, 8, 6, 12)
        }
    } else if (關 == 7) {
        漸層(g, [9, 9, 9, 9, 1], 100)
        畫圓(g, 132, 24, 11, 4)
        畫圓(g, 132, 24, 8, 5)
        for (let x = -4; x < 170; x += 11) {
            畫圓(g, x, 108 + randint(-3, 3), 9, 7)
        }
        g.fillRect(0, 112, 160, 8, 7)
        撒點(g, 60, 6, 100, 119)
    } else if (關 == 8) {
        漸層(g, [8, 8, 9, 9, 9, 1], 118)
    } else if (關 == 9) {
        漸層(g, [9, 9, 9, 1], 100)
        畫雲(g, 30, 22, 7, 1)
        畫山(g, 40, 105, 56, 34, 6, 0)
        畫山(g, 130, 105, 50, 28, 6, 0)
        畫樹(g, 100, 105, 24)
        g.fillRect(0, 105, 160, 15, 14)
        g.fillRect(0, 105, 160, 4, 7)
        g.fillRect(0, 109, 160, 1, 6)
        撒點(g, 34, 13, 111, 119)
    } else if (關 == 10) {
        g.fill(12)
        for (let y = 0; y < 112; y += 8) {
            g.fillRect(0, y, 160, 1, 15)
            for (let x = (Math.idiv(y, 8) % 2) * 8; x < 160; x += 16) {
                g.fillRect(x, y, 1, 8, 15)
            }
        }
        撒點(g, 120, 11, 0, 110)
        for (let i = 0; i < 8; i++) {
            let x = randint(10, 150)
            let 長 = randint(14, 50)
            g.fillRect(x, 0, 1, 長, 7)
            g.setPixel(x - 1, 長 - 2, 7)
            g.setPixel(x + 1, 長 - 5, 7)
        }
        g.fillRect(0, 0, 5, 112, 11)
        g.fillRect(155, 0, 5, 112, 11)
        for (let y = 0; y < 112; y += 6) {
            g.fillRect(0, y, 5, 1, 10)
            g.fillRect(155, y, 5, 1, 10)
        }
        g.fillRect(0, 112, 160, 8, 14)
        g.fillRect(0, 112, 160, 2, 7)
    } else if (關 == 11) {
        漸層(g, [15, 12, 12, 10, 2], 112)
        撒點(g, 30, 1, 0, 50)
        畫圓(g, 124, 26, 13, 4)
        畫圓(g, 121, 23, 10, 5)
        g.fillRect(14, 74, 132, 38, 15)
        let 塔 = [14, 52, 92, 128]
        for (let x of 塔) {
            g.fillRect(x, 52, 18, 60, 15)
            for (let i = 0; i < 3; i++) {
                g.fillRect(x + i * 7, 47, 4, 5, 15)
            }
            g.fillRect(x + 7, 64, 3, 5, 5)
            g.fillRect(x + 7, 84, 3, 5, 5)
        }
        g.fillRect(0, 112, 160, 8, 15)
        for (let x = 0; x < 160; x += 3) {
            g.setPixel(x, 114 + (x % 2), 4)
            g.setPixel(x + 1, 117, 2)
        }
    }
    g.print("LV " + 關 + "/11", 119, 114, 15, image.font5)
    g.print("LV " + 關 + "/11", 118, 113, 1, image.font5)
    scene.setBackgroundImage(g)
}

// ---------- 通用小功能 ----------
function 受傷() {
    if (無敵中 || 遊戲模式 == "轉場") {
        return
    }
    無敵中 = true
    info.changeLifeBy(-1)
    music.zapped.play()
    scene.cameraShake(4, 300)
    主角.startEffect(effects.spray, 300)
    control.runInParallel(function () {
        for (let i = 0; i < 10; i++) {
            主角.setFlag(SpriteFlag.Invisible, i % 2 == 0)
            pause(100)
        }
        主角.setFlag(SpriteFlag.Invisible, false)
        無敵中 = false
    })
}

function 扣血() {
    info.changeLifeBy(-1)
    music.thump.play()
    scene.cameraShake(2, 150)
}

function 隨處放置(s: Sprite, 最小距離: number) {
    for (let i = 0; i < 12; i++) {
        s.setPosition(randint(14, 146), randint(22, 106))
        if (Math.abs(s.x - 主角.x) + Math.abs(s.y - 主角.y) > 最小距離) {
            break
        }
    }
}

function 衝刺() {
    let 現在 = game.runtime()
    if (現在 < 衝刺冷卻) {
        return
    }
    衝刺冷卻 = 現在 + 900
    controller.moveSprite(主角, 基礎速度 * 2, 基礎速度 * 2)
    主角.startEffect(effects.trail, 220)
    music.jumpUp.play()
    control.runInParallel(function () {
        pause(200)
        if (遊戲模式 == "探索" || 遊戲模式 == "櫻桃" || 遊戲模式 == "公主") {
            controller.moveSprite(主角, 基礎速度, 基礎速度)
        }
    })
}

function 建立平台(x: number, y: number, 寬: number, 頂色: number, 身色: number) {
    let p = sprites.create(平台圖(寬, 頂色, 身色), SpriteKind.平台)
    p.setPosition(x, y)
    p.z = -1
}

// ---------- 清場、過關、切關 ----------
function 清場重置() {
    let 所有種類 = [
        SpriteKind.Food, SpriteKind.Enemy, SpriteKind.Projectile,
        SpriteKind.塔可, SpriteKind.彈跳球, SpriteKind.符號,
        SpriteKind.介面, SpriteKind.缺口, SpriteKind.背景層,
        SpriteKind.山脈, SpriteKind.障礙物, SpriteKind.金幣,
        SpriteKind.撞撞怪, SpriteKind.飛行怪, SpriteKind.平台,
        SpriteKind.終點, SpriteKind.雷射
    ]
    for (let k of 所有種類) {
        for (let s of sprites.allOfKind(k)) {
            s.destroy()
        }
    }
    effects.clearParticles(主角)
    effects.blizzard.endScreenEffect()
    effects.starField.endScreenEffect()
    主角.setImage(圖_主角)
    主角.ax = 0
    主角.ay = 0
    主角.vx = 0
    主角.vy = 0
    主角.z = 5
    主角.setFlag(SpriteFlag.Ghost, false)
    主角.setFlag(SpriteFlag.Invisible, false)
    主角.setStayInScreen(false)
    主角.setBounceOnWall(false)
    controller.moveSprite(主角, 0, 0)
    info.stopCountdown()
    輪到玩家 = false
    精靈清單 = []
    可二段跳 = false
    空中 = false
}

function 過關() {
    if (轉場中) {
        return
    }
    轉場中 = true
    遊戲模式 = "轉場"
    control.runInParallel(function () {
        切關流程()
    })
}

function 切關流程() {
    controller.moveSprite(主角, 0, 0)
    主角.vx = 0
    主角.vy = 0
    主角.ay = 0
    if (目前關卡 > 0) {
        music.powerUp.play()
        effects.confetti.startScreenEffect(900)
        主角.say("過關！", 900)
        pause(1000)
    }
    目前關卡 += 1
    關卡進度 = 0
    清場重置()
    if (目前關卡 > 11) {
        game.setGameOverEffect(true, effects.confetti)
        game.gameOver(true)
        return
    }
    佈置背景(目前關卡)
    game.splash("第 " + 目前關卡 + " 關", 關卡名稱[目前關卡 - 1])
    game.showLongText(故事清單[目前關卡 - 1], DialogLayout.Bottom)
    啟動關卡(目前關卡)
    轉場中 = false
}

function 啟動關卡(n: number) {
    if (n == 1) { 啟動第1關() }
    else if (n == 2) { 啟動第2關() }
    else if (n == 3) { 啟動第3關() }
    else if (n == 4) { 啟動第4關() }
    else if (n == 5) { 啟動第5關() }
    else if (n == 6) { 啟動第6關() }
    else if (n == 7) { 啟動第7關() }
    else if (n == 8) { 啟動第8關() }
    else if (n == 9) { 啟動第9關() }
    else if (n == 10) { 啟動第10關() }
    else if (n == 11) { 啟動第11關() }
}

// ---------- 各關啟動 ----------
function 啟動第1關() {
    遊戲模式 = "探索"
    主角.setImage(圖_主角)
    主角.setPosition(80, 60)
    主角.setStayInScreen(true)
    基礎速度 = 100
    controller.moveSprite(主角, 基礎速度, 基礎速度)
}

function 放雪球() {
    let 球 = sprites.create(圖_雪球, SpriteKind.Enemy)
    隨處放置(球, 50)
    球.vx = randint(25, 45) * (randint(0, 1) * 2 - 1)
    球.vy = randint(25, 45) * (randint(0, 1) * 2 - 1)
    球.setBounceOnWall(true)
}

function 啟動第2關() {
    遊戲模式 = "櫻桃"
    effects.blizzard.startScreenEffect()
    主角.setImage(圖_主角)
    主角.setPosition(80, 60)
    主角.setStayInScreen(true)
    基礎速度 = 85
    controller.moveSprite(主角, 基礎速度, 基礎速度)
    for (let i = 0; i < 6; i++) {
        let 櫻桃 = sprites.create(sprites.food.smallCherries, SpriteKind.Food)
        隨處放置(櫻桃, 40)
    }
    放雪球()
    放雪球()
    info.startCountdown(20)
}

function 啟動第3關() {
    遊戲模式 = "公主"
    主角.setImage(sprites.castle.princessFront0)
    主角.setPosition(80, 60)
    主角.setStayInScreen(true)
    基礎速度 = 100
    controller.moveSprite(主角, 基礎速度, 基礎速度)
}

function 啟動第4關() {
    遊戲模式 = "射擊"
    effects.starField.startScreenEffect()
    主角.setImage(sprites.space.spaceRedShip)
    主角.setPosition(80, 105)
    主角.setStayInScreen(true)
    controller.moveSprite(主角, 100, 100)
    主角.startEffect(effects.trail)
}

function 啟動第5關() {
    遊戲模式 = "接球"
    主角.setImage(圖_籃子)
    主角.setPosition(80, 108)
    主角.setStayInScreen(true)
    controller.moveSprite(主角, 150, 0)
}

function 移動游標() {
    游標精靈.setPosition(50 + 游標X * 30, 80 + 游標Y * 22)
}

function 啟動第6關() {
    遊戲模式 = "記憶"
    主角.setFlag(SpriteFlag.Invisible, true)
    主角.setFlag(SpriteFlag.Ghost, true)
    主角.setPosition(-50, -50)
    精靈清單 = []
    for (let i = 0; i < 3; i++) {
        let 槽 = sprites.create(問號磚(), SpriteKind.符號)
        槽.setPosition(50 + i * 30, 38)
        精靈清單.push(槽)
    }
    for (let i = 0; i < 6; i++) {
        let 磚 = sprites.create(符號磚(i), SpriteKind.介面)
        磚.setPosition(50 + (i % 3) * 30, 80 + Math.idiv(i, 3) * 22)
    }
    for (let i = 0; i < 2; i++) {
        let 火把 = sprites.create(圖_火把1, SpriteKind.背景層)
        火把.setPosition(i == 0 ? 14 : 146, 52)
        火把.setFlag(SpriteFlag.Ghost, true)
        火把.z = -2
        animation.runImageAnimation(火把, [圖_火把1, 圖_火把2], 160, true)
    }
    let 框 = image.create(28, 22)
    框.drawRect(0, 0, 28, 22, 5)
    框.drawRect(1, 1, 26, 20, 4)
    游標精靈 = sprites.create(框, SpriteKind.介面)
    游標精靈.z = 10
    游標X = 0
    游標Y = 0
    移動游標()
    密碼序列 = [randint(0, 5), randint(0, 5), randint(0, 5)]
    播放記憶序列()
}

function 播放記憶序列() {
    輪到玩家 = false
    游標精靈.setFlag(SpriteFlag.Invisible, true)
    目前索引 = 0
    for (let i = 0; i < 3; i++) {
        精靈清單[i].setImage(問號磚())
    }
    pause(500)
    for (let i = 0; i < 密碼序列.length; i++) {
        精靈清單[i].setImage(符號磚(密碼序列[i]))
        精靈清單[i].startEffect(effects.rings, 300)
        music.playTone(音效清單[密碼序列[i]], music.beat(BeatFraction.Half))
        pause(250)
    }
    pause(600)
    for (let i = 0; i < 3; i++) {
        精靈清單[i].setImage(問號磚())
    }
    游標精靈.setFlag(SpriteFlag.Invisible, false)
    輪到玩家 = true
}

function 核對記憶答案() {
    if (遊戲模式 != "記憶" || !輪到玩家) {
        return
    }
    let 位置 = 游標X + 游標Y * 3
    if (位置 == 密碼序列[目前索引]) {
        精靈清單[目前索引].setImage(符號磚(位置))
        精靈清單[目前索引].startEffect(effects.confetti, 300)
        music.playTone(音效清單[位置], music.beat(BeatFraction.Quarter))
        info.changeScoreBy(1)
        目前索引 += 1
        if (目前索引 >= 密碼序列.length) {
            輪到玩家 = false
            pause(400)
            過關()
        }
    } else {
        輪到玩家 = false
        info.changeLifeBy(-1)
        music.powerDown.play()
        scene.cameraShake(4, 300)
        pause(500)
        播放記憶序列()
    }
}

function 啟動第7關() {
    遊戲模式 = "飛翼"
    主角.setImage(圖_翅膀上)
    主角.setPosition(40, 60)
    主角.ay = 300
}

function 放置山脈(層: number, 左邊: number) {
    let 圖: Image = null
    if (層 == 0) {
        圖 = image.create(90, 44)
        畫山(圖, 22, 44, 30, 40, 11, 1)
        畫山(圖, 64, 44, 34, 30, 11, 1)
    } else {
        圖 = image.create(80, 30)
        畫山(圖, 20, 30, 24, 26, 7, 0)
        畫山(圖, 58, 30, 28, 20, 6, 0)
    }
    let 山 = sprites.create(圖, SpriteKind.山脈)
    山.setFlag(SpriteFlag.Ghost, true)
    山.setFlag(SpriteFlag.AutoDestroy, true)
    山.bottom = 120
    山.left = 左邊
    山.z = -16 + 層
    山.vx = 層 == 0 ? -5 : -12
    if (層 == 0) {
        最後遠山 = 山
    } else {
        最後近山 = 山
    }
}

function 啟動第8關() {
    遊戲模式 = "氣球"
    主角.setImage(圖_熱氣球)
    主角.setPosition(50, 50)
    主角.ay = 35
    主角.z = 100
    主角.setStayInScreen(true)

    let 太陽圖 = image.create(22, 22)
    畫圓(太陽圖, 11, 11, 10, 5)
    畫圓(太陽圖, 11, 11, 7, 4)
    畫圓(太陽圖, 11, 11, 4, 5)
    let 太陽 = sprites.create(太陽圖, SpriteKind.背景層)
    太陽.setFlag(SpriteFlag.Ghost, true)
    太陽.setPosition(135, 25)
    太陽.z = -20

    放置山脈(0, -10)
    while (最後遠山.right < 165) {
        放置山脈(0, 最後遠山.right - 1)
    }
    放置山脈(1, -10)
    while (最後近山.right < 165) {
        放置山脈(1, 最後近山.right - 1)
    }
    info.startCountdown(10)
}

function 啟動第9關() {
    遊戲模式 = "跑酷"
    主角.setImage(圖_彈簧靴主角)
    主角.setPosition(26, 90)
    主角.ay = 400
    下次障礙時間 = game.runtime() + 1200
    空中 = true
}

function 啟動第10關() {
    遊戲模式 = "攀牆"
    主角.setImage(圖_攀牆主角)
    主角.setPosition(20, 100)
    主角.ay = 350
    主角.setStayInScreen(true)
    controller.moveSprite(主角, 80, 0)
    最後落地時間 = -1000
    最後貼牆時間 = -1000

    建立平台(50, 92, 40, 7, 14)
    建立平台(110, 68, 40, 7, 14)
    建立平台(60, 42, 40, 7, 14)

    let 終點之星 = sprites.create(圖_星星, SpriteKind.終點)
    終點之星.setPosition(60, 30)
    終點之星.startEffect(effects.rings)
}

function 啟動第11關() {
    遊戲模式 = "平台"
    主角.setImage(圖_彈簧靴主角)
    主角.setPosition(20, 100)
    主角.ay = 300
    主角.setStayInScreen(true)
    controller.moveSprite(主角, 100, 0)
    可二段跳 = true
    最後落地時間 = -1000

    建立平台(70, 88, 50, 11, 12)
    建立平台(130, 58, 44, 11, 12)

    let 撞怪 = sprites.create(圖_撞撞怪, SpriteKind.撞撞怪)
    撞怪.setPosition(100, 104)
    撞怪.bottom = 112
    撞怪.vx = -40
    let 撞怪2 = sprites.create(圖_撞撞怪, SpriteKind.撞撞怪)
    撞怪2.setPosition(145, 104)
    撞怪2.bottom = 112
    撞怪2.vx = 35

    let 飛怪 = sprites.create(圖_飛行怪, SpriteKind.飛行怪)
    飛怪.setPosition(120, 35)

    for (let i = 0; i < 3; i++) {
        let 幣 = sprites.create(圖_金幣, SpriteKind.金幣)
        幣.setPosition(56 + i * 14, 74)
    }
    for (let i = 0; i < 2; i++) {
        let 幣 = sprites.create(圖_金幣, SpriteKind.金幣)
        幣.setPosition(120 + i * 14, 44)
    }

    let 皇冠 = sprites.create(圖_皇冠, SpriteKind.終點)
    皇冠.setPosition(140, 48)
    皇冠.startEffect(effects.rings)
}

function 嘗試跳躍() {
    let 現在 = game.runtime()
    if (現在 - 最後落地時間 < 120) {
        主角.vy = -125
        最後落地時間 = -1000
        可二段跳 = true
        music.jumpUp.play()
    } else if (可二段跳) {
        主角.vy = -125
        可二段跳 = false
        主角.startEffect(effects.trail, 400)
        music.magicWand.play()
    }
}

// ---------- 按鍵 ----------
controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
    let 模式 = 遊戲模式
    if (模式 == "探索" || 模式 == "櫻桃" || 模式 == "公主") {
        衝刺()
    } else if (模式 == "射擊") {
        let 現在 = game.runtime()
        if (現在 >= 下次射擊) {
            下次射擊 = 現在 + 150
            let 雷射 = sprites.createProjectileFromSprite(圖_雷射, 主角, 0, -150)
            雷射.setKind(SpriteKind.雷射)
            music.pewPew.play()
        }
    } else if (模式 == "記憶") {
        核對記憶答案()
    } else if (模式 == "飛翼") {
        主角.vy = -100
        animation.runImageAnimation(主角, 拍翅動畫, 80, false)
    } else if (模式 == "氣球") {
        主角.ay = -55
        主角.startEffect(effects.fire, 250)
    } else if (模式 == "跑酷") {
        if (game.runtime() - 最後落地時間 < 120) {
            主角.vy = -160
            最後落地時間 = -1000
            music.jumpUp.play()
        }
    } else if (模式 == "攀牆") {
        let 現在 = game.runtime()
        if (現在 - 最後落地時間 < 130 || 現在 - 最後貼牆時間 < 130) {
            主角.vy = -150
            最後落地時間 = -1000
            最後貼牆時間 = -1000
            主角.startEffect(effects.trail, 200)
            music.jumpUp.play()
        }
    } else if (模式 == "平台") {
        嘗試跳躍()
    }
})

controller.A.onEvent(ControllerButtonEvent.Released, function () {
    if (遊戲模式 == "氣球") {
        主角.ay = 45
    }
})

controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    if (除錯模式) {
        過關()
    }
})

controller.up.onEvent(ControllerButtonEvent.Pressed, function () {
    if (遊戲模式 == "記憶") {
        游標Y = Math.max(0, 游標Y - 1)
        移動游標()
    }
})
controller.down.onEvent(ControllerButtonEvent.Pressed, function () {
    if (遊戲模式 == "記憶") {
        游標Y = Math.min(1, 游標Y + 1)
        移動游標()
    } else if (遊戲模式 == "平台" && 主角.vy != 0) {
        主角.vy += 80
    }
})
controller.left.onEvent(ControllerButtonEvent.Pressed, function () {
    if (遊戲模式 == "記憶") {
        游標X = Math.max(0, 游標X - 1)
        移動游標()
    }
})
controller.right.onEvent(ControllerButtonEvent.Pressed, function () {
    if (遊戲模式 == "記憶") {
        游標X = Math.min(2, 游標X + 1)
        移動游標()
    }
})

// ---------- 碰撞與事件 ----------
sprites.onOverlap(SpriteKind.Player, SpriteKind.Food, function (s, o) {
    let 模式 = 遊戲模式
    if (模式 != "探索" && 模式 != "櫻桃" && 模式 != "公主") {
        return
    }
    let 分 = 模式 == "公主" ? 3 : 1
    o.destroy(effects.confetti, 150)
    info.changeScoreBy(分)
    關卡進度 += 分
    s.say("+" + 分, 400)
    music.baDing.play()
    if ((模式 == "探索" && 關卡進度 >= 5) ||
        (模式 == "櫻桃" && 關卡進度 >= 6) ||
        (模式 == "公主" && 關卡進度 >= 25)) {
        過關()
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.塔可, function (s, o) {
    if (遊戲模式 != "公主") {
        return
    }
    o.destroy(effects.hearts, 200)
    info.changeScoreBy(8)
    關卡進度 += 8
    s.say("+8", 500)
    music.magicWand.play()
    if (關卡進度 >= 25) {
        過關()
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (s, o) {
    if (遊戲模式 == "轉場") {
        return
    }
    o.destroy(effects.disintegrate, 200)
    受傷()
})

sprites.onOverlap(SpriteKind.雷射, SpriteKind.Enemy, function (s, o) {
    if (遊戲模式 != "射擊") {
        return
    }
    s.destroy()
    o.destroy(effects.fire, 200)
    music.smallCrash.play()
    info.changeScoreBy(1)
    關卡進度 += 1
    if (關卡進度 >= 8) {
        過關()
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Projectile, function (s, o) {
    let 模式 = 遊戲模式
    if (模式 == "接球") {
        o.destroy(effects.rings, 150)
        info.changeScoreBy(1)
        關卡進度 += 1
        music.baDing.play()
        if (關卡進度 >= 5) {
            過關()
        }
    } else if (模式 == "探索" || 模式 == "氣球") {
        o.destroy(effects.disintegrate, 200)
        受傷()
    } else if (模式 == "飛翼") {
        受傷()
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.彈跳球, function (s, o) {
    if (遊戲模式 != "接球") {
        return
    }
    o.destroy(effects.rings, 200)
    info.changeScoreBy(3)
    關卡進度 += 2
    s.say("+2", 400)
    music.magicWand.play()
    if (關卡進度 >= 5) {
        過關()
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.金幣, function (s, o) {
    if (遊戲模式 == "轉場") {
        return
    }
    o.destroy(effects.rings, 150)
    info.changeScoreBy(2)
    music.baDing.play()
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.障礙物, function (s, o) {
    if (遊戲模式 != "跑酷") {
        return
    }
    o.destroy(effects.ashes, 150)
    受傷()
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.撞撞怪, function (s, o) {
    if (遊戲模式 != "平台") {
        return
    }
    if (s.vy > 0 && s.bottom < o.y + 3) {
        o.destroy(effects.ashes, 200)
        s.vy = -100
        可二段跳 = true
        info.changeScoreBy(2)
        s.say("+2", 400)
        music.smallCrash.play()
    } else {
        受傷()
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.飛行怪, function (s, o) {
    if (遊戲模式 != "平台") {
        return
    }
    受傷()
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.終點, function (s, o) {
    if (遊戲模式 == "攀牆" || 遊戲模式 == "平台") {
        o.destroy(effects.confetti, 300)
        過關()
    }
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.平台, function (s, o) {
    if (s.vy >= 0 && s.bottom <= o.top + 8) {
        s.bottom = o.top
        s.vy = 0
        最後落地時間 = game.runtime()
        if (遊戲模式 == "平台") {
            可二段跳 = true
        }
    }
})

info.onCountdownEnd(function () {
    if (遊戲模式 == "氣球") {
        過關()
    } else if (遊戲模式 == "櫻桃") {
        game.gameOver(false)
    }
})

// ---------- 定時生成 ----------
game.onUpdateInterval(700, function () {
    if (遊戲模式 == "探索") {
        let r = randint(0, 9)
        let p: Sprite = null
        if (r < 3) {
            p = sprites.createProjectileFromSide(圖_史萊姆, -60, 0)
        } else if (r < 6) {
            p = sprites.createProjectileFromSide(圖_刺球, 60, 0)
        } else {
            p = sprites.createProjectileFromSide(圖_草莓, randint(0, 1) == 0 ? -50 : 50, 0)
            p.setKind(SpriteKind.Food)
        }
        p.y = randint(14, 108)
    }
})

game.onUpdateInterval(600, function () {
    if (遊戲模式 == "射擊") {
        let m = sprites.createProjectileFromSide(
            隕石陣列[randint(0, 隕石陣列.length - 1)],
            randint(-15, 15), randint(60, 95))
        m.setKind(SpriteKind.Enemy)
        m.x = randint(10, 150)
    }
})

game.onUpdateInterval(900, function () {
    if (遊戲模式 == "公主") {
        let 骰 = randint(0, 99)
        let it: Sprite = null
        if (骰 < 52) {
            it = sprites.create(圖_草莓, SpriteKind.Food)
        } else if (骰 < 68) {
            it = sprites.create(圖_塔可, SpriteKind.塔可)
        } else {
            it = sprites.create(圖_毒藥, SpriteKind.Enemy)
        }
        隨處放置(it, 28)
        it.lifespan = 7000
    } else if (遊戲模式 == "氣球") {
        let 骰 = randint(0, 99)
        if (骰 < 25) {
            let 鳥 = sprites.createProjectileFromSide(圖_鳥, randint(-50, -35), 0)
            鳥.y = randint(15, 100)
        } else if (骰 < 50) {
            let 幣 = sprites.createProjectileFromSide(圖_金幣, -30, 0)
            幣.setKind(SpriteKind.金幣)
            幣.y = randint(20, 100)
        }
    }
})

game.onUpdateInterval(1100, function () {
    if (遊戲模式 == "接球") {
        let 球: Sprite = null
        let 骰 = randint(0, 99)
        if (骰 < 62) {
            球 = sprites.create(圖_紅寶石, SpriteKind.Projectile)
        } else if (骰 < 82) {
            球 = sprites.create(圖_紫寶石, SpriteKind.彈跳球)
        } else {
            球 = sprites.create(圖_炸彈, SpriteKind.Enemy)
        }
        球.setPosition(randint(20, 140), 8)
        球.vx = randint(-35, 35)
        球.ay = 30
        球.setBounceOnWall(true)
    }
})

game.onUpdateInterval(1600, function () {
    if (遊戲模式 == "飛翼") {
        let g = randint(0, 3)
        let 上高 = 16 + g * 12
        let 下高 = 120 - 上高 - 50
        let 上 = sprites.createProjectileFromSide(樹幹圖(上高, true), -50, 0)
        上.top = 0
        let 下 = sprites.createProjectileFromSide(樹幹圖(下高, false), -50, 0)
        下.bottom = 120
        let 感測 = sprites.create(image.create(2, 10), SpriteKind.缺口)
        感測.setFlag(SpriteFlag.Ghost, true)
        感測.setFlag(SpriteFlag.AutoDestroy, true)
        感測.setPosition(上.x, 60)
        感測.vx = -50
    } else if (遊戲模式 == "櫻桃") {
        if (sprites.allOfKind(SpriteKind.Enemy).length < 2) {
            放雪球()
        }
    }
})

game.onUpdateInterval(1400, function () {
    let 模式 = 遊戲模式
    if (模式 == "飛翼" || 模式 == "氣球" || 模式 == "跑酷") {
        let 雲 = sprites.createProjectileFromSide(雲圖組[randint(0, 雲圖組.length - 1)], randint(-14, -6), 0)
        雲.setKind(SpriteKind.背景層)
        雲.setFlag(SpriteFlag.Ghost, true)
        雲.z = -10
        雲.y = randint(8, 56)
    }
})

game.onUpdateInterval(350, function () {
    if (遊戲模式 == "跑酷") {
        let 草 = sprites.createProjectileFromSide(圖_草叢, -(100 + 關卡進度 * 8), 0)
        草.setKind(SpriteKind.背景層)
        草.setFlag(SpriteFlag.Ghost, true)
        草.z = -5
        草.y = randint(111, 118)
    }
})

// ---------- 每幀更新 ----------
function 生成障礙() {
    let 速 = 100 + 關卡進度 * 8
    let 款 = randint(0, 2)
    let 障: Sprite = null
    if (款 == 0) {
        障 = sprites.createProjectileFromSide(圖_石頭, -速, 0)
    } else if (款 == 1) {
        障 = sprites.createProjectileFromSide(圖_仙人掌, -速, 0)
    } else {
        障 = sprites.createProjectileFromSide(圖_石頭, -速, 0)
        障.setKind(SpriteKind.障礙物)
        障.bottom = 105
        障 = sprites.createProjectileFromSide(圖_石頭, -速, 0)
        障.x += 14
    }
    障.setKind(SpriteKind.障礙物)
    障.bottom = 105
    for (let i = 0; i < 3; i++) {
        let 幣 = sprites.createProjectileFromSide(圖_金幣, -速, 0)
        幣.setKind(SpriteKind.金幣)
        幣.x = 障.x + (i - 1) * 11
        幣.y = i == 1 ? 74 : 80
    }
}

game.onUpdate(function () {
    let 模式 = 遊戲模式
    if (模式 == "接球") {
        for (let p of sprites.allOfKind(SpriteKind.Projectile)) {
            if (p.bottom >= 118) { 扣血(); p.destroy(effects.disintegrate, 150) }
        }
        for (let b of sprites.allOfKind(SpriteKind.彈跳球)) {
            if (b.bottom >= 118) { 扣血(); b.destroy(effects.disintegrate, 150) }
        }
        for (let e of sprites.allOfKind(SpriteKind.Enemy)) {
            if (e.bottom >= 118) { e.destroy(effects.ashes, 150) }
        }
    } else if (模式 == "飛翼") {
        if (主角.bottom > 120 || 主角.top < 0) {
            主角.setPosition(40, 60)
            主角.vy = 0
            受傷()
        }
        for (let 缺 of sprites.allOfKind(SpriteKind.缺口)) {
            if (遊戲模式 != "飛翼") { break }
            if (缺.x < 主角.left - 9) {
                缺.destroy()
                info.changeScoreBy(1)
                關卡進度 += 1
                主角.say("+1", 300)
                music.baDing.play()
                if (關卡進度 >= 4) {
                    過關()
                }
            }
        }
    } else if (模式 == "氣球") {
        主角.vy = Math.constrain(主角.vy, -28, 28)
        if (最後遠山.right < 165) { 放置山脈(0, 最後遠山.right - 1) }
        if (最後近山.right < 165) { 放置山脈(1, 最後近山.right - 1) }
    } else if (模式 == "跑酷") {
        if (主角.bottom >= 105) {
            主角.bottom = 105
            主角.vy = 0
            最後落地時間 = game.runtime()
            if (空中) {
                空中 = false
                主角.startEffect(effects.ashes, 120)
            }
        } else {
            空中 = true
        }
        if (game.runtime() > 下次障礙時間) {
            生成障礙()
            下次障礙時間 = game.runtime() + randint(1200, 1800) - Math.min(關卡進度 * 40, 300)
        }
        for (let 障 of sprites.allOfKind(SpriteKind.障礙物)) {
            if (遊戲模式 != "跑酷") { break }
            if (障.right < 主角.left) {
                障.setKind(SpriteKind.背景層)
                info.changeScoreBy(1)
                關卡進度 += 1
                music.baDing.play()
                if (關卡進度 >= 5) {
                    過關()
                }
            }
        }
    } else if (模式 == "攀牆") {
        let 現在 = game.runtime()
        if (主角.bottom >= 112) {
            主角.bottom = 112
            主角.vy = 0
            最後落地時間 = 現在
        }
        if ((主角.left <= 1 || 主角.right >= 159) && 主角.bottom < 112) {
            最後貼牆時間 = 現在
            if (主角.vy > 22) {
                主角.vy = 22
            }
        }
    } else if (模式 == "平台") {
        if (主角.bottom >= 112) {
            主角.bottom = 112
            主角.vy = 0
            最後落地時間 = game.runtime()
            可二段跳 = true
        }
        for (let fg of sprites.allOfKind(SpriteKind.飛行怪)) {
            if (Math.abs(fg.x - 主角.x) < 60) {
                fg.vx = fg.x < 主角.x ? 25 : -25
                fg.vy = fg.y < 主角.y ? 25 : -25
            } else {
                fg.vx = 0
                fg.vy = 0
            }
        }
        for (let zg of sprites.allOfKind(SpriteKind.撞撞怪)) {
            if (zg.left <= 5) { zg.vx = 40 }
            else if (zg.right >= 155) { zg.vx = -40 }
        }
    }
})

// ---------- 遊戲啟動 ----------
隕石陣列 = [
    sprites.space.spaceSmallAsteroid1,
    sprites.space.spaceSmallAsteroid0,
    sprites.space.spaceAsteroid0,
    sprites.space.spaceAsteroid1,
    sprites.space.spaceAsteroid4,
    sprites.space.spaceAsteroid3
]
雲圖組 = [雲圖(6), 雲圖(9), 雲圖(13)]
主角 = sprites.create(圖_主角, SpriteKind.Player)
info.setScore(0)
info.setLife(5)
目前關卡 = 0
轉場中 = true
遊戲模式 = "轉場"
切關流程()