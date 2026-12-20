/* LifeWindows | Postcard 04. Original vector art, local drawing and audio. */
;(() => {
"use strict";
// Generated from the two public URLs.
const codes = {
    "zh": {
        "url": "https://pkuhanchao-lgtm.github.io/LifeWindows/five-years.html",
        "rows": [
            "111111100110110010011101001111111",
            "100000100001001110001000001000001",
            "101110101001000110011110101011101",
            "101110101000100101000000001011101",
            "101110101101000010111001001011101",
            "100000101010010110001010001000001",
            "111111101010101010101010101111111",
            "000000001100100110100101000000000",
            "101111100001010011010010101111100",
            "111010010001110010111001001101101",
            "011011111111011100100010110010100",
            "100010001011010100001110111011111",
            "001001100000101001011011010001011",
            "111111011110110011011101001001011",
            "101100110111101100001000011001010",
            "101111010110011110001111011001100",
            "001100110011011101110011110110101",
            "110111010100101010111101011101101",
            "001110111001110101101010001110110",
            "110000010100001110101100010111110",
            "000101101111111111010010110111001",
            "100010000010010011010001001001001",
            "100111101100111101001100100110110",
            "101100010111000100101100000001110",
            "101101100100111011000010111110011",
            "000000001011010010110001100010101",
            "111111100001010111101101101010110",
            "100000101111110100011111100011101",
            "101110101011100001110010111111011",
            "101110101011111010111111010010011",
            "101110101110010101000100001101100",
            "100000100110001010011110011011100",
            "111111101100001001000011101100010"
        ]
    },
    "en": {
        "url": "https://pkuhanchao-lgtm.github.io/LifeWindows/five-years-en.html",
        "rows": [
            "1111111011110011110001000100101111111",
            "1000001010111100101001100010101000001",
            "1011101001110010001100011100001011101",
            "1011101011000111100000111111001011101",
            "1011101000010010100110001111101011101",
            "1000001001110100111110100010001000001",
            "1111111010101010101010101010101111111",
            "0000000011001011000100101011000000000",
            "1011011101010101001000111000101001011",
            "0011000111001111011010101000110101010",
            "1000001100101100111110011010110111100",
            "1001100101110100100010000110000010100",
            "1000101101100011010100101110011111111",
            "0001010110101001110101100111111111001",
            "1110111010000000100111001010101010110",
            "1101010101011110100000000000111110010",
            "0100001110111011010100100101000001100",
            "0111010000011000011100101001101101011",
            "1111111101010010001011111111100100111",
            "0011000011010111111010001001001111010",
            "0101011010101101111101010000110110001",
            "1100100111101100111111010100110001010",
            "1100101010011000101010010010100100000",
            "1011010010010010110010001100110011111",
            "1111101000010000100101001111111010110",
            "0101000100011010010001110101111111011",
            "0111111000000000011000100110110110010",
            "1000100101110111001111000010011100001",
            "0001111010011010001111101100111110110",
            "0000000010110101000001011100100010101",
            "1111111011100011101000100010101010111",
            "1000001010101111111111001011100010010",
            "1011101000111000100110000010111111010",
            "1011101010100101100001010101011011101",
            "1011101011010001011000111000111011000",
            "1000001000010111001100001101000111100",
            "1111111010101000100000111110011010111"
        ]
    }
};
// Each illustration fits the 860 by 580 print on the front of one stamp.
// Positions depend only on frame time. A share link never carries any answers.
const cuts = [0, 135, 270, 405, 540, 720];
const coverNames = ["Five years", "The album", "Wednesday", "The quote", "Your turn"];
const ink = "#103f3b", forest = "#115d54", jade = "#3b8475", warm = "#fff9e9", red = "#b34324", orange = "#ed673b", gold = "#f4bc60";
const txtFace = "system-ui, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif";
const titleFace = "Georgia, 'Songti SC', 'Noto Serif CJK SC', 'STSong', SimSun, serif";
const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (u) => 1 - (1 - clamp(u)) ** 3;
const smooth = (x) => (3 - 2 * clamp(x)) * clamp(x) ** 2;
const esc = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const f = (x) => Math.round(x * 100) / 100;
const repeat = (n, fun) => Array.from({ length: n }, (_, i) => fun(i)).join("");
const R = (x, y, w, h, c, r = 0) => '<rect x="' + f(x) + '" y="' + f(y) + '" width="' + f(w) + '" height="' + f(h) + '" rx="' + r + '" fill="' + c + '"/>';
const C = (x, y, r, c) => '<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="' + c + '"/>';
const P = (d, c) => '<path fill="' + c + '" d="' + d + '"/>';
const L = (d, c, w = 4) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
const G = (transform, content, alpha = 1) => '<g transform="' + transform + '" opacity="' + f(clamp(alpha)) + '">' + content + '</g>';
const M = (x, y, a = 0, s = 1) => 'translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(a) + ') scale(' + f(s) + ')';
const T = (str, x, y, size, color = ink, weight = 650, align = "start", serif = false) => '<text fill="' + color + '" font-family="' + (serif ? titleFace : txtFace) + '" font-size="' + size + '" font-weight="' + weight + '" text-anchor="' + align + '" x="' + f(x) + '" y="' + f(y) + '">' + esc(str) + '</text>';
const glint = (x, y, s = 1, col = warm) => G(M(x, y, 0, s), P("M0 -35Q3 -2 30 0Q3 3 0 35Q-3 3 -30 0Q-3 -2 0 -35Z", col));
const lines = (x, y, spacing = 19, n = 4, color = forest) => G(M(x, y), repeat(n, i => L('M0 ' + i * spacing + 'q40 -14 80 0t80 0t80 0t80 0', color, 4)));
const view = (id, content, w = 860, h = 580) => '<defs><clipPath id="' + id + '">' + R(0, 0, w, h, ink) + '</clipPath></defs><g clip-path="url(#' + id + ')">' + content + '</g>';
const bird = (x, y, scale, p) => G(M(x, y, 0, scale), L('M-24 ' + f(-12 + Math.sin(p) * 9) + 'Q-6 -9 0 3Q7 -8 24 ' + f(-10 + Math.sin(p) * 9), ink, 4));
const pine = (x, y, s, fill) => G(M(x, y, 0, s), P("M0 0L-18 0L-18 -15L-49 -15L-24 -57L-40 -57L-13 -111L-24 -111L0 -171L24 -111L13 -111L40 -57L24 -57L49 -15L18 -15L18 0Z", fill));
const sea = (t) => R(0, 0, 860, 580, "#b8dbcf") + R(0, 235, 860, 345, "#fae2ab") +
    P("M-30 202Q123 202 141 164C160 115 247 123 267 155Q357 170 367 219H-30", warm) +
    P("M440 234 Q570 201 621 219T876 201V329H440", warm) +
    C(592, 229 - 36 * smooth(t / 4), 119, orange) +
    P("M0 244L85 209L188 227L290 194L441 274L575 285L721 274L860 290V520H0Z", "#78af9f") +
    R(0, 290, 860, 270, "#31897f") +
    repeat(10, i => R(476 + (i % 3) * 47 + 21 * Math.sin(t * 2 + i * 8), 300 + i * 16, 193 - i * 13, 5, "#ffdc91", 3)) +
    repeat(12, i => R(34 + ((i * 171 + t * 26) % 711), 311 + (i * 37 % 158), 32 + i % 5 * 10, 3, "#85c6b7", 2)) +
    P("M0 365Q182 288 395 378T898 344L880 590H-10Z", forest) +
    P("M390 585Q285 500 520 454Q618 437 527 414Q801 436 566 466Q382 494 542 585Z", "#f7c576") +
    repeat(6, i => pine(23 + i * 62, 423 + (i % 2) * 29, 0.8 + (i % 3) * 0.35, ink)) +
    P("M-1 429Q157 423 363 540L391 592H-5ZM870 398Q726 451 578 551L530 594H870Z", ink) +
    bird(309 + 58 * t, 119 + 6 * Math.sin(t * 2), 1.12, t * 4) + bird(224 + 57 * t, 93 + .5 * t, .72, t * 3.8) + bird(263 + 51 * t, 77, .56, t * 3.9);
function journey(t, en) {
    const a = smooth((t - .52) / 1.66), ang = 1.8 * (1 - a);
    const file = G(M(430, 352 - 23 * a, ang), R(-331, -112, 674, 253, "#092f32", 15) + R(-338, -124, 676, 248, warm, 13) +
        repeat(9, i => C(-338, -103 + 26 * i, 5.7, jade) + C(338, -103 + 26 * i, 5.7, jade)) +
        T(en ? "TODAY" : "今年", -190, -41, 43, forest, 680, "middle") + T(en ? "THEN" : "那年", 188, -41, 43, red, 680, "middle") +
        T("32", -190, 86, 125, ink, 780, "middle", true) + T("27", 188, 86, 125, red, 780, "middle", true) +
        G(M(0, 13), L("M-67 0H63L28 -37M63 0L28 37", orange, 13)));
    return sea(t) + file + glint(746, 113, 1 + .25 * Math.sin(4 * t), warm) + glint(780, 66, .46, warm);
}
const person = (x, y, scale, color, hair) => G(M(x, y, 0, scale), P("M-81 192Q-72 35 -10 38H9Q75 45 80 192Z", color) + R(-11, 24, 22, 29, "#ffbd80", 7) + C(0, 0, 43, "#ffcc8f") + P("M-44 4Q-64 -66 10 -51Q54 -45 44 10Q13 3 0 -26Q-5 -2 -44 4", hair) + C(-14, 3, 3, ink) + C(14, 3, 3, ink) + L("M-8 19Q0 26 10 18", red, 3));
function photograph(t) {
    const join = smooth((t - 1.85) / 1.25);
    const click = smooth((t - .74) / .42), lower = smooth((t - 1.26) / .95);
    const film = G(M(430 + 18 * (1 - join), 281, -6 + 5 * join), R(-289, -204, 600, 438, "#205950", 7) + R(-301, -215, 602, 440, warm, 7) + G(M(-272, -187), view("photo-inner", R(0, 0, 544, 334, "#a6d7cd") + C(402, 83, 60, "#ffb35a") + P("M-8 206Q90 76 256 159Q407 218 563 105V357H-10Z", jade) +
        G(M(-63 + 161 * join, 0), person(0, 151, 1, "#f48253", ink), join) + person(151 + 67 * join, 137, 1.04, warm, "#5e7c71") + person(347 + 57 * join, 142, 1.03, ink, ink) + person(273 + 39 * join, 218, .73, gold, ink) +
        R(0, 0, 544, 334, 'rgba(255,255,243,' + f(.65 * Math.sin(Math.PI * click)) + ')'), 544, 334)) + C(-234, 185, 8, red) + L("M-202 185H198", "#bac4ae", 3));
    const camera = G(M(553 + 102 * lower, 418 + 25 * lower, 8 - 4 * lower, .93 - .33 * lower), R(-230, -130, 460, 263, ink, 35) + R(-154, -175, 128, 54, ink, 13) + R(99, -145 + 11 * Math.sin(Math.PI * click), 65, 27, orange, 9) + R(-207, -106, 413, 42, "#83bda9", 7) + R(119, -101, 72, 31, warm, 5) + C(-15, 10, 117, "#eccd8e") + C(-15, 10, 103, jade) + C(-15, 10, 84, ink) + C(-15, 10, 57, forest) + C(-1, -6, 20, warm) + C(28, 19, 8, "#89cdb2") + C(-157, -82, 11, orange));
    return R(0, 0, 860, 580, "#9ecaba") + P("M-18 417L908 135V588H-18Z", jade) + film + camera + glint(760, 279, Math.sin(Math.PI * click) * 2.18 + .12) + glint(99, 131, .74);
}
function supper(t) {
    const k = ease(t / 1.5), p = smooth((t - .8) / 2.4);
    const clock = G(M(184, 158), C(0, 0, 106, ink) + C(0, 0, 93, warm) + repeat(12, i => G('rotate(' + i * 30 + ')', L("M0 -77V-67", forest, 4))) +
        G("rotate(" + f(210 + 31 * p) + ")", L("M0 0V-45", ink, 11)) + G("rotate(" + f(360 * p) + ")", L("M0 0V-67", red, 7)) + C(0, 0, 10, ink));
    const steam = repeat(3, i => G(M(511 + i * 75, 369 - (t * 73 + i * 35) % 112), L("M0 0q-32 -39 -1 -81t0 -77", warm, 10), .73 * Math.sin(Math.PI * ((t * 73 + i * 35) % 112) / 112)));
    return R(0, 0, 860, 580, "#f6d6a2") + P("M330 0H860V550H410L342 340Z", "#eca55e") + R(368, 33, 433, 307, ink, 9) + R(383, 48, 403, 276, "#245866") +
        C(676, 126, 57, "#ffefb1") + C(699, 110, 51, "#245866") + repeat(7, i => glint(410 + (i * 61) % 355, 70 + (i * 37) % 140, (i % 2 + 1) * .2)) +
        repeat(10, i => R(384 + 40 * i, 229 - (i * 19) % 61, 40, 157, ink) + R(395 + 40 * i, 244 - (i * 19) % 61, 11, 18, gold)) +
        R(557, 44, 15, 277, ink) + R(381, 198, 405, 14, ink) + clock + R(0, 393, 860, 194, jade) + R(0, 405, 860, 13, forest) +
        repeat(3, i => G(M(191, 490 - i * 36 - 200 * (1 - ease((t - .12 * i) / .76))), P("M-125 -14H125Q115 27 0 27Q-105 24 -125 -14Z", warm) + R(-124, -18, 248, 12, "#95cdbc", 6))) +
        G(M(557, 402 + 15 * (1 - k)), P("M-161 -58L-142 85Q-135 119 -70 119H70Q136 119 142 85L161 -58Z", ink) + L("M-147 -31H-201V-2H-146M146 -31H201V-2H146", ink, 19) + R(-175, -69, 350, 22, orange, 10) + L("M-125 -26L-114 54Q-108 79 -68 79", jade, 13)) +
        steam + glint(77, 337, .55) + glint(294, 360, .83);
}
function quote(t, en) {
    const p = smooth((t - .55) / 1.26);
    const paper = G(M(425, 284 - 15 * p, -6 + 3 * p), R(-275, -210, 566, 470, ink, 8) + R(-285, -225, 566, 470, warm, 8) + T(en ? "QUOTE" : "报价单", -225, -129, 68, ink, 725) + C(205, -159, 28, orange) +
        L("M-228 -89H221", ink, 5) + repeat(3, i => G(M(-225, -19 + 94 * i), T((en ? ["Scope", "Deadline", "Revisions"] : ["交付内容", "交付日期", "修改次数"])[i], 0, 0, 45, i === 2 ? red : ink, 650) + L("M268 -13H433", i === 2 ? orange : jade, 5))) +
        '<path d="M-242 143 C-183 101 212 91 237 151 C279 230 -218 243 -247 187 Q-252 166 -227 147" stroke="' + orange + '" stroke-linecap="round" stroke-width="9" fill="none" pathLength="1" stroke-dasharray="' + f(p) + ' 1"/>');
    const angle = Math.PI + Math.PI * 2 * p;
    const park = ease((t - 1.8) / .68);
    const pen = G(M(433 + 241 * Math.cos(angle) + 519 * park, 432 + 57 * Math.sin(angle) + 64 * park, 29 + 10 * p - 29 * park), P("M0 0L-24 -72H24Z", "#f5cc87") + P("M0 0L-7 -21H7Z", ink) + R(-24, -353, 48, 286, forest, 3) + R(5, -350, 13, 282, "#83b9a5") + R(-24, -356, 48, 42, orange, 6) + R(-24, -319, 48, 17, gold));
    return R(0, 0, 860, 580, "#96bacc") + repeat(8, i => L('M0 ' + (i * 85) + 'l860 -117', "#afd2da", 3)) + C(196, 183, 188, "#f4bc60") + paper + pen + glint(87, 383, .71) + glint(747, 155, .72);
}
function markCode(lang, x, y, size) {
    const rows = codes[lang].rows;
    const width = rows.length + 8;
    const path = rows.map((r, i) => [...r].map((m, j) => m === "1" ? "M" + (j + 4) + " " + (i + 4) + "h1v1h-1Z" : "").join("")).join("");
    return '<svg x="' + x + '" y="' + y + '" width="' + size + '" height="' + size + '" viewBox="0 0 ' + width + ' ' + width + '" shape-rendering="crispEdges">' + R(0, 0, width, width, "#fff") + P(path, ink) + '</svg>';
}
function openNote(t, en) {
    const press = 1 - ease(t / .8);
    return R(0, 0, 860, 580, "#a9d3c1") + P("M-10 423L860 51V580H-10Z", "#7cb49f") +
        G(M(430, 301 + 17 * press, -9), R(-346, -178, 708, 393, forest, 11) + R(-355, -190, 710, 390, "#d6aa65", 11) + P("M-355 -183L0 65L355 -183V-186H-355", gold)) +
        G(M(411, 279 + 106 * press, 2 + press * 5), R(-323, -226, 667, 461, warm, 9) + G(M(108, -190, 4, .57), R(0, 0, 310, 245, "#ffbb79") + C(226, 77, 55, orange) + P("M0 195L111 103L147 164L192 139L310 201V245H0Z", jade) + P("M0 196Q122 212 310 181V245H0Z", forest)) +
            G(M(67, -107, 0, .58), lines(0, 0), .44) + T(en ? "Dear me," : "给那年的我，", -270, -72, en ? 60 : 54, ink, 730, "start", true) + repeat(3, i => R(-268, 30 + i * 81, 538, 3, "#87ab99")) +
            G(M(147, -80, -12, 1 + .48 * press), '<circle r="94" fill="none" stroke="' + red + '" stroke-width="8"/>' + T("−5", 0, 21, 68, red, 800, "middle", true), 1 - press)) +
        glint(64, 357, .66) + glint(783, 102, .58);
}
const phrases = {
    zh: [
        ["五年前的你，", "最想听哪句话？", "比如今年 32 岁，回到 27 岁。", "这三张，你想寄回哪张？", "给五年前的自己"],
        ["全家福里，", "谁总没入镜？", "翻到那张老照片，问问谁拍的。", "下次换你拍，让那个人也站进去。", "旧照片  ·  W085"],
        ["搬到一起，", "周三谁洗锅？", "两个人，各自写写下班后做什么。", "比一比，谁还有空坐一会儿？", "一起住  ·  W082"],
        ["再改一版，", "还算原价吗？", "接第一单，报价里多写一行。", "这个价钱，包几次修改？", "第一单  ·  W025"],
        ["都没说中？", "第四张你来写。", "扫码查三件事。", "填个年龄，选选那时的处境。", "轮到你了"]
    ],
    en: [
        ["What would you", "tell your past self?", "Say you’re 32. Think back to 27.", "Which card would you send?", "FIVE YEARS BACK"],
        ["Who’s missing", "from the photo?", "Who was holding the camera?", "Next time, get them in the shot.", "THE ALBUM  ·  W085"],
        ["Moving in?", "Who does the dishes?", "Compare a typical Wednesday", "after work. Who gets a break?", "AT HOME  ·  W082"],
        ["One more edit.", "Is that extra?", "Put it in your first quote.", "How many edits are included?", "FIRST CLIENT  ·  W025"],
        ["None of those?", "Write a fourth.", "Scan for three cards.", "Pick an age and a situation.", "YOUR TURN"]
    ]
};
const stampArt = (index, time, en) => [journey, photograph, supper, quote, openNote][index](time, en);
function paint(index, time, lang) {
    const en = lang === "en";
    const [first, second, a, b, kicker] = phrases[lang][index];
    const last = index === 4, q = ease(time / .5), reveal = ease((time - .35) / .52);
    const top = G(M(82, 89), R(0, 0, 75, 75, ink, 15) + L("M16 56V17H58V56H16M36 17V59M19 37H58", warm, 4) + C(47, 27, 6, orange) + T(en ? "Is Now the Right Time?" : "人生窗口期", 99, 55, en ? 48 : 53, ink, 750, "start", true) +
        T(index === 0 ? (en ? "INTRO" : "序") : "0" + index + "  /  04", 913, 53, 42, forest, 700, "end") + L("M0 119H912", "#8caf9e", 3));
    const title = G(M(85, 310 + 12 * (1 - q)), T(kicker, 0, 0, en ? 40 : 44, forest, 670) +
        T(first, -2, 137, en ? 100 : 114, ink, 730, "start", true) + T(second, -1, 270, en ? (index === 2 ? 86 : 97) : 114, red, 740, "start", true));
    const postage = G(M(540, 978 + 48 * (1 - q), -2 + 1.3 * q + .66 * Math.sin(time * .97)), R(-448, -307, 914, 643, "#e1ddc9", 10) + R(-458, -321, 916, 640, "#fffdf6", 5) +
        repeat(24, i => C(-437 + i * 38, -320, 7.4, "#f4efdc") + C(-437 + i * 38, 319, 7.4, "#e1ddc9")) +
        repeat(16, i => C(-458, -284 + i * 38, 7.4, "#f2eedb") + C(458, -284 + i * 38, 7.4, "#e1ddc9")) +
        G(M(-430, -290), view("postage-" + index, stampArt(index, time, en))));
    const hand = G(M(90, 1414 + (1 - reveal) * 24), L("M0 -33H913", "#bccbb9", 3) +
        T(a, 0, 73, en ? 52 : 54, ink, 630) + T(b, 0, 170, en ? 52 : 54, ink, 630) +
        L("M0 234H913", "#bdcbb9", 3) + T(en ? "POSTCARDS TO MY PAST SELF" : "给五年前的自己", 0, 332, 42, forest, 660) +
        G(M(864, 311), '<circle r="48" fill="' + ink + '"/>' + L("M-19 0H18L2 -16M18 0L2 16", warm, 6)), index === 0 ? 1 : .25 + .75 * reveal);
    const end = G(M(83, 1366), markCode(lang, 0, 0, 379) + T(a, 417, 97, en ? 41 : 43, ink, 700) +
        T(en ? "Choose your age and" : "填个年龄，选选", 417, 167, 45, forest, 550) + T(en ? "what mattered then." : "那时的处境。", 417, 227, 45, forest, 550) +
        T(en ? "108 decisions" : "108 个窗口", 417, 340, 50, red, 740, "start", true));
    const frame = R(0, 0, 1080, 1920, "#f8f2e3") + top + title + postage + (last ? end : hand) +
        repeat(5, i => R(86 + i * 184, 1833, 166, 9, i <= index ? forest : "#cdcbbf", 4));
    return '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920" aria-hidden="true">' + frame + '</svg>';
}

const dictionaries={
  "zh": {
    "brand": "人生窗口期",
    "switch": "English",
    "title": "写给五年前的自己",
    "over": "第 04 张　·　轮到你了",
    "page": "如果能往回寄一句话，你写什么？ · 人生窗口期",
    "desc": "看看三张明信片。第四张留给你，写下当年最想听的一句话，在本机做成一张图。",
    "nojs": "打开浏览器的 JavaScript 即可写卡。也可以直接看",
    "intro": "想想五年前做过的一个决定。知道了后来的事，你会给那时的自己捎一句什么话？",
    "dear": "给那年的我，",
    "place": "下次拍全家福，记得开倒计时。翻了三本相册，都没找着爸。",
    "hint": "请省去姓名、单位和联系方式。",
    "choose": "挑一枚邮票",
    "theme0": "远方",
    "theme1": "老照片",
    "theme2": "一起住",
    "theme3": "第一单",
    "make": "预览明信片 →",
    "lookup": "先查当年的三件事 ↗",
    "private": "写下的话只留在这一页，刷新就会清空。预览后可以存成图片。",
    "movie": "五年前的三张卡",
    "play": "▶ 播放",
    "pause": "Ⅱ 暂停",
    "again": "↻ 重播",
    "seek": "调整播放位置",
    "sound": "打开音乐",
    "mute": "关闭音乐",
    "transcript": "看文字版",
    "talk": "三张都没说中？",
    "counter": "说说哪一句对你没用，或者当年要是知道哪件事，你会换一种选法。",
    "contribute": "给指南挑错 ↗",
    "stories": "逛故事广场 ↗",
    "adult": "公开分享限成年人。投稿需在 GitHub 另行提交，账号和正文会公开。请勿写入可识别他人或未成年人的信息。",
    "friend": "想听听老朋友的答案？",
    "blank": "把空白卡发给朋友。链接里没有你写的字，也没有你选的邮票。",
    "share": "分享空白卡",
    "copy": "复制空白链接",
    "copied": "已复制空白卡链接。",
    "fallback": "选择下方的链接，手动复制。",
    "manual": "空白卡网页链接",
    "footer": "108 个窗口  /  22 种处境　年龄只作参考。",
    "rules": "方法与隐私 ↗",
    "preview": "你的第四张明信片",
    "edit": "回去修改",
    "alt": "明信片预览，包含你刚才写的一句话。",
    "saved": "图片里会有你写的话。二维码只打开空白查询页。保存前，请检查有没有不想公开的信息。手机上也可以长按图片保存。",
    "save": "保存图片 ↓",
    "empty": "先写一句自己的话，再预览。",
    "long": "超出卡片容量了，请缩短一点再预览。",
    "failed": "浏览器这次没能生成图片。文字还在，请再试一次。",
    "audioFail": "音乐暂时无法播放，可以继续看无声版。",
    "generated": "写给五年前的自己",
    "scan": "扫码查当年的三件事",
    "limit": "字"
  },
  "en": {
    "brand": "Is Now the Right Time?",
    "switch": "中文",
    "title": "Five years back",
    "over": "POSTCARD 04 · YOUR TURN",
    "page": "What would you tell yourself five years ago? · Is Now the Right Time?",
    "desc": "Three postcards, then one for you to write. Make a private card on this device. No account needed.",
    "nojs": "Enable JavaScript to write a postcard, or visit",
    "intro": "Think of a choice you made five years ago. Knowing what you know now, what would you tell yourself?",
    "dear": "Dear past me,",
    "place": "Use the camera timer. I went through three family albums and couldn’t find Dad in a single photo.",
    "hint": "Leave out names and contact details.",
    "choose": "Choose a stamp",
    "theme0": "The coast",
    "theme1": "Old photo",
    "theme2": "Moving in",
    "theme3": "First client",
    "make": "Preview my card →",
    "lookup": "Get my three cards ↗",
    "private": "Your words stay on this page. A refresh clears them. Preview your card to save a picture.",
    "movie": "Three postcards",
    "play": "▶ Play",
    "pause": "Ⅱ Pause",
    "again": "↻ Replay",
    "seek": "Playback position",
    "sound": "Music on",
    "mute": "Music off",
    "transcript": "Read the transcript",
    "talk": "Did we miss the point?",
    "counter": "Tell us which suggestion fell flat, or what you wish you’d known before you made the call.",
    "contribute": "Suggest a change ↗",
    "stories": "Read the stories ↗",
    "adult": "Public contributions are for adults only. Posting on GitHub is a separate step and makes your account name and text public. Leave out personal details and information about minors.",
    "friend": "What would a friend write?",
    "blank": "Send a blank card. The link leaves out your words and the stamp you chose.",
    "share": "Share a blank card",
    "copy": "Copy blank link",
    "copied": "Blank link copied.",
    "fallback": "Select the link below and copy it.",
    "manual": "Blank postcard link",
    "footer": "108 decisions / 22 situations. Ages are a rough guide.",
    "rules": "Method & privacy ↗",
    "preview": "Your fourth postcard",
    "edit": "Edit",
    "alt": "A postcard with the words you just wrote.",
    "saved": "The picture includes your words. The QR code opens a blank questionnaire. Review the text before saving. On mobile, you can also press and hold the image.",
    "save": "Save picture ↓",
    "empty": "Write a sentence before previewing your card.",
    "long": "Your note is a little too long to fit. Please shorten it and try again.",
    "failed": "This browser couldn’t make the picture. Your words are still here. Please try again.",
    "audioFail": "Music is unavailable. You can still watch without sound.",
    "generated": "A note to my past self",
    "scan": "Find your three cards",
    "limit": ""
  }
};
// Input is kept out of the animation, DOM markup, URLs, metadata and storage.
// The PNG is generated only after a click. Its QR is the unfilled public form.
const by = id => document.getElementById(id)
let lang = document.documentElement.lang === 'en' ? 'en' : 'zh'
const rootUrl = 'https://pkuhanchao-lgtm.github.io/LifeWindows/'
const pageURL = code => rootUrl+'fourth-card'+(code==='en'?'-en':'')+'.html'
const homeURL = code => rootUrl+(code==='en'?'en/':'')
const copyText = key => dictionaries[lang][key]
const words = by('words'), alertBox=by('error'), modal=by('modal')
let stampNo=0, pending=0, output=''
const maxUnits=140
const strip = s => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/gu,'').trim().replace(/\s+/gu,' ')
const units = s => typeof Intl.Segmenter==='function' ? [...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(s)].map(g=>g.segment) : Array.from(s)
function problem(message=''){
  alertBox.hidden=!message; alertBox.textContent=message
}
function updateCount(){
  const n=units(strip(words.value)).length
  by('limit').textContent=n+' / '+maxUnits
  by('limit').dataset.error=String(n>maxUnits)
  words.setAttribute('aria-invalid',String(n>maxUnits))
  problem(n>maxUnits?copyText('long'):'')
}
const stamped = (n,en)=>'<svg viewBox="0 0 944 666" width="944" height="666" xmlns="http://www.w3.org/2000/svg">'+
  R(0,0,944,666,'#fffef7')+'<rect x="15" y="15" width="914" height="636" stroke="#93aa9b" stroke-width="15" stroke-dasharray="18 18" fill="none"/>'+
  G('translate(42 43)',view('stamp-crop',n===0?sea(2.13):stampArt(n,3.24,en)))+'</svg>'
