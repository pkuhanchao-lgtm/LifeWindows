# 怎样使用这份项目

## 想直接用

- [在线版](https://pkuhanchao-lgtm.github.io/LifeWindows/)支持手机和电脑。第一次查询默认显示 28 岁，请改为自己想看的年龄。输入一到三种处境，再看建议先做的事。点开任何窗口，就能继续到故事、目标、复盘和补救。
- [离线互动版 ZIP](https://pkuhanchao-lgtm.github.io/LifeWindows/downloads/LifeWindows-offline.zip)解压后包含中文版 `LifeWindows.html` 和英文版 `LifeWindows-en.html`。把两个文件放在同一目录，用支持 JavaScript 的浏览器打开。手机的文件预览可能限制脚本或持久保存，建议使用在线版并按需添加至主屏幕。
- [中文对照册](../downloads/LifeWindows-evidence.pdf)与[英文对照册](../downloads/LifeWindows-evidence-en.pdf)各 38 页。第 1 至 2 页是目录，之后每页一组，点击来源或扫描二维码核查。可直接阅读[GitHub 文字版](../evidence.md)。
- [PDF 手册](../downloads/LifeWindows.pdf)适合打印。第 3 页按处境选题，第 4 页挑故事，第 79–80 页是空白练习。篇名、目录和页脚均可点。第 81–82 页有核查资料。
- [EPUB 电子书](https://github.com/pkuhanchao-lgtm/LifeWindows/raw/refs/heads/main/downloads/LifeWindows.epub)适合在电子书阅读器中调字号。将文件导入支持 EPUB 3 的应用，从目录选处境。
- [108 张 Anki 文本卡](../downloads/LifeWindows.tsv)用 UTF-8 保存。选择下载原文件，在桌面版 Anki 里导入，以制表符分隔，三列分别映射为正面、背面和标签。每一张的正面写信号，背面有起步、补救和链接。
- 仓库本身也可直接读。[按年龄](../book/age.md)、[按处境](../book/README.md)、[按故事](../stories/README.md)都能开始。[Issues](https://github.com/pkuhanchao-lgtm/LifeWindows/issues) 收录带窗口编号的公开投稿和编辑提问。手机上点“筛选”可以切换排序、来源、栏目、年龄和视角。点“加载公开投稿”后才会联网获取这些内容。[自由讨论区](https://github.com/pkuhanchao-lgtm/LifeWindows/discussions)用于交流与问答，不会自动收录到故事广场。

## 两种语言共用编号

[Is Now the Right Time? 英文首页](../README.en.md)提供英文互动版、108 篇正文、22 种处境、年龄表、45 篇虚构示范、转岗问句、公开投稿说明及下载。相同编号对应同一选择。在线切换语言时沿用该浏览器中的已存记录，个人文字保持原样。在不同文件间切换时，浏览器可能使用独立存储，换文件前请先备份。

## 把记录带走

打开“我的进度 → 数据与设置 → 加密导出”。选独立的长口令，确认两次。妥善保管文件和口令。换浏览器或换设备时选择“导入备份”，先核对记录数量，再确认覆盖。导入前请先导出现有记录。文件上限 12 MB。旧记录损坏时先下载原始备份，避免在原处写入新内容。

本应用的备份格式仅用于网页和离线版之间迁移。不要把 iPhone 的系统备份、账户凭据或别人的记录放进来。[了解数据流向](../PRIVACY.md)

## 本地工具和 Codex 技能

用 GitHub 的 Code 菜单下载完整仓库，解压后进入项目根目录。需要 Node.js 20 或更新版本。查询本身不依赖第三方包。下面使用虚构条件，注意终端历史可能保留参数。

```sh
node skills/life-windows/scripts/lookup.cjs --list
node skills/life-windows/scripts/lookup.cjs --en --age 31 --tag switch --tag parenting
node skills/life-windows/scripts/lookup.cjs --age 31 --tag 转行 --tag 育儿 --gender 女
node skills/life-windows/scripts/lookup.cjs --find 父母
node skills/life-windows/scripts/lookup.cjs --id W085
node skills/life-windows/scripts/lookup.cjs --age 42 --tag 转行 --due W022=2027-02-16 --json
```

如需 Codex 使用，保留完整 [life-windows](../skills/life-windows/SKILL.md) 目录和下属资源，按所用客户端的技能安装方式添加整个目录。示例请求如下。

> 用 $life-windows 帮我看看，我在考虑转行，工作日又必须准时去接孩子，试哪一步最能让我看清这份工作？请同时写出我暂时不转的理由。

命令行查表在本地运行。提交给 AI 助手的消息如何处理取决于所使用的服务，请勿在提示词里粘贴私人日记。

## 修改内容或界面

| 位置 | 负责的内容 |
| --- | --- |
| [content](../content/) | 108 条窗口、22 种处境、示范故事、自我照顾和核查资料的原始 JSON |
| [content/en](../content/en/) | 按固定编号维护英文正文，界面采用构建期短语表，读者的文字保持原样 |
| [tools/english.py](../tools/english.py) | 组合英文数据并编译界面，缺少翻译时中止构建 |
| [app](../app/) | 网页组件、样式、排序、日期处理、帖子解析、本机备份验证和离线缓存 |
| [tools/build.py](../tools/build.py) | 组装网页、脚本哈希、离线文件、技能资料、原生读本、投稿模板和 EPUB |
| [tools/readers.py](../tools/readers.py) | 手册、按年龄索引、同题故事、6 个故事模板、资料页和 TSV |
| [content/evidence.json](../content/evidence.json) | 一组一编号。中英文共用主题映射、来源、核对日期和图表数字。修改后重跑构建与 PDF 检查。 |
| [tools/printbook.py](../tools/printbook.py) | 可打印版本的版面、二维码和书签 |
| [tests](../tests/) | 规则、边界、模拟网页交互、导出、站内链接和文件校验 |

不要直接改自动生成的文件。普通构建只需 Python 3.10+ 标准库。开发测试需要 Node.js 20+。

```sh
python3 tools/build.py
python3 tools/build.py --check
npm ci --ignore-scripts
npm test
python3 -m http.server 8317 --bind 127.0.0.1
```

在浏览器访问 `http://127.0.0.1:8317/`。自动测试会使用 jsdom 中的独立存储和模拟 GitHub 响应，不发送真实 Issue。测试不会读本机浏览器的个人记录。

### 重建印刷版

取用 [Google Fonts 的 Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc) 可变 TrueType 文件，以 `NotoSansSC.ttf` 保存在项目外。首版文件的 SHA-256 为 `a3041811a78c361b1de50f953c805e0244951c21c5bd412f7232ef0d899af0da`。[字体许可](OFL-NotoSansSC.txt)仅适用于字体。

```sh
python3 -m venv .venv
.venv/bin/python -m pip install reportlab==4.4.10 fonttools==4.69.1
.venv/bin/python tools/fonts.py ../NotoSansSC.ttf dist/fonts
.venv/bin/python tools/qr.py
python3 tools/build.py
.venv/bin/python tools/printbook.py --body dist/fonts/noto-420.ttf --bold dist/fonts/noto-700.ttf
.venv/bin/python tools/print_en.py
.venv/bin/python tools/print_evidence.py --body dist/fonts/noto-420.ttf --bold dist/fonts/noto-700.ttf
```

分享卡上的二维码仅使用公开链接，换域名时应先更新二维码矩阵。PDF 与其他产物分开构建。窗口、故事或资料改变后，请同时重建 PDF 并检查印刷页。若改变条目数量，需同步修改索引、校验、模板编号、页码说明和相应测试。

## 托管和边界

页面使用静态文件与哈希路由。设置 GitHub Pages 的发布源为主分支根目录，开启 Issues。自建副本如需接入自己的社区，请同步替换网站地址、GitHub 仓库路径、公开接口路径以及服务工作线程的作用域，重建全部产物并检查链接。不希望接入公开社区时，使用个人离线文件且不点击联网入口即可。

仓库公开提供阅读、使用和协作入口。没有对整个项目统一授予额外的开源或商业转载许可。第三方资料及读者投稿分别由原权利人管理。