function setPostage(n){
  stampNo=n
  by('stamp').innerHTML=stamped(n,lang==='en')
  document.querySelectorAll('[data-theme]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.theme)===n)))
}
const canvasFace = 'Georgia, "Songti SC", "Noto Serif CJK SC", "PingFang SC", "Microsoft YaHei", serif'
function wrap(ctx,content,maxWidth){
  const allowed=piece=>ctx.measureText(piece).width<=maxWidth
  const tokens=content.match(/[A-Za-zÀ-ž0-9]+(?:['’\-][A-Za-zÀ-ž0-9]+)*|[^A-Za-zÀ-ž0-9]+/gu)||[]
  const chunks=tokens.flatMap(token=>/^[A-Za-zÀ-ž0-9]/.test(token)&&allowed(token)?[token]:units(token))
  let line='';const rows=[]
  for(const chunk of chunks){
    if(!allowed(chunk)) return null
    if(!line&&chunk===' ')continue
    if(line && !allowed(line+chunk)){
      if(/^[，。、！：；,.!?？）》”’]/u.test(chunk)){
        const previous=units(line.trimEnd())
        const last=previous.pop()
        if(previous.length && allowed(last+chunk)){
          rows.push(previous.join('').trimEnd());line=last+chunk;continue
        }
      }
      rows.push(line.trimEnd());line=''
    }
    line=(line+chunk).trimStart()
  }
  if(line)rows.push(line)
  return rows
}
function fit(ctx,txt){
  for(let size=72;size>=38;size-=2){
    ctx.font='600 '+size+'px '+canvasFace
    const rows=wrap(ctx,txt,1390),space=Math.floor(size*1.53)
    if(rows && rows.length*space<=426 && rows.every(line=>ctx.measureText(line).width<=1390))return {size,space,rows}
  }
  return null
}
function qrOn(ctx,language){
  const rows=codes[language].rows,px=6,side=(rows.length+8)*px
  const x=1494-side,y=1113-side
  ctx.fillStyle='white';ctx.fillRect(x,y,side,side)
  ctx.fillStyle=ink
  rows.forEach((row,i)=>[...row].forEach((m,j)=>{if(m==='1')ctx.fillRect(x+(j+4)*px,y+(i+4)*px,px,px)}))
}
function stampPicture(n,en){
  return new Promise(resolve=>{
    const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null)
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(stamped(n,en))
  })
}
async function renderCard(content,n,language){
  const en=language==='en',d=dictionaries[language]
  const canvas=document.createElement('canvas');canvas.width=1600;canvas.height=1200
  const ctx=canvas.getContext('2d')
  if(!ctx)throw Error('canvas unavailable')
  ctx.fillStyle='#f0eedf';ctx.fillRect(0,0,1600,1200)
  ctx.fillStyle='#fffbef';ctx.fillRect(25,25,1550,1150)
  ctx.strokeStyle='#a4b8a5';ctx.lineWidth=2;ctx.strokeRect(35,35,1530,1130)
  const draw=(s,x,y,size,col,weight=650,face=canvasFace)=>{
    ctx.fillStyle=col;ctx.font=weight+' '+size+'px '+face;ctx.fillText(s,x,y)
  }
  const stamp=await stampPicture(n,en)
  if(stamp){ctx.save();ctx.translate(1180,70);ctx.rotate(.054);ctx.drawImage(stamp,0,0,320,226);ctx.restore()}
  else{ctx.fillStyle=forest;ctx.fillRect(1260,76,212,180);draw('−5',1305,195,85,'#ffffff')}
  ctx.strokeStyle='#994b2e';ctx.globalAlpha=.55;ctx.lineWidth=4
  for(let j=0;j<3;j++){
    const y=201+j*16;ctx.beginPath();ctx.moveTo(1002,y);ctx.bezierCurveTo(1052,y-23,1098,y+32,1161,y);ctx.bezierCurveTo(1200,y-19,1239,y+24,1282,y-9);ctx.stroke()
  }
  ctx.globalAlpha=1
  draw('04   /   '+d.generated,105,144,43,red,680,'system-ui, sans-serif')
  draw(d.dear,105,293,78,forest)
  const metrics=fit(ctx,content)
  if(!metrics)throw Error('size')
  const {size,space,rows}=metrics
  const start=364+Math.floor((425-rows.length*space)/2)
  rows.forEach((row,i)=>{
    draw(row,105,start+size+i*space,size,ink,600)
    ctx.fillStyle='#d4dfd3';ctx.fillRect(105,start+size*1.33+i*space,1390,2)
  })
  ctx.fillStyle='#9fb7a7';ctx.fillRect(105,829,1390,2)
  draw(d.brand,105,970,61,ink,770)
  draw(d.scan+'  ↗',105,1071,42,forest,540,'system-ui, sans-serif')
  qrOn(ctx,language)
  return canvas.toDataURL('image/png')
}
const makeCard = async()=>{
  const content=strip(words.value)
  if(!content||units(content).length>maxUnits){
    words.setAttribute('aria-invalid','true')
    problem(copyText(content?'long':'empty'));words.focus();return
  }
  halt()
  const token=++pending
  by('make').disabled=true
  try{
    const uri=await renderCard(content,stampNo,lang)
    if(token!==pending)return
    if(!uri.startsWith('data:image/png;base64,'))throw Error('PNG unavailable')
    problem();output=uri;by('made').src=output;by('save').href=output
    if(typeof modal.showModal==='function')modal.showModal()
    else{modal.setAttribute('open','');modal.scrollIntoView({block:'center'});by('edit').focus()}
  }catch(e){problem(copyText(e.message==='size'?'long':'failed'))}
  finally{by('make').disabled=false}
}
function clearImage(){
  output='';by('made').removeAttribute('src');by('save').removeAttribute('href')
}
by('edit').onclick=()=>{
  if(typeof modal.close==='function')modal.close()
  else modal.removeAttribute('open')
  clearImage();words.focus()
}
modal.addEventListener('close',clearImage)
by('make').onclick=makeCard
words.addEventListener('input',()=>{pending++;updateCount()})
by('choices').addEventListener('click',event=>{
 const button=event.target.closest('[data-theme]')
 if(button){pending++;setPostage(Number(button.dataset.theme))}
})
const screenEl=by('screen'),audio=by('tune'),seek=by('seek'),play=by('play')
let frameNo=0,singing=false,playing=false,origin=0,request=0
const duration=cuts[cuts.length-1]
function show(frame,force=false){
 const next=Math.min(duration-1,Math.max(0,Math.floor(frame)))
 if(frameNo===next&&!force)return
 frameNo=next
 let i=0;while(i<cuts.length-2&&cuts[i+1]<=next)i++
 const local=next-cuts[i],span=cuts[i+1]-cuts[i]
 screenEl.innerHTML=paint(i,local/30,lang)
 const fade=Math.min(i===0?1:.27+.73*local/5,i===4?1:.27+.73*(span-1-local)/5,1)
 screenEl.firstElementChild.setAttribute('opacity',String(fade))
 const elapsed=next>=duration-1?24:Math.floor(next/30)
 seek.value=String(next);by('seconds').textContent='0:'+String(elapsed).padStart(2,'0')+' / 0:24'
 seek.setAttribute('aria-valuetext',by('seconds').textContent)
 updatePlayer()
}
function updatePlayer(){
 play.textContent=copyText(playing?'pause':frameNo===duration-1?'again':'play')
 by('sound').textContent=copyText(singing?'mute':'sound')
 by('sound').setAttribute('aria-pressed',String(singing))
}
function audioFromFrame(){
 if(singing&&playing){
  const noAudio=()=>{
   if(!playing||!singing)return
   singing=false;audio.pause();updatePlayer();by('notifyAudio').textContent=copyText('audioFail')
  }
  try{
    by('notifyAudio').textContent=''
    audio.currentTime=frameNo/30; audio.volume=.76
    const p=audio.play();if(p)p.catch(e=>{if(e.name!=='AbortError')noAudio()})
  }catch{noAudio()}
 }else audio.pause()
}
function tick(now){
 if(!playing)return
 const pos=(now-origin)*30/1000
 show(pos)
 if(pos>=duration-1)halt()
 else request=requestAnimationFrame(tick)
}
function halt(){
 if(playing){cancelAnimationFrame(request);playing=false;audio.pause();updatePlayer()}
}
play.onclick=()=>{
 if(playing){halt();return}
 if(frameNo===duration-1)show(0)
 playing=true;origin=performance.now()-frameNo*1000/30;updatePlayer()
 audioFromFrame();request=requestAnimationFrame(tick)
}
by('sound').onclick=()=>{singing=!singing;updatePlayer();audioFromFrame()}
seek.oninput=()=>{show(Number(seek.value),true);origin=performance.now()-frameNo*1000/30;audioFromFrame()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()})
window.addEventListener('pagehide',halt)
async function blankCopy(){
 const url=pageURL(lang);by('manual').hidden=true
 try{await navigator.clipboard.writeText(url);by('notify').textContent=copyText('copied')}
 catch{by('notify').textContent=copyText('fallback');by('manual').value=url;by('manual').hidden=false;by('manual').select()}
}
by('share').onclick=async()=>{
 try{await navigator.share({title:copyText('page'),url:pageURL(lang)})}
 catch(e){if(e.name!=='AbortError')await blankCopy()}
}
by('copy').onclick=blankCopy
function localize(){
 const en=lang==='en',d=dictionaries[lang],other=en?'zh':'en'
 document.documentElement.lang=en?'en':'zh-CN'
 document.title=d.page
 document.querySelectorAll('[data-s]').forEach(el=>{el.textContent=d[el.dataset.s]})
 words.placeholder=d.place
 by('made').alt=d.alt;by('manual').setAttribute('aria-label',d.manual)
 by('change').textContent=d.switch;by('change').lang=other;by('change').hreflang=other
 by('change').href=pageURL(other)
 by('home').href=homeURL(lang);by('stories').href=homeURL(lang)+'#stories'
 by('lookup').href=codes[lang].url;by('rules').href=homeURL(lang)+'#guide'
 by('manual').hidden=true;by('notify').textContent='';by('notifyAudio').textContent=''
 by('share').hidden=typeof navigator.share!=='function'
 seek.setAttribute('aria-label',d.seek)
 by('textList').replaceChildren(...phrases[lang].map((p,i)=>{
  const li=document.createElement('li')
  li.textContent=p.slice(0,i===4?2:4).join(en?' ':'');return li
 }))
 setPostage(stampNo);updateCount();show(frameNo,true)
}
by('change').onclick=event=>{
 if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
 event.preventDefault();pending++;lang=lang==='en'?'zh':'en';localize()
}
localize()

})();