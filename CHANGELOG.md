# Changelog

本文件记录本仓库各 skill、资源目录、证据层与站点的版本变更。除非另注，`## [X.Y.Z]` 形式的条目指 `design-studio` suite；其他 skill 的条目以 `## <skill 名称> [X.Y.Z]` 标注。

版本号遵循语义化版本（SemVer），作用于 suite 契约（模式、交付物、产出目录结构、reference 路径）：

- MAJOR：契约的破坏性变更（模式名、交付物格式、reference 文件移除或重命名）。
- MINOR：新增 skill、新增能力、新增 reference、新增对指导有实质影响的分析来源。
- PATCH：措辞澄清、资源目录条目的增删改、易腐参考文件的例行复核。

`0.x` 期间契约仍在定型，MINOR 也可能调整契约，但仍会在此写明。从 1.0 起，任何移除都必须先在 `弃用登记` 下登记至少两个 MINOR 版本。

各 skill 的当前版本记录在对应 `SKILL.md` frontmatter 的 `metadata.version`；逐来源的抓取日期与复核期限见 `research/INDEX.md`（0.8.0 之前是 `analysis/SOURCE_INDEX.md`，已随 `analysis/` 删除）。下面旧版本条目里提到的路径保持原样，是当时的路径。

## [0.24.0] - 2026-12-27

三个技能共用已有的交接清单和截图。新增的检查不改变模式、交付目录和评审分数线。

- **design-studio 0.24.0**。新增 `scripts/handoff.mjs` 和离线对照页。设计者可以先用 `--plan` 补齐状态、目标与主题的截图文件名，交付前查漏行、重名、缺图、损坏和像素尺寸。交接模板、`handoff.md` 和 `render-and-look.md` 给出操作顺序和手工替代路径。
- **critique-design 0.6.0**。评审先按契约检查清单范围，再在机械复核阶段对照区域。评审任务书和验收报告明确记录缺口，区分文件齐备、画面还原和需另测的行为。像素差异只供定位。
- **implement-design 0.5.0**。实现者在写代码前核对截图范围，复拍后用 `--build` 查构建配对。对照页包含并排、叠加、差分和变化区域定位，旧证据不会被覆盖。
- **三方共用的检查**。`lint.mjs` 新增 `target-obscured` 警告，定位首屏上五点采样都未命中的控件和中心拦截元素。既有底线及退出码不变，仍需在运行界面确认。
- **验证**。`scripts/test-handoff.mjs` 纳入 `npm run test:scripts`，`scripts/test-skill-scripts.mjs` 增加遮挡用例。两个指引候选在 24 次局部回放中未达到事先约定的提升条件，均未纳入。对照及局限见[反馈日志](feedback/log.md)。

## 站点 - 2026-12-26

- 修复资源目录在手机底部面板和平板抽屉中无法打开外链的问题。`catalog.js` 只从资源链接读取条目 ID，网站、域名和文档链接都保留浏览器的原生跳转。
- `site.css`、`home.css` 和 `home.js` 扩大触屏导航、复制按钮与字架链接的点按区域。触屏上直接展开各小节，切换到鼠标时重新计算折叠范围。修正 901–1024 px 宽度下字架与校样栏的重叠。三页的语言切换按钮及 `site.js` 同步了可见标签和无障碍名称。
- `catalog.css` 与 `site.css` 让长筛选标签换行，应用筛选后避开吸顶搜索框，批注链接和登记表名称列也能整块点按。`skills.css` 扩大导览、参考文件和往期评测的链接。
- `scripts/smoke-site.mjs` 新增触屏回归、可选的 WebKit 运行方式和 JSON 报告中的附加检查明细。快速滚动漏掉的懒加载图片会在原有等待时间内重新进入视口。命令见 README，前后对照见[反馈日志](feedback/log.md)。本次只改站点及其验证工具，套件版本仍为 0.23.1。

## [0.23.1] - 2026-12-12

- 修复 P22。`capture.mjs --full` 拍摄手机和平板长页时保留触屏布局。`lib/capture-core.mjs` 按输入设备隔离浏览器，保持原视口和触点数。若截图后检测到触屏模拟丢失，该图标记为 `error`，整批退出码为 1。可去掉 `--full` 重拍视口。
- `lint.mjs` 恢复首屏以下的触屏文字对比度实测，沿用桌面端 12,000 CSS px 的取样上限。此前只按 CSS 计算的叠层文字可能新报低对比度。README 及 `render-and-look.md`、`color.md`、`materials.md` 同步说明。
- `scripts/test-skill-scripts.mjs` 检查整张 PNG 的首尾、触点数、桌面窄窗、登录复用、写请求、触屏模拟失效及对比度取样范围。对照结果见[反馈日志](feedback/log.md)。

## [0.23.0] - 2026-12-02

- P19 完成。新增 `evals/tools/run_cost.py`，从设计运行的最后一个 result 收集累计费用和各模型用量，更新 `run.json`。时长和重试历史保留，收集失败保留原文件。
- `evals/README.md` 收集步骤给出命令。`npm run test:evals` 使用双 result、多模型夹具验证读取、重跑、错误处理及进入汇总后的数字。

## iterate-design-lab [0.5.1] - 2026-12-02

- 目录与研究维护的四种操作从主入口移至同目录下的引用文件。维护技能正文从 200 行减至 147 行。G4 对该入口执行 150 行上限，回归夹具覆盖 150 和 151 行。

## [0.22.1] - 2026-12-02

- `capture.mjs --consent auto` 在 Shadow DOM 中按可见文案识别横幅。清理时保留透明、可点击穿透的菜单外壳，以及仍在显示的普通对话框和滚动锁。
- 邮件营销订阅框可以直接移除。TrustArc 和 Usercentrics 的两种实站按钮结构有了限定在 CMP 内的拒绝选择器。帮助和渲染参考同步说明了邮件订阅与普通对话框的处理。
- 10 个公开网站的成对截图观察、实际点击及写请求计数见 [反馈日志](feedback/log.md)。`test-skill-scripts.mjs` 用离线 DOM 夹具覆盖这些结构。

## iterate-design-lab [0.5.0] - 2026-12-01

- 增加仓库内的 Codex 调用入口，复用 Claude Code 维护流程。
- 引入 ai-agent-skill-lab 的基线对照、独立案例验收与否决记录。在 `evolve` 中比较设计输出，在新增的 `self-iterate` 中比较维护者对同一任务的实际处置。两个模式均沿用现有反馈日志与提案表。

## [0.22.0] - 2026-11-30

处理剩下的提案：4 条全部或部分实施（P14、P16–P18），1 条实测后关闭（P10），2 条不做或保持现状（P20、P21），新增 P22。P3、P4、P5、P19 保留。MINOR：`capture.mjs` 有新参数，新增一个打包脚本；模式名、交付物、产出目录与 reference 路径都不变。

可能影响现有用法的变化：

- `color_tools.py matrix --from` 一个配对都没查到时退出 2（原来是 0）。
- `capture.mjs` 带 `--storage-state` 或 `--login-script`（含路由表里的设置）时，默认的 `--consent auto` 不再移除任何横幅和浮层。登录后截公开网站要去掉横幅，用 `--consent dismiss`；它会点按钮，不要用在自己的应用上。

### 脚本

- `capture.mjs --touch`（路由表里写 `"touch": true`，P17）：600 px 及以上模拟触屏平板（粗指针、无悬停、桌面 UA），和 `lint.mjs --touch` 一致；`--no-touch` 可以覆盖路由表的设置。报告的 `touch` 也记录这种情况。
- `capture.mjs --full`：整页截图超过视口高度时，Chrome 会丢掉触屏模拟，拍到鼠标布局，手机尺寸也一样。这是原来就有的问题，这次才发现。现在有触屏截图带 `--full` 时会给出提示，`--help` 也写明了；修法见 P22。
- `capture.mjs`：带登录的运行视为自己的应用（P18）。横幅本身可能就是要评审的状态，自动移除会让它从截图里消失。
- `color_tools.py matrix --from`：没有查到任何配对时退出 2，并在 stderr 写明什么都没验证（P16）。空文件、读错文件、角色全在被跳过的块里，都不再算通过。
- 新增 `scripts/pack-skills.py`（P14）：为每个 skill 打一个可单独上传的 zip，放进 `dist/skills/`，SKILL.md 只保留 Agent Skills 规范允许的六个字段。`skills/` 里的源文件不变；`--check` 不写文件，已进 CI。

### 指引

- `process/render-and-look.md`：平板用 `--touch` 截图；触屏布局要看只拍视口的截图；带登录的运行默认不动横幅和浮层。
- `fundamentals/color.md`：写明 `matrix --from` 退出码 2 的含义。
- `README.md`：更新脚本表、打包命令和已知局限，`iterate-design-lab` 的版本由过时的 0.3.0 更正。`iterate-design-lab` 0.4.0 → **0.4.1**：发版时两个打包脚本都要通过 `--check`。`workbuddy/README.md` 加一句指向新脚本。

### 触发抽查（P10）

- 第一次在真实宿主里抽查：Claude Code 2.1.332、claude-opus-5-5，共 54 次会话，旁边装着另一个落地页设计 skill。
  - 宿主 D 的原话，0.13.0 和 0.21.1 的描述各 3 次，6 次都选了 design-studio，没有复现当时的选错。
  - 16 条冲突行用 0.21.1 的描述各 3 次：计分的 15 条（45 次会话）全部正确；不计分的 t038 三次都选了 critique-design。
  - 没有复现，所以描述不改。抢先的是哪个 skill 并不知道，这次用的是推测；这些数字不能当作触发率。
- 抽查脚本第一次跑时，没选 skill 就结束的 9 次会话都没记下结果；只看有结果的会话，会漏掉全部 `none`。修好后补跑了这 9 次。数据和局限见 `evals/run_triggers.md`。

### 验证

- 闸门 G1–G9、`npm run test:scripts`（70/70）、`test-color-tools.py`（18/18）、其余 Python 自测、`npm run test:evals` 和两个打包脚本的 `--check` 全部通过。
- 换回 0.21.1 的脚本，验证了 P16、P17、P18 各自的新用例都会失败；`--full` 提示的用例没有这样对照过。
- 官方 skill-creator 的 `quick_validate.py`：打包前三个 skill 都被拒绝，原因正是那 8 个字段；打包后三个副本都通过。解压比对，除 SKILL.md 去掉的字段外，其余文件逐字节相同。

### 未验证

- 没有实际上传到 claude.ai 或 Skills API。
- 改动只在 macOS 上跑过；Linux 和 Windows 要等 CI。

## [0.21.1] - 2026-11-30

第二轮评测重评两组（P15，主人批准）。PATCH：更正已发布的评测数据；skill 的内容不变，只改版本号。

- **为什么**：03-ios-consumer-screen 样本 2 和 06-redesign-legacy 样本 3 的事实表各有一条假的对比度失败（工具已在 0.21.0 修好），按诚实规则要重评。
- **怎么评**：跑之前定好，只评一次，结果不论好坏都计入。每组三位新评审，模型不变（claude-opus-5-5），沿用原来的图、标签映射和左右顺序，事实表用修好的工具重做。会话记录显示，每位评审都打开了包里的全部文件，没有读包外的文件。旧事实表和旧回复存进各组的 `superseded-facts-bug/`，不计入。
- **结果**：票数两次都是 3:0。总数仍是 6 份 brief、17:1 组、49:5 票。平均总分从 4.11 对 3.83 变成 4.10 对 3.79，分差从 0.28 变成 0.32，不到 0.5，仍是"没有明确差别"。
- **分差变化不能当作套件更好的证据**：两边的总分都降了；06 的旧界面没有变化，也没有事实表，却从 2.39 降到 1.89。可见新评审更严，原因分不清。原来的提示词没找到，这次按 `judging.md` 重建，并把带分数的回复示例换成中性占位符，因为缩成两组后示例会偏向套件；宿主版本也变了。
- **同步更新**：`results.json`（由 `aggregate.py` 生成）、报告、`research/field/evals-2026-09-28.md`、研究日志、主题 09、README、首页和 `showcase.json`。展示数据由脚本计算，先用旧结果复算出原来的 6 行，再换成新数。`judging.md` 12.1 附注了重算后的数，12.10 加了保存提示词和使用占位符的要求。
- **第三轮规则补一条**（`judging.md` 12.9，主人让 agent 决定要不要改）：每个评审组用同一模型、同一宿主版本，一批评完整轮，提示词原样保存。评完才发现协议出错时，这个评审组要把整轮重评，不再只重评出错的那组。原因就是这次重评：只换两组会把两种评审条件混在一起。其余规则不变。
- **没做的**：说明核对没有重做；6 个评审会话没有计量花费；其余 16 组没有重评。

## [0.21.0] - 2026-11-30

对全仓做了一次审计：12 个维度，每条发现都由另一个 agent 独立复核，198 条里有 1 条被驳回。这一版逐条处理其余发现：能修的已修；要改契约、默认行为或已发布数据的，写进 `feedback/proposals.md`（P14–P21）。MINOR：`capture.mjs` 等脚本有新能力，指引有实质变化；模式名、交付物、产出目录与 reference 路径都不变。

可能影响现有用法的变化：

- `capture.mjs --consent auto`（默认）只点已知 cookie 横幅工具的按钮，保留没提到 cookie 等字样的对话框；要连对话框一起清掉，用 `--consent dismiss`，但不要用在自己的应用上。
- `capture.mjs` 的空列表（原来以 0 退出）和多种用法错误现在退出 2；`--freeze` 拒绝写入含有本次不会写入的 PNG 的目录。
- `lint.mjs --above-fold` 里对不上任何运行的尺寸，在有运行没有清单时按用法错误退出（2）。`lint.mjs` 会报出以前漏掉的对比度问题（触屏高页面、半透明固定栏），被裁掉的横向溢出从底线失败改为警告。
- `color_tools.py matrix --from` 会报出以前因变体块、明暗误判或透明色而漏掉的失败。
- `catalog.py` 写错过滤值时报错，不再显示 0 条匹配。

### 截图（capture.mjs、shot.sh、lib/capture-core.mjs）

- `capture.mjs --consent auto`（默认）只点已知 cookie 横幅工具的按钮，按文字认出来的按钮一概不点：审计在 app.localhost 上复现过它替人点“继续”、发出一次 POST，复查又发现文字提到“个人信息”或 consent 的应用对话框仍会被点。其余同意类浮层和订阅浮层直接移除，不点击。只有提到 cookie、GDPR、CCPA 或 tracking technologies 的对话框会被移除，其他对话框原样保留。在预发或生产环境截自己的应用，要用 `--consent keep`。
- `capture.mjs` 识别的本地主机扩大为：大小写不敏感，覆盖 `*.localhost`、`*.test`、`*.local`、`*.internal` 与 100.64/10。`localhost.example.com`、`127.evil.com` 这类主机名不再误判为本地。
- `lib/capture-core.mjs` 的墙检测：Cloudflare、CloudFront 后面的 404 / 410 判为 error（页面已失效），不再判为 wall。`shoot-catalog` 因此不再把失效页面重试 30 秒后保留旧缩略图并记为 ok。
- 设计出来的错误、404、无权限状态可以被截图通过：本地文件不再按标题和文字判为墙；http 路由在 routes.json 里设 `"expect": "error"` 即可，HTTP 状态与错误文案放行并写进报告。CDN 或反爬墙返回的状态、人机验证标记与文案、验证码、登录跳转照旧判失败。
- `capture.mjs --sheet` 超过 Chrome 可绘制的 16384 px 时分页为 `contact-sheet-1.png`、`-2.png`……，不再把底部画成顶部的重复且照样退出 0；`--full` 截图在接触表上只显示前 1280 px。
- `capture.mjs` 每次截图前先删掉同名旧 PNG：失败的截图不会再在接触表里显示上一轮的图。`--freeze` 拒绝写入已有本轮之外 PNG 的目录（退出 2）。
- `capture.mjs` 的用法错误统一退出 2，并给出一行说明。覆盖：`--dpr`、`--timeout`、`--concurrency` 非正数或非数字（原先 0 和 abc 被静默换成默认值），时区写成 `+08:00`，storage state 为空或结构不对，routes JSON 语法错误，`--out` 指向一个文件。原先这些情况是退出 1 加堆栈；第一张页面打开之后才删上一轮的报告，所以没能开跑的运行不会动它。
- `capture.mjs` 遇到空的视口、主题或状态列表，以及空的 routes，按用法错误退出 2，不再“0/0 ok”退出 0。
- `capture.mjs --help` 写清优先级：`--viewports`、`--themes`、`--no-touch` 覆盖路由自己的值；路由自己的 `states` 与 `ready` 优先于 `--states` 与 `--ready`。
- `capture-report.json` 顶层记录本轮的 `dpr` 与 `full`。
- `capture.mjs` 的文件名保留中文等非 ASCII 字母（`首页-tab-全部-…png`），不再塌成 `page` 或百分号编码后互相撞名；撞名报错会指出是哪两条路由、哪两个状态。只差大小写的 id 也按撞名报错（macOS、Windows 上它们是同一个文件）。
- `capture.mjs` 每张截图设上限（`--timeout` 的 10 倍，默认 300 秒）：主线程卡死的页面判为 error（timed out），整轮照样写出报告，不再无限挂起。
- `capture.mjs` 记录页面的 console 错误与资源加载失败（缺字体、缺样式表、缺脚本），写进报告的 `console_errors` 并在日志里给出警告，不判失败。
- routes.json 以目录为 base 时，以 `/` 开头的路径在目录内解析，不再落到文件系统根目录。目标或路由是目录时退出 2，不再把 Chrome 的目录列表当成合格截图。
- `capture.mjs --build-stamp` 含 `&`、`<`、`>` 的戳记能匹配页面上的文字，不再误判为 stale-build。
- `capture.mjs` 缺 Playwright 时打印的 npx 命令给参数加引号，路径带空格、取值带空格或 `?` 时也能直接粘贴运行。
- `shot.sh --full` 在没有 npx 时，500 px 以下的尺寸也走定尺 iframe，390 宽按 390 排版，不再按 500 排版再裁成 390。
- `shot.sh` 的状态变体名在丢字符时（如 `?tab=全部`、`?tab=已读`）附加校验和，两个变体不再互相覆盖。
- `shot.sh` 支持用 `CHROME` 指定浏览器，并会查找 `~/Applications`。在 Windows（Git Bash、MSYS、Cygwin）上明确退出 2 并指向 capture.mjs；找不到浏览器时说明查过哪些位置。

### 界面检查（lint.mjs）

- `lint.mjs` 触屏运行恢复像素实测：整页截图会丢掉触屏模拟，0.19.0 的保护随后把样本全部作废，高于一屏的页面一行都测不到。现在触屏运行只截首屏并测首屏内的文字，首屏以下仍用计算值（`--help` 已写明）；无障碍名称和中日韩字体改在截图前读取。审计在系统 Chrome 158.0.8127.37 和 Playwright 自带的 Chromium 153.0.8010.12 上都复现了这个切换。
- `lint.mjs` 对比度：页面上方的跳转链接不再按页首像素判成 1.00:1（本仓库三个文档页因此误报）；半透明固定栏里的文字现在也实测；覆盖至少 90% 视口且不接收指针事件的装饰层（颗粒、色调），以及其中同样全屏且点击穿透的元素，算作背景；层里的 toast、面板和弹窗遮罩仍算遮挡。半透明分组内的文字按随分组淡化后的颜色计算；图片在分组后面、文字背景又不是不透明纯色时，报 `contrast-unverified`。
- `lint.mjs --above-fold`：清单里有尺寸对不上任何运行、同时又有运行没有清单时，按用法错误退出（退出码 2）；同一尺寸写多次会合并；通过时写明实际检查了哪些尺寸。逐个尺寸运行、每次都传整段契约的用法不受影响。
- `lint.mjs` 输出经管道时，超过 64 KB 的报告不再被截断：写完才退出，退出码不变，也不会多等。
- `lint.mjs` 横向溢出：按视口实际采用的 overflow 判断（取 html 的值，只有 html 两个方向都是 visible 时才取 body 的值）：内容确实被裁掉时，改报 `overflow-clipped` 警告，不再算底线失败；手机上仍能横向拖动的页面（例如只在 body 上设 hidden）仍算底线失败。
- `lint.mjs --touch` / `--platform` 在 600 px 及以上也模拟触屏（粗指针、无悬停，保留桌面 UA），按 `(pointer: coarse)` 放大的控件不再误报。
- `lint.mjs` 减少误报：禁用字段的占位文字不再检查对比度；铺满卡片的链接按卡片算点击区域；`img-alt` 认可 `aria-label`、`aria-labelledby`、`title` 和 SVG `<title>`，并跳过 `aria-hidden` 或 `inert` 里的图片；`safe-area` 能读出简写属性里的 `env()`；`cjk-lang` 沿 shadow host 向上找语言；设了 `font-synthesis-weight: none` 就不再报伪粗体；完全在视口宽度之外的省略号文字不再报告。
- `lint.mjs` 能读到 `file://` 页面链接的样式表、跨域样式表和 `@import` 的样式表（页面自己读不到的经 CDP 取文本），其中的关键帧和安全区规则不再漏掉。
- `lint.mjs` 减弱动效：切换后仍有动效没变时，再以减弱动效重新载入一次，只报两次都还在的动效；只在载入时读取该偏好的页面不再误报。有动效残留的页面，每次运行会多载入一次。
- `lint.mjs` 的近似值和数量预算按单次运行（同一视口、同一主题）判断，合并清单只用于展示；近似值的文字输出最多列 12 组，其余写成 `+N more`，JSON 的 `inventory` 里仍有完整列表。
- `lint.mjs` 大号粗体的门槛改为准确的 14pt（约 18.67 px），报告里的字号不再四舍五入；超过 40 个字符的行内代码也检查换行。
- `lint.mjs --help` 的 Not checked 补上对比度没有覆盖的文字：`::before` / `::after` 内容、字段值、textarea 和 select 的文字，以及 input 按钮的标签。
- `lint.mjs` 大页面更快：选择器和间距检查不再随元素数平方增长。12,000 组元素的测试页，整条命令从约 33 秒降到约 5 秒；在 4 个对照页上（其中一个另加 `--platform android`），点击区域类结果与原来一致。
- `lint.mjs` 的对比度比值向下取整到两位，4.4999 不再显示成 4.50。

### 颜色（color_tools.py）

- `color_tools.py matrix --from` 会把根级的变体块并进默认主题：`@media (prefers-contrast: more)`、`forced-colors`、`print`、`color-gamut: p3`、`min-width` 块，以及 `[data-theme="sepia"]` 这类具名主题，后出现的覆盖前面的，默认主题的失败因此被掩盖，退出码 0。现在这些块不进默认主题，逐个列在 `skipped block` 行（JSON 里是 `skipped_blocks`）；`--scope` 也能匹配 `@media` 条件，可单独检查某个变体（`--scope prefers-contrast`）。在夹具上复测：高对比块不再掩盖 `--text-muted` 2.53 与 `--border-strong` 1.47 两处失败，退出 1。
- `matrix --from` 判断明暗时搜的是整段选择器文本里的 dark / light 两个词：`:root, [data-theme=light]` 里的 token 在深色模式下消失，`:root:not([data-theme=dark])`（Pico CSS 的写法）被当成深色，浅色主题从来没查过。现在逐个选择器判断：带裸根选择器的列表两种模式都生效，`:not(<dark>)` 视为浅色。Pico 2.1.1 的浅色矩阵从 0 行变为 67 行。
- `matrix --from` 读取 Tailwind v4 的 `@theme`（含 `static`、`default`），按 `:root` 处理；`@theme inline` 只是别名，仍跳过。原来整块被忽略，退出 0，还提示给 token 改名。
- `matrix --from` 的角色识别：新增 `--mat-sys-` 前缀；`scrim`、`surface-tint`、`sidebar-primary` 和名字以 `-bold` 结尾的表面色归为填充色（`--text-bold` 一类文字仍要 4.5:1）；`text-on-accent` 一类按 on-X 与 X 配对；反色文字（`text-inverse`、`inverse-on-surface`）只与反色表面配对；`surface-variant` 算表面；`on-*-fixed-variant` 在 `*-fixed` 与 `*-fixed-dim` 上检查；`*-disabled` 只显示比值、不设下限。M3 官方基线浅色模式下那些从不出现的配对误报全部消失；一个配错色的 Angular Material 主题原来退出 0，现在报出 2.16、2.55、1.32 三处失败。
- `matrix --from` 不再静默丢掉 `transparent` 与只在页面里才能解析的值：`transparent` 参与计算（对背景 1.00），`currentColor` 与 CSS 系统色（Canvas、Highlight 等）列入 skipped 并提示在渲染页上检查。故意设为透明的 ui 角色现在会让检查失败，这是对原来错误放行的更正。
- 对比度比值改为向下取整到两位：4.4999 显示 4.49，不再显示成门槛值 4.50 后面跟一个 FAIL；JSON 的 `ratio` 与 `pass` 一致。`cvd` 的 OKLab 距离同样向下取整（0.0595 显示 0.059）。模板 `tokens.css` 的矩阵结构不变，个别数字小 0.01。
- `color-mix()` 的计算与浏览器一致：用混合空间写成的操作数保留自己的分量（灰色写明的色相、`none`），只对结果裁剪，支持 `shorter / longer / increasing / decreasing hue`；`oklch()` / `lch()` 的负彩度按 0 处理。token-formats 记录的 `in oklch` 色相拖拽（260 到 270）现在能复现。与 Chromium 对照 232 个颜色，零差异（原来 7 个不一致）。`scale` 输出无彩度的色阶时，色相写 `none`。
- 格式错误的颜色（`color()`、`color-mix()` 里空着的参数）与错误的 token 文件（参数个数不对的 `light-dark()`、非 UTF-8 文件）不再抛出 Python 回溯、以 1 退出（1 留给有配对不达标）：颜色与文件错误输出一行信息、退出 2，写错的 token 列入 skipped，矩阵照常完成。
- `color_tools.py --help`：APCA Lc 为负表示浅字深底，按 |Lc| 比较；`--neutral` 写明它限制的是 OKLCH 彩度 0.02，不是 HSB 饱和度；写明只有 text、ui、surface 三类能用参数强制指定。
- `color_tools.py --help` 的粗体大字门槛改为 18.67 px（14 pt）。

### 其他 skill 脚本

- `seed.py`：读简报与参考列表时忽略 UTF-8 BOM（Windows PowerShell 5.1 会写入）。原来 BOM 会让首行的 `# rut:` 注释变成第 1 条参考，可能被抽上方案板，所有 #N 错一位，带 BOM 的简报得到另一个种子键（审计发现）。非 UTF-8 文件（如 UTF-16）改为一行提示“另存为 UTF-8”，不再抛出 traceback。
- `feedback_status.py`：只有宿主的插件布局（`plugins/cache/…`、`plugins/marketplaces/…`）才算插件安装。原来检出所在路径里任何一层叫 `plugins`，都会被误判为插件安装、反馈收集显示关闭（审计发现）。
- `text_to_path.py`：字距按字符簇计算。`--pairs` 对连字也生效（"fin" 里的 `in`），`--tracking` 不再把组合附加符号推离字母，`data-char` 写出整簇文字（连字写 `fi`），从未生效的字偶会给出警告。`--var` 写了字体里没有的轴（如 `Weight`），会报错并列出可用的轴与范围，不再静默输出默认字重；`--var`、`--pairs` 的数值写错时只给一行提示。
- `text_to_path.py`：缺少 fontTools 时的提示与文档字符串改为“装在 venv 里”，并指向 brand.md §5。原来写的是裸 `pip install fonttools`，在 Homebrew 与发行版自带的 Python 上会被拒绝。
- `catalog.py find`：过滤值不再区分大小写；未知的 `--domain`、`--section`、`--kind`、`--region`、`--reach`（`recipes` 的领域同样）会报错并给出最接近的值（如 `colour` 提示 `color`），不再显示“0 条匹配，换几个词试试”。`--tier` 写了 S、A、B 以外的字母、`--limit` 为负数时也会报错。
- `catalog.py find`：复数查询词能匹配单数（galleries 从 40 条增至 59 条，categories 从 14 条增至 60 条，case studies 从 23 条增至 50 条），`canvas`、`sans` 不再匹配到 Canva、SANKOU!。
- `catalog.py find`：查询词全是停用词（如“工具”“推荐”“the best”）且没有过滤条件时明确报错，不再把整个目录当作 827 条匹配列出；带过滤条件时照常按过滤条件列出，并在标题中说明。
- `catalog.py`：中文查询里的停用词和单个虚字（的、我、找、做）会切断字串，不再拼出“做工”“合做”之类的无效字对。9 个口语化问题里，`route` 给出的第一个分区与去掉虚词后的问法全部一致（原来 3 个不一致）；“工具栏”“目的地”这类词仍然可以搜到。
- `shot.sh` 在 `~/Applications` 里也会查找 Edge 和 Brave。

### design-studio 指引与模板

- `SKILL.md`：standard 的阅读清单补上所选模式的起始文件（`piece` 读 discipline 文件，带 `options` 时再读 directions）；deep 给方向子 agent 分发路径的时间从第 2 步改为第 4 步；路由表补上 `token-formats`；`lint.mjs` 的说明分开写底线和警告（文字裁切属于警告）；“不得整套照搬”的清单与 directions §0 对齐，并链接过去。
- `process/truth-files.md`：检查宿主的两条 `rg` 命令加 `--hidden`，能找到 `.stitch/DESIGN.md`，第二条还写明了搜索路径。写明没有方案板时，own-world、form 和 seed 各在哪一步填写。任务成本补进契约清单，并写明填写时间。收敛时和收敛之后改契约要标 `(user)` 或 `(author)`，规则从会被删掉的模板注释移到这里；评审方的规则在 critic-brief。
- `process/directions.md`、`process/redesign.md`：AI 概念图只能放在 HTML 方案旁边，不能代替它；子 agent 任务包补上 discipline 路径；形容词雷同的规则改为指向 truth-files §4；改版流程补上 directions §0；`truth-files.md` 和 `function-map.md` 统一为坐标定下之后、动笔之前才看现有界面（function-map 只写前半句）。`directions.md` 仍是 300 行。
- `process/render-and-look.md`：standard 用重新截取的证据图收尾，不再请第二位评审，只有 deep 有第二轮。按脚本现状更新：报告字段、`--consent` 的范围（不要对自己的应用用 `dismiss`）、设计好的错误页用 `"expect": "error"`、单张截图超时、控制台与加载警告、总览图分页和裁切、`--freeze` 拒绝含有本次不会写入的 PNG 的目录。写明 `shot.sh` 从不模拟手机，以及 600 px 及以上时 lint 的触屏模式与 capture 的差别。
- `process/research.md`：首屏和整页截图分别放进 `captures/first` 和 `captures/full`，避免同名覆盖；弹窗挡住页面时可用 `--consent dismiss`，仅限公开网站；写错 section id 会报错并列出相近的 id。
- `process/handoff.md` 与 `handoff-spec.md`：改版的迁移项进入交接，每项是构建计划中的一步，用命令或人工检查验证，不算截图验收；重命名截图前先创建 `shots/`；Tokens 一节新增 DTCG 版本、工具链和 DESIGN.md 路径。`image-generation.md`：sidecar 是完整记录，handoff.json 只放摘要。
- `process/system.md` 与 `templates/DESIGN.md`：章节顺序跟进规范主干（Motion 在 Shapes 之后；Motion、Voice 和 `motion:` 都还没发布）。npm 上仍是 0.4.0，所以继续不写 `motion:`。两个模板组件补齐前景色和背景色，lint 才会检查对比度。Claude Design 独立站的说明改为 2026-12-14 关闭，没迁走的内容之后会被删除。
- `process/token-formats.md`：Terrazzo 更新到 2.11.0，Tokens Studio 更新到 2.13.4；使用 `"none"` 颜色分量，或 context 引用 set 时，Terrazzo 至少要 2.11。补充用 `matrix --scope color-gamut` 检查 P3 值的方法（按裁剪到 sRGB 后的值计算）。
- 模板：`decisions.md` 新增 By 列；`brief.md` 新增平台姿态和决定者；`surface-contract.md` 写明 `--viewports` 要与首屏检查的尺寸一致；`options-board.html` 写明改版 canon 的标签和额外画框，canon 说明改成占位文字；`artboard.html` 的 `portrait` 预设改用 Instagram 3:4 网格裁切框，边距改为上下 64 px、左右 98 px。
- `fundamentals/accessibility.md`：法规表更新到 2026-11-30。GB/T 37668-2026 已于 2026-10-30 发布，2027-02-01 实施，此前仍用 2019 版；EN 301 549 V4.1.1 仍未被欧盟官方公报引用，ETSI 的目标日期是 2027-01-22，由欧盟委员会决定。
- `fundamentals/accessibility.md` 适老化一节：GB/T 47523-2026 正文已可在线预览，条款写入，并与工信部附件 2 分开标注，两者不同时按更严的设计。新增条款阅读不限时、支付时效不少于 15 分钟、短信与付款验证码有效期不少于 5 分钟、应用商店安装引导，以及「我的」入口。30 dp/pt 最大字号和弹窗关闭按钮的位置标为仅工信部要求。图标对比度更正为 4.5:1；国标条款写「大于或等于 18」，测试方法写「大于 18」，所以正好 18 dp/pt 时按 4.5:1。`layout-and-spacing.md` 的适老化触控目标行同时列出两套数字。
- `fundamentals/accessibility.md`：320 px 重排检查的两条命令加 `--no-touch`；强制颜色改用 `capture.mjs --forced-colors`；分清 lint 的底线失败与 `--strict` 才算失败的警告。Semi 从 18 px 起允许 3:1，比 WCAG 宽松，不再写成「一致」，仍按 24 px 或 18.67 px 粗体判断。
- `fundamentals/color.md`：删掉 `--neutral` 并不满足的「HSB 饱和度约 5 % 以下」，改为按 OKLCH 色度（上限 0.02）判断。写明 `matrix` 只能强制指定 text、ui、surface 三类；被跳过的变体块（`prefers-contrast`、`color-gamut`、命名主题等）用 `--scope` 逐个检查。补充 APCA 负值的含义。
- 更正对 `lint.mjs` 能力的描述：它不检查内边距（`layout-and-spacing.md` 的阈值来自 Impeccable），也不检查悬停状态（`color.md`）。`color.md` 与 `materials.md` 写明触屏运行只采样首屏；`materials.md` 另说明固定栏里的文字会被采样，更靠下的玻璃材质要在滚动状态里移进首屏。
- `fundamentals/materials.md`：Fluent 的主阴影（key）与环境阴影（ambient）不透明度此前写反，已对调。n ≥ 28 时主阴影 24 %、环境阴影 20 %；深色下加倍到 28 % 的是主阴影。示例 token 同步修改。
- `disciplines/motion.md` 与 `motion-tokens.md`：错峰间隔改为来源中的 30-80 ms；组件库自带的约 400 ms 提示条可以保留；动效演示的末帧要写毫秒数，`t=end` 会报错。`interaction.md` 中菜单是否有动画改为指向 motion，命令面板和键盘导航仍不加动画。
- 窄屏表格规则归 `data-dense-ui.md`：默认用列表，只有靠图片识别每一行时才用卡片，也可以横向滚动并固定标识列；`product-ui.md` 改为指针。`product-ui.md` 另注明「不要预先禁用提交按钮」在生成式 UI 中的例外。
- `disciplines/icons.md`：Office 图标只保留线宽（96 px 用 3 px）等绘制规则，需要交付的尺寸指向 embedded-hosts §2。`icons.md` 与 `brand.md` 的「Apps SDK widgets」改为 ChatGPT 插件的现用名称。material3 1.5 的发布状态不再写进 `motion.md`、`motion-tokens.md` 和 `portable-mockups.md`，统一指向 `android.md`。`cjk-typography.md` 去掉会过期的猫啃网字体数量。
- 本单元 12 份 reference 中的 `S` 不再写成只在本仓库有效的相对路径，统一指向 SKILL.md 的 Tools 一节。
- `ai-experience.md` 复核：补上中国陪伴类 AI 的界面义务（《人工智能拟人化互动服务管理暂行办法》，2026-07-15 起施行）：告知对方是 AI、过度依赖提醒、连续使用每超过 2 小时提醒、便捷退出、未成年人限制。只管面向公众的持续性情感互动服务；客服、问答、工作助手、教育、科研等不涉及持续性情感互动的不适用。
- `ai-experience.md`：§3.1 写明 A2UI 与组件的选择规则，不再和 `embedded-hosts.md` 互相指；§3.3 说明按钮为什么在校验通过前禁用；几处重复改为指向所有者，仍为 300 行。
- `graphics.md` 复核：App Store 截图改用苹果现在的分组名，并注明页面对必交尺寸的说法自相矛盾；YouTube 封面改为 3840 × 2160（画板用 `--dpr 3` 导出，已实测）；更新领英、Pinterest 的尺寸和 Instagram 3:4 主页网格；Satori 0.63.2 已支持 grid；`S` 改为指向 SKILL.md。中文字体许可证、Office 字体和印刷数值这次没有重查。
- `render-and-look.md` 写明在公网主机上截自己的应用要用 `--consent keep`；`research.md` 的整页截图改用 `--full --dpr 1`，`too-tall` 是截图限制，应降低 DPR 或分段重截，不再因此更换参考。

### 平台、critique-design、implement-design 与 WorkBuddy

- `skills/design-studio/references/platforms/android.md`、`platforms/README.md` 与 `skills/implement-design/references/stacks.md`：Compose material3 1.5.0 已于 2026-11-18 正式发布；`LoadingIndicator`、`MaterialShapes`、`AppBarWithSearch` 仍是实验 API（已核对 1.5.0 源码包）。发布状态和日期只写在 `android.md`，其他文件指过去。宿主还在 1.4 时建议升级，并注明 `Slider` / `RangeSlider` 有源码不兼容的改动。
- `platforms/web.md` 第 4 节更新到 web-features 3.48.0：`light-dark()` 与 `text-wrap: balance` 转为广泛可用（2026-11-13）。`light-dark()` 的回退规则不变，是否保留仍看受众。删掉“lint 会查禁用缩放”的不实说法。
- `platforms/mini-programs.md` 补上微信大屏适配：未适配页面在 PC 上的两种画框、七种布局模式、适配后栏高不变；未读的子指南只剩无障碍一份。`platforms/README.md` 删掉过期的复核日期，`S` 指向 SKILL.md > Tools。
- `platforms/embedded-hosts.md`：Office 功能区图标需交付 16、20、32、80 px，并注明各自出处，其余尺寸可选；ChatGPT 品牌色规则改准；资源 URI 作为缓存键的规则归到这里；A2UI 补上渲染失败时的降级和语义提示。
- `implement-design/references/stacks.md` 从 300 行减到 289 行：大部分重复抄写的数字、网页支持状态和规则改为指向负责的文件，API 名、Compose API 对照表和简短的实现提醒保留。修正三处错误：`text-autospace: normal` / `no-autospace` 可直接原生使用；阿里巴巴普惠体不再列入可直接使用厂商原文件的字体（许可矩阵未授予自托管和打包）；WinUI 插件改为微软的 `winui@winappcli`。
- `implement-design` 写明单独安装时如何截图、检查和验收；`critique-design` 在没有模板时列出验收报告各节。`workbuddy/README.md` 按实际内容改写，并说明 references 里的跨技能链接单独安装时仍打不开。
- `critique-design`：F1 要求查看 `capture.mjs` 只警告不判失败的控制台与页面错误；F3 写明 `clipped-text` 与 `overflow-clipped` 不计入 lint 的 FLOOR 行，要在 390 截图上核对，被截断的文字或控件判失败。critic brief 写明：针对 `(user)` 标记的契约行的发现交给用户决定，不当作修复项。
- WorkBuddy：黛米（单专家）按 design-studio 第 9 步交给新开的子 agent 评审；没有子 agent 时做 self-check 并注明 `Method: single-context`；standard 一轮，deep 两轮。设计团队的修订阶段补上“拔高”，deep 另画两个变体供第二轮挑选；交付内容补上“设计不打算解决什么”。`workbuddy/README.md` 更新 `--check`、失败时不留 zip、不打包 git 忽略文件的说明。
- `README.md` 与站点三处安装说明：Codex 的用户 skill 目录改为 `~/.agents/skills`；README 另注明旧目录已弃用但仍会读取。
- `README.md`：统一平台版本与复核日期；更正宿主反馈来源；补全 lint 的退出码条件、行数预算的计算方式、`shot.sh` 的浏览器查找与 Windows 限制；更新缩略图和自测说明，新增 `test-catalog.py` 一行；已知局限注明不支持把单个 skill 上传到 claude.ai 或 Skills API（依据官方文档，未实际上传）。
- `critique-design` 0.5.1 → **0.5.2**，`implement-design` 0.4.1 → **0.4.2**，`design-studio` 0.20.0 → **0.21.0**；`README.md`、`.claude-plugin/` 与两个 WorkBuddy 专家的 `plugin.json` 同步。
- rubric F1：报告标为 `expected` 的错误页，放行它自己的状态码、错误文案和对应的那一条控制台报错，其余报错照算。

### 证据层与目录

- `accessibility-law`：GB/T 47523-2026 第 1–4 章和部分测试方法已通过 openstd 在线预览读到，并与工信部规范逐项比较（支付不少于 15 分钟、短信验证码不少于 5 分钟等属于整个应用的共性要求）；GB/T 37668-2026 已发布，2027-02-01 实施；EN 301 549 V4.1.1 已送交欧盟委员会，ETSI 的公报引用目标是 2027-01-22（由委员会决定）。
- `ai-labelling-law`：新增陪伴类服务办法；《数字虚拟人信息服务管理办法》仍按征求意见稿记录，不写进规则；欧盟行为准则签署方为 103 + 219 家（去重后 266 家），第 50 条有了合并文本。
- `web-baseline-2026` 更新到 web-features 3.48.0：`light-dark()` 与 `text-wrap: balance` 已广泛可用；`light-dark()` 的回退只看受众的浏览器，摘要里不成立的普通值回退改为 `@supports not` 块。
- `material-3-expressive`：Compose material3 1.5.0 于 2026-11-18 转稳定版，形状库、加载指示器和 `AppBarWithSearch` 等仍是实验性 API（已核对源码包）。
- `design-md-spec` 记录主干合并的动效章节、语气章节、`@` 引用和分组 token，npm 仍是 0.4.0；`dtcg-2025-10` 记录 Terrazzo 2.11.0 与 Tokens Studio 2.13.4；`a2ui` 记录 v1.0 标题改用 Markdown。
- `anthropic-design-skills` 更正：Claude Design 独立站 2026-12-14 关闭，不是转为只读；没迁走的内容、对话和批注之后会被删除。原文在 2026-11-16 当天改版，上次没有读错。
- `workbuddy-open-platform-docs`：平台自己的专家团模板用 `setting.json`、`rules/` 和 `00-ExpertTeam`，与本仓库一致，0.17.0 留下的疑问据此处理：保持现状，等首次上传验证。`fluent-2` 记录 WinUI 插件的正确来源，`wechat-miniprogram-design-guidelines` 补上第七种大屏布局。
- 目录：AI Elements 的用法改为 shadcn/ui 的新方式，Satori 注明支持 grid，GB/T 37668-2019 注明将被 2026 版取代；已重建目录视图和 `research/INDEX.md`。
- 研究层：主题 01、03、04、06、07、08 和 backlog 改为现状，消除主题 08 的内部矛盾；`research/README.md` 说明来源逾期后，重建索引清不掉 `--check` 的失败。只查了版本、日期或个别文件的摘要不改头部日期，核对范围写在 `research/log.md`。
- 生成的目录页把 `S` 指向 SKILL.md 的 Tools 一节，不再写只在本仓库里有效的路径。

### 仓库工具（闸门、验链、截图、打包、evolve）

- `scripts/build-research-index.py --check`：来源的复核期限一过，就逐个报“review_by 已过，请重新复核”，重建索引清不掉；构建本身照常写出 INDEX.md 并标“逾期”，可以一份份复核。原来按失败提示重建一次就过了，和 README、research/README.md 的说法相反（审计发现）。
- `scripts/build-catalog.py`：行内文本出现换行或 U+2028、U+2029、U+0085 时报出条目与字段；读 JSONL 只按换行切分，写 catalog.jsonl 时转义这三个字符。原来转义写法能过全部闸门，生成的 catalog.jsonl 随后让 `catalog.py` 的每条命令崩溃。
- G1 的取值检查：`added` 必须是真实日期且不晚于明天（CI 用 UTC，留一天余量），必填文本不能只有空白；原来未来日期会印到站点的“数据生成于”上，一个换行就能在 llms.txt 里伪造一条资源。
- G4 的 frontmatter 解析与 YAML 对齐：`key:value`、值以冒号结尾、子键缩进不齐、重复子键、以 YAML 指示符开头的值、行内列表空项都判错；原来这些都能通过，而 Claude Code 的 `plugin validate` 会把这样的 skill 当成没有 metadata。
- G4 的 reference 日期：`review_by` 须在 `reviewed` 之后 366 天之内，日期只认 YYYY-MM-DD（原来 2027-W05-1 也算），`reviewed` 不能晚于明天。
- G4 的行数预算：最后一行没有换行也计入（原来 151 行能过 150 行的预算）；仓库放在名为 catalog 或 node_modules 的目录下时，不再整片跳过 reference 检查。
- G7 同时核对 README 的三行 skill 版本表，suite 版本按完整字面匹配；表格曾在 0.9.0 时漂移过一次，当时 G7 照样通过。
- G8：以 `/` 开头的链接（项目站点在 /design-skill-lab/ 之下，会 404）和跳出 docs/ 的相对链接判错；手写数字的检查加上分节数、S 级条数、截图数，也检查 meta content、alt、aria-label、title。
- G9 改为直接按仓库自己的 .gitignore 判断（`git ls-files -ci --exclude-per-directory=.gitignore`），不再用手抄的 5 类；强制加入的 `.claude/settings.local.json`、`dist/`、评测 PNG 都会被拦下。
- `scripts/collect-feedback.py`：有不合格条目时，刷新只收合格条目、不再 KeyError 崩溃，`--archive` 拒绝归档并说明原因；归档遇到同名文件改名为 -2、-3，不再静默覆盖；日期必须是 ASCII 数字的真实日期，`#` 只在空白之后才算注释（`c#-desktop-tool` 不再被截成 `c`），重复的头部键和 inbox 里的非 .md 文件都会报出。
- `build-catalog.py`、`build-research-index.py` 读写都显式用 UTF-8：在非 UTF-8 的 locale 下（Python 3.14 及更早），G1、G3 原来会对合格的仓库报失败。
- `scripts/check-links.py`：跳转链路只按最终那次响应判定。原来 curl 写的 `\r\n` 被换行转换吞掉，用的是第一跳的头，正文为 text/plain 的 301（Netlify、Vercel 常见）一律记成 `static`，JS 外壳检查以及“moved to”和“回落到首页”两条提示都被跳过。
- `scripts/check-links.py`：墙页标题只在近乎空白的页面或 4xx/5xx 回应上才算，标题里带 “Security Checklist”“Just a moment” 之类字样的普通文章不再判成 `blocked`；软 404 识别补上 “404: …”“404 | …”“… – 404”“could not / can’t be found” 等写法，与现有 846 条标题对比没有新增误判。
- `scripts/check-links.py --only`：同时按最近一行日志和最近一次有 HTTP 回应的观测选行，`--only blocked/js/static` 与站点显示的一致（原来漏掉 ui-cn 等 3 条），`--only unreachable` 仍能复查上一轮失败的行；`--help` 写明了这一点。
- `scripts/shoot-catalog.mjs`：截图已判定页面失效（软 404 一类）时不再退到 og:image，改记排字卡，不再给失效页挂一张通过质检的站点通用图；覆盖文件明确给了 `image` 时仍然用它。头部注释同时改正了 sunset 行的说明。
- `scripts/smoke-site.mjs`：三处空过的检查补上：`expect_word` 零命中算失败；“渲染顺序 = 引擎顺序”核对搜索框里确实是请求的 q；同源链接要在磁盘上对应文件或带 index.html 的目录（GitHub Pages 的规则），python http.server 的目录列表不再算通过。
- `scripts/pack-workbuddy.py`：补上平台文档的几项硬要求：专家团主理人必须叫 `{团名}-team-lead`；`author` 为 {name, email}；`tags`、`quickPrompts` 每项为 {en, zh}；`skills` 路径在包里存在；agent 文件有 description、displayName、profession。文档字符串改为如实列出校验了什么，`categoryId` 不校验并写明原因。
- `scripts/pack-workbuddy.py`：只打包 git 不忽略的文件，本地产物（`.design/`、`*.shot.png`、`smoke-report.json`）不再混进上传包；`--check` 改在临时目录里完整打包并校验，确实不写任何文件；校验失败的运行会删掉本次生成的 zip，也不打印清单。
- `scripts/evolve.sh`：在临时 git worktree 里运行 agent 并提交，主人的检出不再被切分支，运行期间主人或宿主 agent 的改动不会被 `git add -A` 卷进 evolve 提交；拒绝 detached HEAD（exit 3）；提交失败时以新退出码 6 结束并写明改动所在的 worktree，不再报“done”；还有未合并的 `evolve/*` 分支时直接退出（exit 0），不会每周对同一批反馈再花一次钱。
- `.claude/skills/iterate-design-lab/SKILL.md`：条目规则与数据、G1 对齐。去掉「文本字段不许有 `|`」（生成时会转义，库里本来就有）；标签改为「小写，尽量 kebab」；写明 `added` 必须是真实日期、不晚于明天，每个文本字段只占一行。
- `iterate-design-lab`：发布与完成定义对齐现在的闸门。G4 写明日期格式和 366 天的复核上限，G7 包括 README 的 skill 版本表，G9 改为「没有被 `.gitignore` 匹配的已跟踪文件」。发布要过 `pack-workbuddy.py --check`。CI 里的自测也算进完成定义，有一项失败就不算完成。evolve 一节写明分支建在临时 worktree 里，还有未合并的分支时不再运行。
- `feedback/README.md`：写明有条目不合格时报告和 `--archive` 怎么处理，以及归档遇到同名条目不会覆盖。`evolve.sh` 的规矩改成现在的行为：在临时 worktree 里工作，主检出不切分支；有未合并的 `evolve/*` 分支时直接退出；在 detached HEAD 上拒绝运行；提交失败时退出码是 6。
- `iterate-design-lab` 0.3.0 → **0.4.0**。
- 新增 `.gitattributes`，`*.sh` 在 Windows 上也用 LF 换行。

### 评测

- `evals/tools/facts.mjs`：测量时所有元素临时接受命中，`pointer-events: none` 的渐隐层、说明文字也算作底层或遮挡层。第二轮 03 s2 那条「Today 2.68:1」是假失败：不透明的纸色渐隐被跳过，玻璃标签栏被当成直接叠在藏青封面上。按像素实测是 5.13:1，通过；三位评委都引用过这条事实。全屏的颗粒、染色层不算遮挡；不透明的层和容器里的 toast 仍算。
- `facts.mjs`：视觉隐藏的文字（`clip: rect(0 0 0 0)`、`clip-path: inset(50%)`、1×1 px 且溢出隐藏的盒子）不再计入测量。第二轮 06 s3 的「label.sr "Find patient" 1:1」也是假失败，已经印进事实表和 results.json；装饰性的 clip-path 不受影响。
- `facts.mjs`：不可见的遮罩（opacity 0，例如关着的弹窗遮罩）不再算作遮挡，压在它下面的真失败重新报出来。
- `facts.mjs`：背景落在半透明分组里（祖先或文字所在元素本身 opacity < 1）的文字，改记为不可测（inside a translucent group）。原来按样式合成，会给出假通过（5.28:1，实为 3.95:1）或假失败（2.16:1）。
- `facts.mjs`：从页面画布色开始合成，不再假定白底。`color-scheme: dark` 下的浅色文字不再误报为 1.24:1。
- `facts.mjs`：WCAG 2.5.8 间距判断补上了「小目标的 24 px 圆碰到相邻小目标的框」这种情况。
- `facts.mjs`：`lowest_contrast_where` 改为描述 `lowest_contrast` 所指的那个节点；给评委看的 `--md` 句子不变。`results.schema.json` 给这两个字段写了说明。brief 缺少 render-manifest 时，按文档以退出码 2 加一行提示退出，不再抛堆栈。
- `evals/tools/page.mjs`、`evals/render.mjs`：无限循环的动画（骨架闪光、转圈）截图前暂停在起点，同一份 out/ 每次渲染出的帧逐字节相同；render.json 记录浏览器版本。
- `evals/tools/aggregate.py`：三臂轮次的「赢下的 brief 数」原来恒为 0，改为只看该臂参与的那几对；偏好成环时报 `cycle`，不再报 `ties`；正好差 0.5 时不再因浮点误差判成「没有明显差别」。
- `aggregate.py`：按 judging.md §8 落实空臂规则：未展示给评委的臂每位评委记 0 分，按规则输给非空臂（`by_rule`），写明 `empty_cause`。按自带 PNG 评过的臂保留 `source: arm-png`，不再被标成空臂。
- `aggregate.py`：输入有问题一律报 PROBLEM 并以 1 退出，`--write` 在有 PROBLEM 时拒绝写文件。覆盖的情况：偏好不是 left/right/tie、缺对或重复的对、rationale-check 的 verdict 或 functions 不合格式、缺轮次元数据或臂列表。原来会静默记成平局，或写出全零、通不过 schema 的 results.json。评委模型改从轮次元数据读，不再写死。
- `aggregate.py`：改用 argparse，`--wrtie` 这类拼错的参数直接拒绝（`--tables` 保留为无效果的兼容参数）；没有 `sets` 映射时给出一行说明，不再抛 KeyError。没有任何 run.json 带费用时记 null、表里写 unknown，不再显示 $0.00；只有部分 run.json 带时注明「n of m runs」。重跑第二轮的结果与已提交的 results.json 逐字节相同。
- `evals/tools/run_round.sh`：「eval_tmp 必须在仓库外」改为比较解析后的 git 顶层目录：相对路径、大小写变体、`..` 写法都拦得住，仓库旁边的同级目录也不再被误拒。
- `run_round.sh`：失败的运行不再写 run.json。工作目录、transcript 和 stderr 整体移到 `<arm>.attempt-<n>/`，再按原样重建工作目录；遇到 429 或用量上限时停止排队，有失败时退出码非 0；重新执行 `run` 会重试失败的那次，完成后的 run.json 在 reruns 里列出之前的尝试。原来一次 429 会在几秒内把整个队列标成「完成」，退出码仍是 0。头部说明改正了 `--safe-mode` 实际屏蔽了哪些东西。
- `evals/tools/run_judges.sh`：评委会话只能读 `<set>/packet/`，提示词和回复放在它外面，评委看不到其他评委的文件。回复必须给每个标签的六个维度都打分、并回答每一对，才会写成 J<n>.json。已经完成但格式不对的回复重跑时不再另开会话重评，而是按 §7 提示在原会话里追问（会话 id 存在 J<n>.session）；失败的会话重开，旧回复保留。相对路径的 judge_dir 现在也能用；运行时保持机器不休眠。
- `evals/tools/selftest.mjs`（`npm run test:evals`）：从 3 个检查扩到 43 个，覆盖 facts.mjs 的 9 个页面夹具、render.mjs 的重复渲染、aggregate.py 的 6 个合成轮次，以及用假 claude 跑的 run_round.sh 和 run_judges.sh。换回旧版工具，其中 36 个失败。
- `facts.mjs`：粗体大字的门槛与 `lint.mjs` 统一为 18.67 px（14 pt）。
- `evals/README.md`：每一轮（一格一个样本也一样）都用同一种目录结构：`<brief>.s<k>`、`<arm>-s<k>/`、`judging/s<k>/`，`mapping.json` 带 `round_meta` 和 `arms`。首轮是旧结构，`aggregate.py` 不读。另外补上 `run_round.sh` 的用法、`run.json` 里要补的花费字段，并写明有 PROBLEM 时不写结果。
- `evals/README.md`：改正对 `--safe-mode` 的说法。2.1.283 上去掉的是 CLAUDE.md、用户 skill 和 MCP，宿主自带的 18 个 skill 和列出的插件还在，各组相同。这只是该版本上的观察，每轮都要把实际看到的清单记进 `isolation.json`。
- `evals/README.md`、`evals/judging.md`：新增运行失败后的处理步骤。失败的那次留作证据，撞到用量上限就停下队列，先读日志再决定能不能重跑；不许重跑的，这一次就是结果。重跑记在 `run.json` 的 `reruns` 里。
- `evals/judging.md`：评审只能读 `packet/`，提示词和回复放在它旁边。写明怎么在同一个会话里追问，完整跑完的回复不会重评；补上 `rationale-check.json` 的格式。第 12.10 节记下第 10 项已完成的部分，第 13 项补上「评分校验要支持半分」。第三轮的评分和结论规则没有改。
- `evals/runs/2026-09-27-r2/report.md`：更正（2026-11-30）。又查出两条进了评审事实表的假失败：03 s2 套件样本的「Today」报 2.68:1，按像素实测 5.13:1；06 s3 no-skill 样本的「Find patient」报 1:1，其实是视觉隐藏文字。低于 AA 的文字节点从 20 比 1（no-skill 比套件）更正为 19 比 0，原表保留，旁边加更正。两轮 54 份产物重新量过，通过或失败只有这两处变了。
- 同一份更正：这两组还没有重评，要不要重评由主人决定，所以评分、票数和 `results.json` 都保持原样。两份 brief 的胜负不会因此改变。重评后的分数还不知道，但要到 0.5 的门槛，套件在这两组的领先合计还得再多约 4 分。
- 0.8.1 条目里"两轮其余的对比度失败都是真的"不成立：第二轮另有两条误报。两组都没有重评，是否重评见 P15。
- `evals/judging.md` 新增第 12 节，登记第三轮的量表与协议（P6）。主人选择现在登记，但没有逐条审过正文，第三轮开跑之前可以改。没有开跑，12.10 列出的工具改动一项都没做完。

### 测试与 CI

- `scripts/test-skill-scripts.mjs` 从 12 个用例增加到 67 个。新增用例各对应一处修复：lint 27 个、capture 与 shot.sh 22 个；修复后的审查又补了 6 个。
- 新增 `test-color-tools.py`、`test-catalog.py`、`test-gates.py`、`test-check-links.py`（都只用标准库；`test-check-links.py` 还要 curl），并扩充 `test-seed.py`、`test-feedback-status.py`。
- `check.yml`：gates 任务跑全部 Python 自测和 `pack-workbuddy.py --check`；windows 任务加跑颜色与目录检索自测；smoke 任务的时限改为 30 分钟，因为浏览器脚本用例在本机要跑约 4.5 分钟。

### 验证

- 闸门 G1–G9、`npm run test:scripts`（67/67）、`npm run test:evals`（45 项）、7 个 Python 自测、`pack-workbuddy.py --check` 和站点冒烟测试全部通过。
- 三个审查 agent 查过除 core-docs 之外的改动：25 个问题里 23 个已修，版本与 CHANGELOG、P6 的批准记录由收尾处理。core-docs 因网络中断重做，另由一个 agent 审查，3 个问题都已修，其中 `--consent auto` 一处同时改了脚本，新用例在改动前的脚本上失败。

### 未验证

- 没有实际跑过第三轮评测，也没有重评第二轮那两组。
- 没有实际尝试把单个 skill 上传到 claude.ai 或 Skills API，WorkBuddy 的 zip 也没有上传。
- 脚本和测试只在 macOS 上跑过；改过的脚本在 Linux 与 Windows 上的情况要等 CI。
- `--consent auto` 改为直接移除横幅之后，没有在真实的公开网站上试过。

## [0.20.0] - 2026-11-30

主人 2026-11-30 批准的三条提案（P11、P12、P13），以及 design-studio 单独安装时的退路。MINOR：新增两个脚本、新指引；模式、交付物、产出目录与 reference 路径都不变。另加两套进 CI 的回归测试：一套守住 0.19.0 修过的脚本缺陷和新脚本，一套测新的分享服务。

### 新增（脚本）

- `skills/design-studio/scripts/serve_board.py`（P11）：在局域网上分享方案板，只用标准库。
  - 默认绑定本机的局域网地址、不带令牌（主人选定），同网段的人拿到链接就能打开；`--host 127.0.0.1` 只给本机用。
  - 多线程，监听队列 128，HTTP/1.1 保持连接，支持字节范围请求（206，Safari 与 iOS 播 mp4 需要）。
  - 不列目录，不提供点文件（`.git`、`.env` 一类），要求浏览器每次重新验证，重新渲染后刷新即可看到。
  - `--cert` / `--key` 提供 https：用到安全上下文 API（WebGPU 等）的方向在局域网 `http://` 地址上会失效。
- `skills/design-studio/scripts/record.mjs`（P12）：给以动效为主的方向录片段。
  - 三种模式：`enter`（入场，或用 `--at` 指定元素滚入视口时的入场）、`click`、`scroll`（匀速脚本滚动，给滚动驱动的页面）。
  - 剪掉加载段；先预热一秒再开始动作，避开录制器前一秒的偏色与模糊（在夹具上看到过）。`enter` 模式不带 `--at` 时，预热后再载入一次页面，让入场在已稳定的录制器上重放。
  - 输出 H.264（yuv420p、faststart、无音轨）和按 `--dpr` 截的封面图。没有 ffmpeg 时保留 `.webm`，退出码 1。
- `lib/capture-core.mjs`：`newPage` 透传 `recordVideo`（record.mjs 用；其余调用方不变）。

### 新增与变更（skill）

- `templates/options-board.html`：新增截图卡片（`figure.capture`），放 `capture.mjs` 的 PNG，或 `record.mjs` 的片段加封面。
  - 片段只在可见时播放，减弱动效下不自动播放，但保留控件。
  - 缩略图条按方向的顺序使用截图或封面。修掉了原来的问题：用截图上板的方向会从缩略图测试里静默消失（审计发现）。
  - 加载前按 `data-w` / `data-h` 预留比例，避免布局跳动。
- `process/directions.md` §7：
  - 截图卡片与 `record.mjs` 三种模式各一句；
  - 分享方案板用 `serve_board.py`，链接只在进程运行期间有效，需要安全上下文的方向要用 https。
  - 守在 300 行：两处与其他文件重复的段落改成指针（"第一个想法"指向 anti-slop 的年代痕迹，离屏 iframe 指向 render-and-look §3）；置顶参照一条删掉了脚本自己会说的机制。
- `process/handoff.md` §1（P13）：原生构建的有界例外。
  - 评审一轮之后，token、文案和状态的修改可以先落在系统文件和构建里。
  - decisions.md 记 `fixed in build after round <n>`，并把被取代的样稿部分标为过期；重新截取的构建截图在下一轮设计之前充当参照，由第二轮新上下文评审逐张复核。
  - 结构和布局的修改仍要先画。
- `skills/design-studio/SKILL.md`：
  - 单独安装时（技能市场把每个 skill 分开发）的退路：说明一次相邻 skill 不在；第 9 步仍由新上下文子 agent 评审，按底线和这里的核心规则判断，并注明没有用评审量表；`critique` 与 `implement` 模式提示安装对应 skill。这是 0.17.0 起 `workbuddy/README.md` 记着的缺口。
  - Tools 加一行 Show：`record.mjs`、`serve_board.py`。
  - 版本 0.19.0 → **0.20.0**。
- `critique-design` 0.5.0 → **0.5.1**：`templates/critic-brief.md` 的验收部分加一行 "Fixed in build after round 1"（只用于原生构建），说明这些区域的设计稿已过期，要对照第一轮的发现和系统来判断构建截图。
- `implement-design` 0.4.0 → **0.4.1**：§4 第 3 步指向 handoff §1 的两个例外。
- `README.md`、`.claude-plugin/` 与两个 WorkBuddy 专家的 `plugin.json` 同步；`workbuddy/README.md` 的单独安装说明改写。

### 仓库工具与测试

- `scripts/test-skill-scripts.mjs`（`npm run test:scripts`，CI 的 smoke 任务）：在已知答案的夹具上跑 `lint.mjs`、`capture.mjs`、`record.mjs`，12 个用例，每个写明它守的是哪一处修复。
  - 覆盖：同主题与跨主题的近似色、按视口的 `--above-fold`、对比度底线、目录形式的 `base`、`--keep-animations`、`--freeze`，以及 record.mjs 的封面尺寸、编码（没有 ffmpeg 时改为检查 `.webm` 退路）和错误退出码。
  - 对照：换成 0.18.0 的脚本，其中 5 个用例失败，正好对应 0.19.0 修过的 4 处缺陷。
- `scripts/test-serve-board.py`（CI 的 gates 与 windows 任务）：Range、后缀范围、416、保持连接下先 HEAD 再 GET、点文件、目录列表、128 个并发请求、参数错误，以及有 openssl 时的 https。

### 反馈与提案

- P11、P12、P13 由主人批准，移到 `feedback/proposals.md` 的已处置，各写明怎么做的、什么没做。

### 验证

- 闸门 G1–G9 通过。`npm run test:scripts`（12/12）、`scripts/test-serve-board.py`（在 Python 3.15 与 3.9 上）、`test-seed.py`、`test-feedback-status.py`、`npm run test:evals` 全部通过。
- 方案板的截图卡片在一个带截图与片段的测试板上实测：片段在视口内播放、移出后暂停，减弱动效下不播放；缩略图条顺序正确；`lint.mjs` 底线通过。

### 未验证

- 宿主遇到的"监听队列满时连接被重置"在本机回环上没能复现：普通 `http.server` 在 200 个并发下也没出错。没有 Range 支持一点已复现（它对 Range 请求返回 200）。
- `record.mjs` 只在 macOS 的 Chrome 上实测；CI 的 Linux 环境如果没有 ffmpeg，只测 `.webm` 退路；Windows 上没有跑过。

## [0.19.0] - 2026-11-16

处置 inbox 里积压的 37 条使用反馈（六个宿主项目，2026-10-23 至 11-06），MINOR：新增截图与 lint 选项、新指引。模式、交付物、产出目录与 reference 路径都不变。逐条处置见 `feedback/log.md` 2026-11-16 一节，三条结构性改动写成提案 P11–P13。

### 修复（脚本）

- `capture.mjs` 截动效定格帧时总是截到最终帧：截图用 `animations: 'disabled'`，会把暂停的动画快进到终点。新增 `--keep-animations`。在夹具上复现并复测：暂停在 0.25 s 的动画，旧行为宽 800 px（终点），新选项宽 230 px（应有值）。
- `capture.mjs` 路由表里相对的目录 `base` 解析高了一层（`resolve()` 去掉了末尾斜杠），现在目录会补上斜杠。
- `lint.mjs` 的 `cjk-synthetic`：粗体元素里有一个常规字重的子元素时，会把父元素误报为伪粗体。现在只要用到了粗体字面就不报。
- `lint.mjs` 的 `token-drift`：会把浅色和深色主题里的值当成近似重复（例如 `#eeeeee ~ #ebebeb`）。现在只在同一主题内比较。
- 新旧脚本在同一夹具上对比过：旧版报出上述两条误报，新版只报同主题的真近似值。
- 两条在本仓库固定的 Playwright 上没能复现的缺陷，加了防御：
  - 带省略号的盒子另外比较 `scrollWidth` 与 `clientWidth`；
  - 整页截图前后若 `pointer` / `hover` 或视口变了，不再用像素取样，退回计算值并说明。

### 新增（脚本）

- `capture.mjs`：
  - `--forced-colors`：模拟强制颜色，文件名加 `-fc`，报告里记录；
  - `--ready <selector>`：单个目标也能等就绪元素出现。
- `lint.mjs --above-fold` 接受按视口分别写的形式，如 `'1280x800=h1, .map; 390x844=h1'`，与契约模板一致。

### 新增与变更（skill）

- `process/render-and-look.md`：
  - Web 默认尺寸外，Read 与 Operate 界面加 320（`--no-touch`）；多页站点在评审前扫一遍横向溢出。
  - 强制颜色与动效定格帧各指向新选项。
  - 新的截图陷阱：离屏 `file://` iframe 截成空白、定格帧、WebGPU（安全上下文、就绪标志、退回说明、可旋转相机要能回到构图）。
  - 原生 macOS 窗口截图的做法：按窗口 id 截、后台启动、关窗口恢复、非激活态、转 sRGB、副本要有独立的构建 UUID。
- `process/directions.md`（守在 300 行）：
  - brief 要"酷炫"时，至少一个方向到达配色与图像两个轴的远端；
  - 子 agent 只拿自己那一行坐标；
  - content.md 的行数要填满最大帧；
  - 多帧或以动效为主的方向可以用截图与片段上方案板；
  - 无人可选时，可由新上下文评审挑选。
- `templates/surface-contract.md`：收敛及之后的改动标明 `(user)` 或 `(author)`；首屏选择器改用按视口的写法。
- `disciplines/product-ui.md`：状态的新鲜度，以及"源不可达"作为单独的状态。
- `platforms/README.md`、`process/truth-files.md`：姿态写明谁定的；商业产品或多桌面系统时，外壳姿态是要问的业务问题。
- `fundamentals/cjk-typography.md`：更正 `word-break: auto-phrase` 的说法（只对日文生效），并给出中文标题的做法。
- `disciplines/graphics.md`：技术与架构图四条。
- `disciplines/motion.md`：定格帧用 `--keep-animations`。
- `critique-design`（0.4.2 → **0.5.0**）：
  - 验收要有"升级后首次启动"和"稀疏数据"两种状态；原生桌面要有激活窗口截图，并在选中底色上取样文字；
  - 第二轮第一次截到的状态单独过一遍；implement 模式用截图对照表代替交接包（`critic-brief.md`）；
  - `heuristics.md`：面向不写代码读者时，正文里的标识符是内容问题；强制颜色下边框画的形状怎么处理。
- `implement-design`（0.3.7 → **0.4.0**）：`stacks.md` 加 SwiftUI 在 macOS 上的阴影、`Table` 与 `fixedSize` 陷阱（守在 300 行）。
- `skills/design-studio/SKILL.md` 0.18.0 → **0.19.0**（正文未改）；`README.md`、`.claude-plugin/` 与两个 WorkBuddy 专家的 `plugin.json` 同步。

### 反馈

- 37 条全部归档到 `feedback/archive/2026-11/`。
- `options-use-lab-presets` 已在 0.15.0 处置，这次只是归档。
- 提案：P11 局域网分享方案板，P12 动效方向的录制脚本与卡片变体，P13 原生构建评审后先改系统文件。

### 验证

- 每处脚本改动都先在夹具上复现，再复测。
- 闸门 G1–G9、`pack-workbuddy.py --check`、`npm run smoke`、`npm run test:evals`、`test-seed.py`、`test-feedback-status.py` 全部通过。

## [0.18.0] - 2026-11-16

第二次研究复核：先用脚本找出上游哪里变了，再只深读变了的地方，另外检索了 AI 做设计的 2026 年 9–11 月资料（MINOR：新来源改变了指引）。模式、交付物、产出目录与 reference 路径都不变。过程与没读到的东西见 `research/log.md` 2026-11-16 一节。

### 修复（skill）

- `platforms/embedded-hosts.md` §4：A2UI 原写"v0.9.1 是现行版、v1.0 仍是候选"。v1.0 已于 2026-11-05 成为当前版本，改写为：品牌只在渲染器一侧（v1.0 去掉了 `theme` 与 `primaryColor`，严格渲染器会拒收仍带它们的界面）；一个界面可以按组件混用目录；第三方渲染器加上微信小程序。
- `platforms/web.md` §4：能力表按 web-features 3.46.0 重算。
  - 滚动驱动动画 2026-10-27 成为 Baseline 2026，但旧引擎和应用内浏览器仍然没有，仍是增强、不承重。
  - `position-visibility` 加 Chrome 157；容器滚动状态查询加 `scrolled`。
  - 网格车道（masonry）改为"只有 Safari"：上一版"Safari 条目被撤回"是把功能级支持为空误读了。
  - `light-dark()` 在 11-13 之前的最后一版仍是"新近可用"，回退块照旧。
  - `fundamentals/modern-css.md`、`platforms/README.md`、`implement-design/references/stacks.md` 同步。
- `disciplines/ai-experience.md` §4.1：欧盟 Art. 50 准则原写"批准、未正式通过"。现改为已于 2026-11-12 在官方公报发布（C/2026/6005，不具约束力），并写明第 68 段：单个词、图注、替代文本、UI 标签、图标尺寸的图形不需要 50(2) 的机器可读标记。行数守在 300。
- `process/system.md` §6 与 §8：DESIGN.md CLI 写明 npm 上仍是 0.4.0，仓库里未发布的 0.4.1 才修好 `lineHeight` 与 `letterSpacing` 的导出，所以"带引号的无单位 `lineHeight`"照旧；Claude Design 一行补上"迁移到 Claude"之后设计系统只读、对话与批注不迁移。
- 版本行：`platforms/android.md` 与 `stacks.md` 的 Compose material3 改为 1.5.0-rc01（2026-11-04，稳定版仍是 1.4.0）；`stacks.md` 的 Windows App SDK 改为 2.6.5；`process/token-formats.md` 的 Style Dictionary 改为 5.8.0（仍不支持 resolver）。

### 新增（skill）

- `fundamentals/anti-slop.md`（证据：`openai-frontend-guidance`、`unslop-skill`、`anthropic-design-skills` 第 37 条、`taste-skill` 第 32–35 条、`impeccable` 第 42 条）：
  - 第 6 步加"替换测试"：把产品名换成别家，界面还成立，说明身份感只在名字里。unslop 的模板测试与 OpenAI 的品牌测试是同一个动作。
  - 年代痕迹表加两行 2026-11：OpenAI 让 GPT-5.5 限制的单调配色（奶油色从此被两家厂商独立点名），以及浮动区块卡片、首屏卡片、渐变或 SVG 首屏。
  - 字体一段补上厂商自相矛盾：Claude Code 2.1.321 把 Inter 与 Space Grotesk 改为"好的默认"，OpenAI 让模型避开 Inter。
  - "解药也会过期"一段：taste-skill 一个月内从"不推荐替代品的痕迹清单"改成按行业发配色。并说明 OpenAI 的"字距一律为 0""不得随视口缩放字号"是不引入的绝对禁令，只取理由。
  - Impeccable 的 `detect` 一行改为 4.9：机器登录了 Impeccable 账户时，会上传计数和哈希，评审报告与 DESIGN.md 默认上传。在宿主项目里用它之前先问。
- `disciplines/interaction.md`（证据：`ui-ux-pro-max` 第 26 条、`emil-kowalski-skills` 第 26 条）：
  - §4 输入法加四点：发送用的 Enter 忽略按住重复（`event.repeat`），用 `requestSubmit()` 提交以保留校验，保留可见的发送按钮，日文与韩文各自实测。
  - §6 手势加一条：松手时按距离（约一半行程）或快速甩动判定，否则回弹。
- `disciplines/motion.md`（证据：`emil-kowalski-skills` 第 25、28 条）：
  - "一次只有一个焦点动效"加两条：每个容器只有一个入场（容器或其子项，不能都动）；错峰步长略不等距，只错开长列表的前几个。
  - 删减动效时，300 ms 上限给抽屉和底部表单（最多 500 ms）、toast（约 400 ms）留例外。
- `platforms/embedded-hosts.md` §1：Office 窗格要画"没有缓存导航状态时打开的默认视图"，按文档保存的状态放进文档设置（微软 2026-11-03 的 `navigation-patterns`）。

### 变更（skill）

- `skills/design-studio/SKILL.md` 0.17.0 → **0.18.0**（正文未改）。
- `skills/critique-design/SKILL.md` 0.4.1 → **0.4.2**：筛选一步加一句，每条发现要说出用户会损失什么，不带修改意见的 `ship` 是正常结果。依据 `genui-evaluation-papers-2026` 第 21 条：评审在已经合格的作品里也会报问题，并把它改坏。
- `skills/implement-design/SKILL.md` 0.3.6 → **0.3.7**（`stacks.md` 的事实更新）。
- `README.md`、`.claude-plugin/` 与两个 WorkBuddy 专家的 `plugin.json` 同步。
- 复核日期：`anti-slop.md` 与 `web.md` 按重读的来源整份复核，`reviewed` 改为 2026-11-16。其余只改了一两处事实的文件，保留原复核日期。

### 新增与变更（证据层）

- 新增 3 份摘要：
  - `openai-frontend-guidance`：GPT-5.5 前端提示词与 GPT-5.4 前端指南，两页全文由主 agent 重读。
  - `unslop-skill`：SKILL.md 全文。
  - `oil-ui-skill`：SKILL.md 与评审派发协议全文。
- 更新 23 份，每份写明读了什么、相对上一版改了什么：
  - 同类 skill：
    - `impeccable`：4.9.1 的账户、云与定价、Loop、逐帧动效检查；
    - `impeccable-slop-rules`：68 张卡；
    - `taste-skill`：2.5 整体重写；
    - `emil-kowalski-skills`：20 个 skill 与 #51 的更正；
    - `ui-ux-pro-max`：RTL 与输入法文档；
    - `design-md-spec`：0.4.1 未发布、Stitch 迁域名、18 个 MCP 工具；
    - `anthropic-design-skills`：Claude Design 迁移、Fable 5.2、2.1.321 的字体改动。
  - 宿主协议：`a2ui`、`mcp-apps`、`vercel-ai-elements`、`openai-apps-sdk-ui`。
  - 标准与平台：`web-baseline-2026`、`clreq-chinese-text-layout`（分割一节发布）、`carbon-notification-tooltip`（仓库归档，改读线上页）、`ai-labelling-law`、`accessibility-law`、`material-3-expressive`、`fluent-2`、`embedded-host-guidelines`、`dtcg-2025-10`、`ant-design-spec`、`harmonyos-motion-curves`。
  - 论文：`genui-evaluation-papers-2026` 加 11 条，包括人与人一致性上限、评审过度笃定、整体打分虚高、交互证据、属性种子拉开多样性、评审把好结果改坏。
- 主题综合 01、02、03、04、06、07、08、09 各加结论与变更记录。backlog 的日历触发表更新：Firefox 159 一项完成，clreq 一节已发布，Art. 50 准则已发布；新登记一项。

### 资源目录

- 全量验链 819 条：不可达的 23 条复查时 19 条正常。
- 真实变化三处：
  - Stitch 迁到 stitch.google.com，条目与 DESIGN.md 条目的入口一并改；
  - 大都会博物馆的 `/v1/search` 于 10-01 下线，API 样例改为分页的 `/v1.1/search`；
  - interface-design.dev 部署被停（402），条目改指 GitHub 仓库并按其现状重写。
- 新增 8 条：`unslop`、`oil-ui`、`openai-frontend-prompt`、`open-design`、`ui-sdk`、`designer-skills`、`subframe`、`magic-patterns`。taste-skill、Impeccable、Emil 的 skills、AI Elements 的说明按 11 月的变化改写。共 827 条。

### 修复（仓库工具）

- `scripts/build-catalog.py`：v2 的验链日志里，一次没拿到 HTTP 回应的检查（`unreachable`）会成为最新一条，把上一次有效观测覆盖成 `unknown`。这违反 `research/README.md` 诚实规则第 2 条；v1 在 `20c63ed` 修过，v2 重写时回归。现在日志照记，视图沿用上一次有效回应。目录 README 里 `unknown` 的定义同步改写。

### 验证

- 闸门 G1–G9 通过；`scripts/pack-workbuddy.py --check` 通过；`npm run smoke` 全部通过（827 条、822 张缩略图，首页 84.7 KB gzip，320 与 390 宽无横向溢出）；`npm run test:evals`、`scripts/test-feedback-status.py`、`scripts/test-seed.py` 通过。本机的 Playwright 浏览器缓存此前被清空，为跑冒烟测试补装了固定版本 1.63.0 的 headless shell。
- 新条目与改了网址的条目都实际访问、验链、截图，并在联系表上人工看过。

### 未验证

- GB/T 47523-2026 正文（验证码）、ETSI 与 iso.org（403）、Stitch 文档页（脚本外壳）。
- 两篇"评审把好结果改坏"的论文只读到摘要。
- Claude Code 2.1.321 改动后的 artifact 设计指引原文。
- Impeccable 登录后的上传，没有用二进制实跑。
- 国内团队带测量结果的 AI + UI 文章仍未找到。

## [0.17.0] - 2026-11-02

为 WorkBuddy 开放平台打包（MINOR：新增能力）。技能本体仍只在 `skills/`；Claude Code 插件与 Codex 的安装方式、模式、交付物和 reference 路径都不变。

### 新增

- `scripts/pack-workbuddy.py`：把套件打成五个上传包，写到 `dist/workbuddy/`（git 忽略）：三个技能包、单专家 `design-suite`（黛米，内嵌三技能）、专家团 `design-team`（黛米、卡西、伊凡）。打包前逐项校验平台文档的硬要求（`research/sources/workbuddy-open-platform-docs.md`）：SKILL.md 必填字段、`plugin.json` 字段、`displayDescription.zh` 40–50 字、`tags` 与 `quickPrompts` 各 3 个、头像 512×512 且不超过 500 KB、主理人与成员一致。`--check` 只校验。两个专家 `plugin.json` 的版本在打包时对齐到套件版本。
- `workbuddy/`：两个专家的 `plugin.json`、agent 定义、团队共享规则、`setting.json`、头像与头像源 `avatar-src/avatars.html`；`workbuddy/README.md` 写结构、打包命令、头像重拍命令和上传入口。

### 变更（skill）

- 三个 `SKILL.md` 的 frontmatter 加 WorkBuddy 要求的字段：`display_name`、`display_name_en`、`description_zh`、`description_en`、`examples_zh`、`examples_en`、顶层 `version`、`author`；正文未改。Codex 的解析器只读 `name`、`description` 与 `metadata`，其余键忽略（读的是 openai/codex 的 `codex-rs/skills/src/parser.rs`）；`claude plugin validate` 通过。
- `skills/design-studio/SKILL.md` 0.16.0 → **0.17.0**；`critique-design` 0.4.0 → **0.4.1**、`implement-design` 0.3.5 → **0.3.6**（只改 frontmatter）。`README.md`、`.claude-plugin/` 与两个专家 `plugin.json` 同步；`README.md` 的仓库结构与脚本表加了 `workbuddy/` 和 `scripts/pack-workbuddy.py`。

### 变更（闸门）

- G4：随套件发布的 skill，顶层 `version` 必须等于 `metadata.version`。SKILL.md 的行数预算改为只数正文：三份文件在 0.16.0 时连 frontmatter 正好 200 / 150 / 150 行，加 14 行字段后会超；只数正文是 193 / 143 / 143。原 frontmatter 的 7 行也随之不再计入预算。
- `.gitignore` 忽略 `dist/`。

### 验证

- `scripts/pack-workbuddy.py --check` 全部通过；闸门 G1–G9 通过。
- 五张头像都能用 `npx playwright screenshot --viewport-size "512, 512"` 打开 `avatars.html?role=…` 逐字节重现。`workbuddy/README.md` 原写的 `--avatars` 参数脚本里没有，改成这条命令；原写"各 SKILL.md 已写明单独安装时的降级路径"，design-studio 并没有写，改成了实际情况。

### 未验证

- 还没有上传到平台。平台文档的目录树把专家团设置文件写作 `settings.json`，这里是 `setting.json`；文档也没有 `rules/` 目录。改名前先对照平台的模板 zip。
- 技能市场里三个技能是各自独立的包；单独安装 design-studio 时，新鲜评审和 critique / implement 模式要用的相邻技能不在。

## [0.16.0] - 2026-11-02

第一次季度研究复核：六路子 agent 并行核查一手来源，42 份已有摘要逐份重读、30 份新增（其中 1 份只服务于 WorkBuddy 打包脚本）、2 份归档；据此改了 29 份 reference 的内容（另有 8 份对照来源重读后只更新复核日期）、`tokens.css` 模板、`color_tools.py` 和资源目录（MINOR：新增来源改变了指引）。模式、交付物、产出目录与 reference 路径都不变。过程与没读到的东西见 `research/log.md` 2026-11-01 一节。

### 修复（skill）

- **`light-dark()` 的回退**（宿主反馈 `light-dark-fallback-none-needed`，major）：`platforms/web.md` 的能力表把它的回退写成"不需要"，宿主照做后，在不支持的引擎里所有读颜色 token 的声明失效，主按钮成了透明底白字。现在 `web.md` §4、`fundamentals/modern-css.md`、`process/system.md` §4、`process/token-formats.md` §2 写明：同一自定义属性再写一个普通值不能回退，要用 `@supports not (color: light-dark(#000, #fff))` 块给出浅色主题全量角色，受众含应用内浏览器或 iOS 17.5 之前的 Safari 时一直保留。`templates/tokens.css` 加了这个块；`scripts/color_tools.py matrix --from` 跳过该块、只检查 `light-dark()` 分支（帮助文本同步）。
- **输入法事件顺序**：`disciplines/interaction.md` §4 原写"Safari 10.1–26.6 报 false"。WebKit 2026-06 把修复又关掉了，web-features 3.41.0 起撤回 `isComposing` 的 Baseline：改为"所有 Safari"，并写明 `isComposing` 不是 Baseline。
- **托管设计系统**：`process/system.md` §8 原表把 v0、Lovable、Figma Make 并成一行且未核实，其中 Lovable 的 `.lovable/design-system.json` 没有一手出处。现在按一手文档分行：v0 存 `v0.json` + `SKILL.md`，Figma Make 读 `Guidelines.md` 与文件夹（100 KB 建议、200 KB 上限），Lovable 只走 Figma，Claude Design 走 `/design-sync`、独立站 2026-12-14 关闭；另加一行说明 Vercel 式 `design.md` 不是 Google 格式。§6 写明 DESIGN.md 规范 2026-10-16 起把正文 yaml 块当 token 载体、重复顶层键拒收文件。
- **代码可用性**：`platforms/android.md` 与 `implement-design/references/stacks.md` 的 Compose material3 改为 1.5.0-beta02（API 冻结，Expressive 组件除形状库与加载指示器外已公开），MDC 1.14.0 注明是 Views 最后一个稳定版；`stacks.md` 的 WinUI 一行改为 Windows App SDK 2.6.4，并更正"WinUI 3 已改名 WinUI"（微软文档两种叫法并存）。
- **嵌入宿主**：`platforms/embedded-hosts.md` 原把 Office 窗格写成"约 320–480 px（实践）"，现在用微软文档的数字（1366×768 下 Excel 350、PowerPoint 348、Word 329、Outlook 网页版 320 px）。
- **数据可视化配色**：`disciplines/data-dense-ui.md` 的分类色从"至多 8 种"改为"至多 7 种，超过就合并或换图"（Datawrapper），多序列图另有"最多给 8 个上色、其余灰"（AntV）。

### 新增（skill）

- `disciplines/interaction.md` §5：列表框、网格（可编辑表格）、树三行，标签页一行改写（预加载才随焦点激活、可关闭标签的 Delete）；§2 加触控路径（触控 Mac 与 iPad 没有悬停）。
- `platforms/desktop.md` §3：触控 Mac（macOS 27，2026-11-06 上市）：版式与密度不变，热区大于控件，悬停揭示的控件要能点按揭示并进右键菜单。`fundamentals/layout-and-spacing.md` 的目标尺寸表加一行。
- `platforms/harmonyos.md`：新增 Motion 一节（时长、转场强制下限 200 / 250 / 300 ms、物理曲线优先、跟手到离手的弹簧、`Curve` 数值）；HarmonyOS 7 = API 26 写清。
- `disciplines/motion-tokens.md`：弹簧表加 SwiftUI `.default` 与 ArkUI 两个默认弹簧（本仓库计算 d、过冲与 CSS 收敛时间），加 Apple 的回弹阈值（0.15 不明显、0.3 明显、超过约 0.4 过分）。`disciplines/motion.md` 加删减动效的数字（Emil Kowalski `remove-animations`）与各平台姿态的新数据。
- `platforms/mini-programs.md`：支付宝、抖音、快手、百度一张对照表，替换"支付宝规范未读、数字未核实"的说法。
- `platforms/embedded-hosts.md`：VS Code webview 规则与 `--vscode-*` 主题、Chrome 侧边栏与弹出窗口限制、Office 对话框与功能区限制；MCP Apps 的 12 个宿主与 Gemini Enterprise；A2UI 的 SwiftUI 与 Compose 渲染器。
- `fundamentals/cjk-typography.md`：中文正文表改为有出处：clreq 的版心行距 50%–100%（行高 1.5–2.0），Ant Design / TDesign 的 14 / 22 与"行高 = 字号 + 8"，12 px 桌面下限，第二字重 500 或 600，字阶 3–5 种；Arco 写明中文与数字间加空格。
- `disciplines/data-dense-ui.md`（证据等级 practice → digest）：按 FT 视觉词汇的九类关系选图，象形图只用整数，Chartability 的 14 条关键项作无障碍地板，AntV 色板供 Ant Design 宿主使用。
- `fundamentals/color.md`：OKLCH 的取值与浏览器裁切（Evil Martians），Stripe 的级差契约。`fundamentals/accessibility.md`：法规表更新到 2026-11-01（GB/T 47523 已生效但正文未读、ISO/IEC 40500:2026 预期、司法部无新规）、中国 2026 年的适老化活动与人大执法检查、国内设计系统的对比度数字。
- `disciplines/ai-experience.md`：PAIR 的"自动化还是增强"、Apple 的输出侧控制、Carbon 的"一枚标签两份工作"、AI Elements 与 Ant Design X 的组件命名；欧盟准则工作组与中国 2026 年执法写进日期表（行数守在 300）。
- `platforms/ios.md`：系统弹簧默认值与 Apple Intelligence 规则的指向，iPhone Duo 上市与截图日期。`platforms/android.md`：Android 16 QPR 2 自动主题图标、Android 17 取消大屏豁免。`disciplines/app-icons.md`：Apple 接受不分层的位图图标（系统自动分层）、矢量层可用 SVG 或 PDF，Android、Play 与 maskable 的数字改引 `icon-safe-zones`，写明没有标准规定 favicon 最小集合。
- `disciplines/product-ui.md`：最坏情况的数据集放在开关后面，每个目标尺寸至少一帧用它画，样稿与构建验收用同一份（宿主反馈 `draw-the-stress-content`）。
- `process/image-generation.md`：出图驱动只用于 Persuade 与 Experience 界面。`fundamentals/licensing.md`、`disciplines/icons.md`：Remix Icon 许可 v1.0 的限制；Office 与 VS Code 的图标约定。`disciplines/graphics.md`：iPhone Duo 截图要求。`fundamentals/anti-slop.md`：雷同的测量（2026 论文）、10 月新增的痕迹、Impeccable 4.8 与 taste-skill 重写后的说法。`platforms/README.md`：路由表与"上一版的变化"更新。
- `critique-design/references/heuristics.md`：AI 发现引用 HAX 18 条的编号；Carbon 式 AI 标签用法；触控 Mac 的悬停；嵌入宿主的典型违规；数据视图的 Chartability 关键项。

### 变更（skill）

- `skills/design-studio/SKILL.md` 0.15.0 → **0.16.0**（正文未改）；`skills/critique-design/SKILL.md` 0.3.5 → **0.4.0**（heuristics 有新规则）；`skills/implement-design/SKILL.md` 0.3.4 → **0.3.5**（stacks 的事实更正）。`README.md` 与 `.claude-plugin/` 同步。
- 对照复核后的来源重读、内容未改、只更新复核日期：`critique-design/references/rubric.md`、`disciplines/brand.md`、`disciplines/marketing-sites.md`、`fundamentals/materials.md`、`fundamentals/portable-mockups.md`、`fundamentals/typography.md`、`process/render-and-look.md`、`process/research.md`。耐久的 `directions.md`、`handoff.md`、`redesign.md`、`truth-files.md` 未到期，未动；`graphics.md` 的社交平台尺寸本轮没有重查，复核期限不变。

### 新增与变更（证据层）

- `research/sources/`：42 份复核、30 份新增、2 份归档（`design-md-format`、`dtcg-design-tokens-format` 移入 `research/sources/archive/`）。清单与更正见 `research/log.md`。
- `scripts/build-research-index.py`：支持归档目录；归档摘要在 INDEX.md 末尾单列、不计逾期，skill 引用归档 id 时 `--check` 报错并提示后继 id。`research/README.md` 加"怎么归档一份来源"。
- `research/topics/` 九篇都加了结论、关闭了已解决的未决问题、写了变更记录；`research/backlog.md` 的待补来源第 1、3–10 项完成，日历触发表重写并加新登记项。

### 变更（资源目录）

- 新增 6 条：`vscode-ux-guidelines`、`office-addin-design`、`chrome-side-panel-api`、`android-adaptive-icons`、`tencent-ardot`、`vercel-design-md`（共 819 条）。
- 按复核改写 12 条：AI Elements（11 月底迁入 shadcn/ui）、taste-skill（2026-10 重写）、Impeccable（4.8 的规则数）、Carbon for AI（新地址；自家 AI 标签指引链接 404，改指组件文档）、支付宝小程序设计（`llms.txt` 与 `.md` 入口）、Harmonizer（仓库无许可证文件）、APCA 计算器、Mobbin MCP（套餐与限流）、Figma Make、v0、MCP Apps、A2UI。
- 20 条验链观测追加到 `catalog/observed.jsonl`（`android-adaptive-icons` 改用重定向后的规范地址后重测一次）；7 张缩略图重拍，`chrome-side-panel-api` 首拍未加载样式，加 `shot-overrides.json` 等待后重拍。

### 变更（反馈闭环）

- 处置并归档 3 条：`light-dark-fallback-none-needed`、`draw-the-stress-content`（见上）、`critic-cannot-write`（重复：0.13.0 已写进 critic-brief 的 Return）。其余条目留在 inbox，等下一次 evolve。`feedback/log.md` 追加一节。

### 验证

- 闸门 G1–G9 通过；站点冒烟测试通过（jsDelivr 字体请求在本机网络下被关闭连接，属不计入闸门的外部失败）；`scripts/test-seed.py`、`scripts/test-feedback-status.py`、`npm run test:evals` 通过。
- `light-dark()` 回退：把模板里的函数名改成未知名，在 Chromium 156 里模拟不支持的引擎。旧模板：浅色与深色系统设置下主按钮背景都是 `rgba(0, 0, 0, 0)`、白字，页面底色透明；新模板：两种设置下都完整回落到浅色主题；在支持的引擎里新旧模板的计算值逐项相同。`color_tools.py matrix --from` 对新模板的输出与旧脚本对旧模板的输出逐字相同；旧脚本读新模板会把回退块当成深色值，所以脚本修改是必需的。
- 摘要里要写进规则的事实另行重抓：Stripe、Evil Martians、Vercel design.md 与其文章、Figma Make 两篇、v0 文档、clreq 2026-10-07 TR 的版心行距原文。新弹簧行的 d、过冲与收敛时间用与原表相同的方法计算，并先复算原表三行确认一致。

### 未验证

- 新规则都还没有在宿主项目或评测里跑过。`light-dark()` 回退只在 Chromium 里模拟过，没有在真实的旧 Safari 或微信内置浏览器上试。
- GB/T 47523-2026 正文、ISO/IEC 40500 项目页、Stitch 文档页没有读到；子 agent 读到而主 agent 没有重抓的数字，摘要里写明了出处。
- 触控 Mac 的指引没有点数值；HarmonyOS 没有减弱动效的规定；Claude Code 不在 MCP Apps 宿主列表里，但这只是社区矩阵的读数。

## [0.15.0] - 2026-10-27

真实使用中，agent 把实验室展示页里已经为另一个 brief 写好的方向当成了新项目的多方案答案。`options` 增加来源边界、项目依据与交付前的 provenance 闸门（MINOR）；展示页和 16 套实验方向保留，不把它们变成名称黑名单。

### 修复（skill）

- `skills/design-studio/SKILL.md` 核心规则：宿主项目的受众、任务、内容和约束先于实验室示例；禁止把 demo、showcase、eval、模板或旧项目的完整方向包当作本轮候选。
- `references/process/directions.md` 新增 §0，并将 deep / options 的执行入口改为 §0–10：默认候选池只能由本轮 brief 新写的 7 个 referents 产生；用户点名的参考只能固定被点名的质量，仍须重新派生坐标、内容、绘制与渲染。每个方向新增两个 brief anchors 和替换测试；上板前，非 Canon 卡回溯本轮 referents 与 seed、获准的 agent pick 或用户 pin，Canon 回溯 rut / 现有结构。参考可以借一个孤立手法，但必须写明不取什么以及在当前项目里怎样改变，不能整套搬运或换名轻改。
- `references/process/directions.md` §6–7 与子 agent 任务包同步上述边界；方向卡和方案板模板加入 brief anchors / Brief fit，保留原有 Good at，参考表新增“宿主项目中的具体改变”，Origin 增加 `user pin`。方案板的三份样例明确只是脚手架，不能换文案和颜色后充当三方案。
- `skills/design-studio/scripts/seed.py`：修复原有的 pinned 参考可能再次被抽中的问题。referent 第四段可写 `pinned`，这些行退出随机池、单独进入 JSON 与 Seed column，`--pick` 只计算随机方向；保留原始 #N 位置，固定 N 时 `pin + rolled` 恰好且不重复。无 pin 的调用方式不变。新增 `scripts/test-seed.py` 覆盖普通六方向、5 rolled + 1 pin、确定性、位置与全 pin 错误，并接入 Linux / Windows CI。

### 变更（展示页）

- `docs/lab/index.html`、`docs/lab/app.js`：中英说明都明确这些方向只服务于 Design Skill Lab 自己的资源目录，不是新项目的通用预置方案，可研究局部手法但不能整案套用。
- `docs/lab/content.js`：在 `CONTENT.styles` 源头加同样的 agent 可读边界；16 套展示数据本身不变，避免误伤独立得出的合理设计词汇。

### 新增（回归）

- `evals/options-preset-leak.md`：独立的全仓库可见性回归协议。固定一个与资源目录无关的六方案 brief，检查恰好六方向、本轮 referents + seed、项目依据、真实项目内容、方案板和六张 PNG；带直接复制前六套展示方向的确定失败负例、允许合理局部参考的正例，以及用户点名 Swiss Grid 后 `5 rolled + 1 pin` 的转化与去重场景。`evals/README.md` 加入口，不混入六份主评分 brief 的聚合规则。

### 变更（版本与反馈）

- suite 0.14.1 → **0.15.0**；`README.md` 与 `.claude-plugin/` 同步。记录一条 `correction` 反馈。

### 验证

- 两个独立的普通 candidate-only 行为样本：同一社区剧场 brief 各产生 7 个本轮 referents、6 张不同方向卡；机械核验 seed、brief anchors、结构轴与展示概念包扫描均通过。两组方向分别为“行值日志 / 串联时刻 / 场务任务带 / 本人复核签 / 空位磁板 / 当日揭示”和“沿线到岗 / 留名格架 / 七格值周 / 当值签行 / 名牌归槽 / 逐条提示”，没有取展示页前六套。
- 一个 pinned-reference 行为样本：用户点名 Swiss Grid 的严格网格，`5 rolled + 1 pin` 合成六个不同方向；pin 仅出现一次，生成新方向“候场坐标”，只保留严格网格并转成剧场的时间、区域、人员与本人权限语义列。
- `scripts/test-seed.py` 五项通过，含逐槽 rolled 结果和原始 #N / file_line 映射；另与 HEAD 的旧脚本比对，无 pin 时 key 与六个 board slots 完全一致。`scripts/test-feedback-status.py`、`npm run test:evals` 通过。
- 全量 G1–G9 通过；站点 smoke 27 个访问场景、59 次页面加载通过。完整样本首轮与确认轮各 9 张 PNG（六方向、桌面 / 手机方案板、缩略图）均渲染成功（capture verdict = ok），六方向与方案板的 lint floor 均为 0；警告保留在样本检查记录中。

### 未验证

- 没有按完整协议跑修复前后各三样本，因此不报告泄漏率；上述是候选行为冒烟与一份完整渲染样本，不是统计结论。
- 当前 Harness 的 `read_image` 因 darwin-arm64 libvips `DLOPEN_FAILED` 无法打开 PNG；完整样本只声明 rendered = ok，不声明 looked-at 或实际灰度缩略图目视检查通过。

## [0.14.1] - 2026-10-16

用户补充一个站点，资源目录 +1，无契约变化（PATCH）。

### 变更（资源目录）

- `catalog/resources.jsonl` 新增 `shaders`（shaders.com，共 813 条）：200+ 个 MIT 开源的 WebGPU 特效组件（渐变、噪点、玻璃、金属、形变、光标效果），React/Vue/Svelte/Solid/原生 JS 与 Framer 通用；附免费无限画布编辑器，导出即所得组件代码；另有 MCP 服务供 agent 检索安装。归 `assets:backgrounds`，同挂 `ai:design-mcp-servers` 与 `code:motion-libs`，S 档，`origin: user-2026-10-16`。观测为 static，缩略图已拍。

### 变更（skill）

- `skills/design-studio/SKILL.md` 0.14.0 → **0.14.1**（正文未改）。`README.md` 与 `.claude-plugin/` 版本号同步。

## [0.14.0] - 2026-10-11

第四个宿主（宿主 D：中文桌面应用，界面用 egui 原生绘制，另有一个 Web 端）用过之后写回 3 条反馈：窄的桌面窗格被当成手机来截图和检查、原生界面没有出构建截图的办法、用户说"用设计 skill 统一样式"时先被选中的是另一个落地页 skill。两个脚本多一个 `--no-touch` 开关，截图报告多一个 `touch` 字段（MINOR）。不加开关时的行为、已有的命令行和报告字段都没有变。

### 修复

- `skills/design-studio/scripts/capture.mjs`、`scripts/lint.mjs`：两个脚本把宽度小于 600 的视口一律模拟成手机（触摸、没有悬停、移动端 UA），`lint.mjs` 还会报 44 px 的 `touch-target` 和 `input-zoom` 警告。宿主把桌面应用里 320 宽的侧边抽屉单独画成一帧，结果只用鼠标的窗格收到一串触摸目标警告，新上下文评审把它们算进了底线。套件自己的参考文件早就写了这类界面（`platforms/desktop.md` 的窗格，`platforms/embedded-hosts.md` 里 320–480 宽的 Office 任务窗格，`layout-and-spacing.md` 的"桌面指针界面 24–32 px 控件"），脚本的假设和它们对不上。新增 `--no-touch`：窄帧保持鼠标指针、悬停和桌面 UA，`lint.mjs` 不再报这两类警告。路由表里可以写 `"touch": false`，整份文件或单条路由都行，所以同一次运行里的抽屉帧和手机帧可以各按各的拍。`lint.mjs` 的 `--no-touch` 不能和 `--touch`、`--platform` 同用（退出码 2）。`capture-report.json` 每张图记 `touch`（是否按手机模拟）。

### 新增（skill）

- `references/process/render-and-look.md`：§3 截图陷阱加"窄不等于手机"，§1 工具表和 §5 第 4 步提到 `--no-touch`。`platforms/desktop.md` §5、`platforms/embedded-hosts.md` §5 各加一句指过去。
- `critique-design/references/rubric.md` F4：指针界面里宽度小于 600 的帧用 `--no-touch` 检查；没加开关的运行报出的 44 px 警告不算问题。`templates/critic-brief.md` Track B 的 lint 一行写明按契约的输入方式带 `--touch`、`--platform` 或 `--no-touch`。
- `implement-design/references/stacks.md` Desktop 一节：没有模拟器和预览的原生工具包（egui 这类即时模式 GUI），构建截图来自把界面离屏渲染出来、服务换成桩，尺寸和倍率与设计稿一致；不靠启动一个会接入真实网络或账号的应用。egui 可以用 `egui_kittest`（`wgpu` 和 `snapshot` 两个 feature，`Harness::snapshot`；0.36 版，2026-10-11 在 docs.rs 上核对）。宿主那一轮是从头写了一个无头 wgpu 的渲染脚手架。`implement-design/SKILL.md` §4 第 1 步的"native: simulator or goldens"加上离屏渲染并指向这一节。
- `skills/design-studio/SKILL.md` 的描述：加"restyles or unifies the look of existing product UI across app and web"，中文关键词加"美化、样式统一"。没有加单独的"样式"和"更好看"：前者会碰到纯 CSS 重构（触发集 t071，应当不触发），后者是触发集里特意留的两可行（t038）。描述 918 → 998 字符，上限 1024。

### 变更（skill）

- `skills/design-studio/SKILL.md` 0.13.0 → **0.14.0**（描述改了，正文未改）。
- `skills/critique-design/SKILL.md` 0.3.4 → **0.3.5**（正文未改）。
- `skills/implement-design/SKILL.md` 0.3.3 → **0.3.4**。

### 变更（反馈闭环）

- 3 条条目处置后归档，`feedback/log.md` 追加一节；新提案 P10（在真实宿主里、装着别的设计 skill 时抽查触发）。

### 验证

- 复现页面：320 宽的桌面抽屉，28 px 高的按钮和输入框，页面自己显示 `pointer` / `hover` 媒体查询和 UA 的结果。改之前：截图里是 `pointer: coarse / hover: none`、移动端 UA，lint 报 3 条 `touch-target` 和 1 条 `input-zoom`。加 `--no-touch`：`pointer: fine / hover: hover`、桌面 UA，lint 没有警告，退出码 0。不加开关时 lint 的输出和原来一样；390 和 1280 两张截图的 `sha256` 与 0.13.0 的脚本拍出来的相同。
- 路由表：一份文件里抽屉帧（320，`"touch": false`）、手机帧（390）、桌面帧（1280）一次拍完，报告里 `touch` 依次是 false、true、false。
- 描述：代理方法（`evals/run_triggers.md` 的批量变体，不是真实触发率）。列表里放进三个 skill 和这台机器上装着的另外三个设计类 skill（包括那个落地页 skill）；9 条请求（宿主用户的原话、一条换了说法的、触发集里 7 条邻近行：t019、t040、t049、t059、t071、t073、t078）；新旧描述各 3 轮，每轮一个全新上下文；子 agent 没有单独指定模型，沿用本会话的设置（Opus 5.5）。54 个回答全部符合预期，新旧两组逐条相同。

### 未验证

- 描述的改动有没有用，没有证据。代理方法是强制选择，旧描述在里面本来就赢，复现不了宿主里的那次选错；它只说明加的词没有让邻近的 7 行走错。真实宿主里的情况见提案 P10。
- `--no-touch` 和离屏渲染的写法都还没有在宿主里用过；`egui_kittest` 只核对了文档，没有跑。

## [0.13.0] - 2026-09-29

宿主 C（中文个人媒体库 Web）又一轮重设计之后写回 5 条反馈：`lint.mjs` 的对比度误报、截图会改动被拍应用的数据、两处措辞与实际不符、implement 模式下没画过的界面能不能在构建里设计。截图报告多一个 `writes` 字段，implement 模式多一条有前提的例外（MINOR）。已有的命令行、报告字段、模板结构都还在。

### 修复

- `skills/design-studio/scripts/lint.mjs`：对比度在整页截图上测量，而 fixed 和 sticky 的层在整页截图里停在第一屏的位置。390 宽、底部固定标签栏时，恰好在栏下面的文字被当成"字色压在栏的背景上"，报出约 1.0:1 的"measured"失败，计算值其实是 10–17:1；宿主的作者和评审在六种主题组合里逐条手工排除。现在滚动位置 0 时被 fixed 或 sticky 层盖住的行不参与采样；整段都被盖住的文字改用计算值，依据写作 `computed, under a fixed or sticky layer at scroll 0`，真实的低对比照样判失败。判断遮挡用命中测试，测试期间所有元素临时接受命中，所以 `pointer-events: none` 的固定层也认得出。
- `references/process/system.md` §5：原文说按属性划分作用域，"选择器就能在任意元素上实时预览任意主题族"。这只对 token 成立（自定义属性从最近的作用域继承）；`[data-family="a"] .item { display: none }` 这样的结构规则对任何一层 `a` 祖先都生效，嵌套在 `a` 页面里的 `b` 预览也会被套上 `a` 的结构。宿主因此放弃了实时预览，改成小的 SVG 示意图。现在写明区别，结构规则用 `@scope ([data-family="a"]) to ([data-family])`（Baseline 2026），或用 iframe、静态示意。
- `critique-design/templates/critic-brief.md` 的 Return 一节：宿主拒绝子 agent 写报告文件时（宿主 C 的回复是"subagent 只能以文本返回报告"），把整份报告放在回复末尾的一个代码块里，作者原样保存。

### 新增（skill）

- `scripts/capture.mjs`：`capture-report.json` 新增 `writes`，列出这次运行里页面发出的 GET、HEAD、OPTIONS 以外的请求（方法、来源和路径，不带查询串）及次数，包括页面离开时在 `pagehide` 里发的 beacon；有写请求时控制台提示，不影响退出码。每张图拍完先把页面导航到 `about:blank`，让离开时的请求在运行期间发出。离开时的 beacon 只有浏览器级拦截（CDP `Fetch`）看得到，页面级的请求事件、页面级 CDP 和 Playwright 路由都收不到，所以按运行汇总，不归到单张图。登录脚本发的请求不算。浏览器不支持时写 `"not recorded"`。
- `references/process/render-and-look.md` §4：截图和 lint 会执行被拍应用自己的脚本（自动保存、`pagehide` 时记播放进度、"最近查看"、统计），"只读"的步骤也会写数据。宿主那一轮里播放页每拍一次就保存一次进度，下一轮评的已经是另一份数据；独立评审是因为自己的截图改了接口输出，才发现这其实是一个数据丢失的缺陷。现在要求用一次性数据集、每轮之前重置、看报告的 `writes`、对比一轮前后界面所用接口的输出；有写请求或变化，要么作为缺陷报告，要么作为截图的副作用写明。
- `references/process/handoff.md` §1（提案 P9，主人同意）：implement 模式里没画过的界面族仍然先画；构建能在浏览器里渲染时可以改在构建里设计，四条都满足才算画过：写代码前先写界面契约并在 decisions.md 记 `designed in build`；按声明的尺寸、主题、状态截图、过底线，并和画过的界面逐个控件比；新上下文评审用 `fresh` 模式，任务说明带上契约；那一轮评审过门槛，确认后的截图当作验收清单里的设计稿。原生、golden、模拟器的构建不适用。

### 变更（skill）

- `skills/design-studio/SKILL.md` 0.12.0 → **0.13.0**（正文未改）。
- `skills/critique-design/SKILL.md` 0.3.3 → **0.3.4**（正文未改）；`templates/critic-brief.md` 除上面的 Return 外，manifest 下加一行"Designed in build, no design shot"。
- `skills/implement-design/SKILL.md` 0.3.2 → **0.3.3**：§4 第 3 步的"退回设计"指向 handoff §1 的例外。

### 变更（反馈闭环）

- 5 条条目处置后归档，`feedback/log.md` 追加一节；提案 P9 提出后经主人同意实施，移到"已处置"。

### 验证

- `lint.mjs`：复现页面（底部固定栏盖住第 20、21 行）修复前 2 条 1.00:1 误报，修复后 0 条；栏设为 `pointer-events: none` 时同样为 0 条，去掉命中测试的处理就复现；把一行改成 `#bbb` 仍按计算值 1.92 报出。`templates/options-board.html`、`templates/artboard.html`、`docs/index.html` 新旧版本的 JSON 输出逐字相同。
- `capture.mjs`：本地服务器的页面在加载时 POST `/api/seen`、在 `pagehide` 里 beacon `/api/progress?token=...`。改之前拍 2 张，服务器两个计数各加 2，报告里没有任何记录；改之后拍 4 张，`writes` 为 seen 4 次、progress 4 次，与服务器计数一致，查询串没有进报告。本地样稿 `writes` 为空；路由表加登录脚本时登录的 POST 不计入；`--freeze` 照常拒绝再写；公网 https 页面照常拍摄，http 200。
- `@scope`：在 Chrome 154 上验证了三种写法：普通后代选择器漏进嵌套的另一个族，`@scope (…) to ([data-family])` 不漏且在页面上照常生效，颜色 token 按最近作用域继承。Firefox 和 Safari 没有测，支持版本取自 `research/sources/web-baseline-2026.md`。
- 评审报告的回退：搭一个最小宿主（一张 390 深色播放页截图、冻结批次、按模板填好的 critic brief），用无头 Claude Code 会话当评审，只放行 Read / Glob / Grep，写文件和 Bash 都会被拒。它试了 1 次 Write、4 次 Bash，全被拒，然后按 Return 一节先给处置结论（`fix`）和修复列表，最后用一个代码块给出整份报告（7245 字符），第 1 轮该有的章节都在，引用了 `capture_id`。裁图做不出来，它改为给出每个区域的坐标。只运行了一次，费用 $1.04。

### 未验证

- P9 的例外还没有在宿主里跑过：它的前提能不能挡住 0.10.1 那一轮"表单控件粗大、不对齐"的问题，要等下一次 implement 模式的运行。
- 截图副作用的做法只在本地模拟应用上验证了脚本部分；宿主真实应用里的数据集重置和前后对比没有再跑。

## [0.12.0] - 2026-09-29

0.10.x 的指引第一次在真实运行里跑了一遍：一个全新的 agent 在模拟的拷贝安装里，照用户原话设计一个中文个人媒体库的首页并出三个方向。指引大多照着做了；这次运行自己又写回 5 条反馈，其中一条是截图脚本的缺陷。`capture.mjs` 多一种失败判定、路由表多两个键，样稿多一个帧约定（MINOR）。已有的命令行、报告字段、模板结构都还在。

### 试跑看到了什么

条件：三个 skill 整目录拷贝到临时目录（和宿主 C 的安装方式一样），宿主项目只有一份 README；用户请求是"设计首页，给我三个方向，我来选；反馈采集开着吗"。agent 不知道要考察什么。下面每一条都是对着它留下的文件和最终回复核对的。

| 0.10.x / 0.11.0 的规则 | 这次运行里 |
| --- | --- |
| 先给看再问 | 做到了。方案板组装并在 1440 和 390 下渲染过；让用户选的那条消息先给出方案板路径和六张截图的路径，再提问 |
| 样例数据混排各种状态 | 做到了。14 条里未看 9、已看 3、看到一半 2，另有最长标题、中英混排、缺封面 |
| 界面契约写明默认排序、每行字段、状态不靠颜色、低频字段收起 | 做到了，四项都在 First viewport 里 |
| brief 的高频任务写成终点线条件，用混合数据检查 | 做到了，另有一条"三种观看状态在灰度截图里仍可区分" |
| 决策记录写明是谁选的 | 做到了："用户还没有选，没有任何方向被采用" |
| 采集自检 | 做到了：跑了脚本、照原文回答关着和原因，并说明不会替用户设环境变量。但用户只问了状态，它也写了草稿，是 0.11.0 的措辞把两种请求并在了一句里 |
| 底线、评审、用户三个结论分开报 | 部分做到：底线和"评审还没做"分开写了，没有单独写用户这一项 |
| 冻结批次、剥离测试、implement 模式的界面覆盖、Identity 的计分说明、"全部完成"状态 | 这次没有走到，或者 agent 明确推到选定方向之后，没有验证 |

这是一次运行，执行者和写规则的是同一个模型，运行条件由实验室自己搭，不是评测，不能当作"规则有效"的证明。它能说明的是：规则读得懂、照着做得下去，以及哪里还会卡住。

### 修复

- `skills/design-studio/scripts/capture.mjs`：整页截图超过 Chrome 单边 16384 设备像素时，图片下半截会重复页面顶部，而脚本照样报 `ok`。现在判为 `too-tall`（退出码 1），提示降低 `--dpr` 或把下面的区块按状态分开拍。复现：9000 px 高的页面在 DPR 2 下拍成 780 × 18000，从 8192 px 处折回第一行；DPR 1 下正常。
- `references/feedback.md` §1：把"问采集开没开"和"要求做复盘"拆成两条。只问状态就只回答状态，什么都不写；要求复盘而采集关着时才写草稿。

### 新增（skill）

- `capture.mjs` 的路由表：每条路由可以有自己的 `viewports` 和 `themes`；`base` 可以是本地文件（相对路径按路由表所在目录解析）。一份样稿里不同尺寸的帧由此可以一次运行拍完，出一份报告。命令行给了 `--viewports` 或 `--themes` 时仍然覆盖文件里的值。
- `references/fundamentals/portable-mockups.md`：一个文件里放同一界面的多个目标时，每个 `.screen` 带 `data-frame`，用 `?frame=<name>` 一次只显示一帧，这样每一帧都能单独按自己的尺寸、从滚动位置 0 截图和检查。
- `templates/options-board.html`：一个方向可以有多个帧（每个目标一个 `.stage`）。尺寸标签逐帧列出，缩略图按"方向 + 帧名"标注；只有一帧时和以前一样。

### 变更（skill）

- `skills/design-studio/SKILL.md` 0.11.1 → **0.12.0**（正文未改）。
- `references/process/directions.md`：§6 任务包写明每个目标一个 `.screen`、用 `?frame=` 切换、用带各自视口的路由表一次拍完；§10 写明以用户选择收尾的一轮怎样算完成（每一帧过了渲染和底线、方案板看过），独立评审等选定方向画完各状态之后再做。
- `references/process/render-and-look.md`：§2 一次运行、一个目录、一份报告，第二次运行写进同一目录会替换报告；§3 整页截图的高度上限；§4 失败类型加 `too-tall`。

### 变更（反馈闭环）

- 试跑写的 5 条草稿用 `scripts/collect-feedback.py --import` 收进 inbox，处置后归档；`feedback/log.md` 追加一节。

### 验证

- `too-tall`：同一页面 DPR 2 判失败、DPR 1 通过。路由表：两帧三张图一次运行出一份报告；命令行覆盖仍然生效；本地 `base` 不存在时退出码 2；http 的 `base` 和以前一样。方案板模板：一个方向放桌面和手机两帧，尺寸标签和缩略图标注正确，单帧方向不受影响。

### 未验证

- 新的帧约定和路由表写法还没有被别的 agent 用过。
- 上表最后一行列出的规则仍然没有在任何运行里验证过。

## [0.11.1] - 2026-09-29

0.11.0 在 Windows 上验证过了，把结果和验证出来的写法记下来。契约不变，PATCH。

### 验证

- **CI**：分支推送后 `windows` 任务第一次运行，`scripts/test-feedback-status.py` 6 项在 Windows Server 2025 上全部通过（目录联接安装、拷贝安装、插件安装、环境变量的三种情况）；gates 和 smoke 同时通过。
- **宿主 C 那台机器**（Windows 11 专业版 26200，Python 3.14.5，Node 24.16.0，Codex Desktop），由主人转去执行，五步全部符合预期：
  - 用 Codex 自带的 skill-installer 加 `--ref` 从 0.9.0 升级到分支版本，三个 skill 变为 0.11.0 / 0.3.3 / 0.3.2。
  - `feedback_status.py`：拷贝安装回答 `capture: off`、`why: copied install`，退出码 1；环境变量指向已存在的文件夹时回答 `capture: on`、`via: DESIGN_SKILL_LAB_INBOX`，退出码 0；指向不存在的路径时回答关，并且没有创建那个路径。
  - `capture.mjs --locale zh-CN --timezone Asia/Shanghai --freeze`：报告里 `capture_id`、`frozen`、`locale`、`timezone`、`sha256`、`source_sha256` 齐全；报告里的 `sha256` 与系统算出的 PNG 摘要一致；同一条命令再跑一次被拒绝（退出码 2），PNG 和报告的长度、修改时间、摘要都没有变。

### 变更（skill）

- `skills/design-studio/SKILL.md` 0.11.0 → **0.11.1**（正文未改）。
- `references/process/render-and-look.md` §1：没装 Playwright 走 npx 时，在 PowerShell 里要给字面路径。那台机器上第一次重跑失败，原因是 npx 的包装脚本会重新解析命令行，命令里的 `$script:` 变量在它的作用域里取不到；换成字面路径后通过。

### 变更（文档）

- `README.md`：安装一节新增"Windows 上的 Codex"：安装与自检命令、升级时安装器不覆盖已存在的目录（先改名或删除）、`--ref`、用环境变量开采集、PowerShell 里 npx 的写法。版本表同步。
- `feedback/proposals.md` P8：写入验证结果。`feedback/log.md` 追加一节。

### 未验证

- Codex 认不认目录联接装的 skill。脚本对联接的判断在 CI 里验证过，宿主认不认是另一回事；拷贝安装加环境变量已经够用，所以没有在那台机器上试。
- 0.10.0、0.10.1 的指引改动还没有在宿主项目或评测里跑过；一次模拟拷贝安装的试跑正在进行，结果另记。

## [0.11.0] - 2026-09-29

把上一轮留下的提案做完：截图批次能被机器认出来，任何安装方式都能问出反馈采集是开是关，拷贝安装也能开采集。新增一个 skill 脚本、一个环境变量、`capture.mjs` 的三个选项（MINOR）。模式、交付物目录、reference 路径不变；已有的命令行和报告字段都还在，默认行为不变。

### 为什么

0.10.0 和 0.10.1 把做法写成了文字，但两件事光靠文字不牢靠：评审引用的图会不会被同名文件替换，靠的是作者自觉；采集开没开，靠的是一段只能在 POSIX shell 里跑的解析脚本，而第三个宿主正好在 Windows 上。主人要求把开着的提案都处理掉，P7、P8 因此从文字做法变成脚本；顺带清理了两条早已做完却还挂在"待办"的提案。

### 新增（skill）

- `skills/design-studio/scripts/feedback_status.py`：回答这份安装的反馈采集是开是关、条目写到哪、为什么，关着时说明怎么打开。按顺序看两处：环境变量 `DESIGN_SKILL_LAB_INBOX`（一个已存在、可写的文件夹），然后是 skill 链接自的实验室检出。只用 Python 标准库；退出码 0 开、1 关。
- 环境变量 `DESIGN_SKILL_LAB_INBOX`：让拷贝安装和插件安装也能开采集。它可以指向本仓库的 `feedback/inbox/`，也可以指向任意文件夹（条目之后用 `scripts/collect-feedback.py --import` 收回），所以没有本仓库检出的机器也能用。由用户设置；skill 写明 agent 不设它，也不替用户建它指向的文件夹。
- `skills/design-studio/scripts/capture.mjs`：
  - 报告 `capture-report.json` 新增 `capture_id`、`frozen`、`build_stamp`、`locale`、`timezone`；每张图带 PNG 的 `sha256`，本地文件另带 `source_sha256`。
  - `--freeze`：把这一批标为正在评审的那一批。之后任何一次运行只要目标目录里是冻结的一批就拒绝写入，退出码 2，并提示换目录。
  - `--locale`、`--timezone`（路由表里的同名键）：浏览器语言和时区，默认仍是 en-US 和本机时区；填错时以退出码 2 结束并说明格式。

### 变更（skill）

- `skills/design-studio/SKILL.md` 0.10.1 → **0.11.0**（正文未改）。
- `references/feedback.md` §1：解析 inbox 改为跑 `feedback_status.py`，原来的 POSIX 脚本删除；写明两处查找的顺序和环境变量归用户设置；用户问起时照脚本的 `why:` 和 `turn on:` 回答。§4 的文件路径写法从 `$LAB/feedback/inbox/` 改为 `<inbox>/`。
- `references/process/render-and-look.md`：§1 工具表写上语言、时区和冻结，删去"语言固定为 en-US、没有时区选项"；§4 中文产品用 `--locale zh-CN --timezone Asia/Shanghai` 拍；§5 "冻结评审看到的那一批"改为用 `--freeze`，问题引用 `capture_id`。
- `skills/design-studio/scripts/lib/capture-core.mjs`：`newPage` 多一个可选的 `timezoneId`，其余调用方不受影响。
- `skills/critique-design/SKILL.md` 0.3.2 → **0.3.3**（正文未改）；`templates/critic-brief.md` 的 Capture set 一行改为写 `capture_id`，并要求每条问题引用它。

### 变更（反馈闭环、工具与文档）

- `feedback/proposals.md`：P1、P2、P7、P8 移到"已处置"，各自写明做了什么、没做什么和原因。P1、P2 的主体在 0.8.0 就做完了，当时没有移；P1 剩下的语言和时区这次补上，"线上后端 + 本地前端"的路由替换不做（只有一个宿主用过，接口定不下来）。P8 里"默认在宿主项目留草稿"和"提交到 GitHub"两项不做。P3–P6 没有动：它们要等第二次观察，或者要第三轮评测、留出的 brief 和人工评审。
- `scripts/test-feedback-status.py`（新）：`feedback_status.py` 的自测，搭出链接、拷贝、插件、环境变量几种安装，核对脚本的回答；Windows 上用目录联接。
- `.github/workflows/check.yml`：gates 任务多跑这条自测；新增 `windows` 任务在 `windows-latest` 上跑同一条自测。
- `README.md`：安装步骤加自检命令；脚本表加 `feedback_status.py` 和 `test-feedback-status.py`；"使用反馈"写明三条路；版本表同步。`feedback/README.md` 的捕获约定同步。

### 验证

- `capture.mjs`：冻结的目录再次写入被拒绝（退出码 2）；报告里的 `sha256` 与磁盘上的 PNG 一致；不加 `--freeze` 时同一目录可以反复写入；`--locale` / `--timezone` 在命令行和路由表里都生效（页面里读到的语言、时区、日期格式随之变化），填错时退出码 2。
- `feedback_status.py`：自测 6 项在 macOS 上通过。

### 未验证

- **Windows 上一次都没跑过。** `windows` 这个 CI 任务要等分支推上去才会第一次运行；`feedback_status.py` 在真实的 Codex Desktop 里、README 缺的 Windows 链接安装写法、Codex 认不认目录联接装的 skill，都要在那台机器上试。
- `source_sha256` 只覆盖入口 HTML 文件，它引用的样式和脚本变了不会反映出来。
- 0.10.0、0.10.1 的指引改动还没有在宿主项目或评测里跑过。

## [0.10.1] - 2026-09-29

0.10.0 留下的四个未核实问题得到宿主那台机器的回复，据此修正归因并补两处指引。与 0.10.0 是同一轮反馈的收尾，契约不变，按 PATCH 计。

### 为什么

回复依据原始会话、工具调用和评审文件，改变了两条归因，并给出一条评分校准证据：

- **控件粗大不是还原问题，是没有设计稿。** 方向稿只画了首页和部分详情；被批评的表单、选择器、手动修正控件在实现前没有画过，是直接在生产 CSS 里边设计边实现的，因此没经过渲染、底线检查和独立评审。
- **采集没接通的原因在安装。** 宿主是 Windows 上的 Codex Desktop，agent 用 Codex 自带的 skill-installer 从 GitHub 整目录拷贝安装，skill 目录和实验室根目录的关联在安装时就丢了；采集规则随后按预期关闭。
- **评分校准。** 初次重构第二轮评审给 Fit / Hierarchy / Identity 4 / 4 / 4（处置 `fix`，完整门槛未过），四分钟后用户反馈仍有模板感。Identity 给 4 的理由是几个母题在各主题、各页面里一直成立，也就是把"一致"当成了"属于这个产品"。

另外确认：三个方向画了也拍了，但方案板没有组装，用户是被文字问的。0.10.0 的"先给看再问"对得上，只改出处的写法。

### 变更（skill）

- `skills/design-studio/SKILL.md` 0.10.0 → **0.10.1**（正文未改）。
- `references/process/handoff.md` §1：`implement` 模式的验收截图清单覆盖构建涉及的每个界面族（表单、设置、修正类界面在内），不只是方向稿画过的；没有画过并渲染过的界面族，先画再写生产代码。
- `references/process/directions.md` §10：出处改为"三个方向画了也拍了，没有组装方案板，用文字让用户选"。
- `skills/critique-design/SKILL.md` 0.3.1 → **0.3.2**（正文未改）。
  - `references/rubric.md` Identity：一致性属于 Craft，不属于 Identity。贯穿每个页面和主题的母题，在这里只按它从哪里来计分；放在同品类任何产品上都成立的手法（编号条目、带框的封面行、分段进度条），用得再一致也是默认值；主题之间有差异，不等于其中哪一个属于这个产品。分数表本身没有改。
- `skills/implement-design/SKILL.md` 0.3.1 → **0.3.2**：§0 把"缺界面"列入询问或退回 design-studio 的情形；§4 没有设计稿的页面对照同一界面族里画过的那一张比，整个界面族都没画过的，先退回设计。150 行，预算 150，已无余量。

### 变更（反馈闭环与文档）

- `feedback/log.md` 追加"续"一节，逐题记录回复与处置；`control-alignment-and-text-scale` 的根因改判记在这里，已归档的条目不改。
- `feedback/proposals.md` P8 更新：写入安装事实（宿主只按形态描述），自检方案排到最前；异地机器上没有本仓库检出，环境变量方案对它无效。
- `README.md`：安装一节注明拷贝安装得到的是副本（升级要重装、采集关闭），宿主自带的安装器也可能是拷贝；版本表同步。

### 未验证

- Windows 上的链接安装写法，以及 `references/feedback.md` §1 的解析脚本在 Windows 上能不能跑，都没有验证过，所以 README 里没有写 Windows 的命令。
- 宿主装的是哪个提交没有核实。0.10.0 和 0.10.1 的改动都还没有在宿主项目或评测里跑过。

## [0.10.0] - 2026-09-29

消化第三个宿主项目的 6 条反馈：把"给用户看过""任务落到首屏""评审看的是哪一批图"从要求变成交付前能对上证据的关口。新增的都是现有章节里的指引（MINOR）；模式、交付物目录、reference 路径不变，surface contract 模板的 First viewport 多两行提示，评审任务说明模板多一行。

### 为什么

宿主 C（中文个人媒体库 Web，桌面与移动端）在另一台机器上用拷贝安装的套件跑了两次设计会话，事后回顾整理出 6 条，其中 4 条是用户的纠正。对照下来，相关规则大多已经有了（先渲染再展示、lint 通过不代表合适、界面契约有首屏和终点线、截图带构建标记），这一轮出的问题主要是执行时没落到证据上：只用文字描述三个方向就让用户选；方向结构不同、检查通过，用户仍觉得有模板感；brief 写了观看优先，首屏却分不清已看未看；评审看的是还在改动时拍的图。所以这一版不加新机制，只在规则的所有者文件里补上缺的那一句。处置记录见 `feedback/log.md` 2026-09-29 一节。

### 变更（skill）

- `skills/design-studio/SKILL.md` 0.9.0 → **0.10.0**（正文未改）。
- `references/process/directions.md`：
  - §10 新增"先给看再问"：让用户选择的那条消息要带上方案板的路径或 URL，以及每个方向一张 PNG（同样内容、同样尺寸）；文件落盘不算展示，文字描述的名称、配色、布局不算方案板；任何力度下让用户在几种外观里选都按 `options`，先画出来。
  - §10 决策记录写明是谁选的："用户选了 A""用户把 A、B、C 都留作主题""A 是默认启用，用户还没选"是三种不同的记录。
  - §6 content.md 的数据要把界面区分的各种状态混在一起；§8 写明通过缩略图测试只说明方向不同，不说明哪个够好。
- `references/process/render-and-look.md`：
  - §5 新增"冻结评审看到的那一批"：每轮评审的截图放进独立目录，报告回来之前不改构建、不往这个目录重拍；修复后拍进新目录，问题写明出自哪个目录；代码还在变时看的图只算探索，不出问题清单。
  - §9 底线（工具量到的）、独立评审（处置与门槛）、用户（接受、要求修改、还没看）三个结论分开报，互不替代。
- `references/fundamentals/anti-slop.md`：流程新增第 6 步"剥离测试"：渲染结果仍像模板时，把装饰层（眉题、非产品语言的标签、细线与边框、序号、偏移阴影）藏起来，同尺寸再拍一次；内容和主任务读起来一样好或更好，这层就是多余的。以内容消费为主的界面，首屏最大的东西是内容本身。它是诊断手段，不是风格要求。原第 6、7 步顺延为 7、8。
- `references/process/truth-files.md` §6：brief 点名的每个高频任务都写成一条终点线条件，并用混合数据检查；留在 brief 里的目标没有人会去查。
- `templates/surface-contract.md`：First viewport 对集合类界面多问四件事：默认排序、每行显示的字段、每种状态不靠颜色怎么读、哪些低频字段（编号、路径、来源）收在展开里。
- `references/disciplines/product-ui.md`：状态矩阵 Data 行的"典型"写明各种状态混排，新增"全部完成"。
- `references/feedback.md` §1：新增"用户问起时"的路径。用户问采集开没开、或要求做复盘，这是请求不是采集：回答开或关以及原因；采集关着时按 §4 的格式把条目写成一事一文件的草稿（默认 `.design/skill-feedback/`），说明未提交，由实验室的 `scripts/collect-feedback.py --import` 收回。静默自动采集的规则不变，仍然不留回退文件。
- `skills/critique-design/SKILL.md` 0.3.0 → **0.3.1**（正文未改）。
  - `references/heuristics.md`：§4 字号按信息的重要性定，主任务依赖的状态不因为所在区域次要就用说明文字的字号；§6 跨页面同角色控件（主按钮、选择器、搜索框、行内操作）的高度、圆角、字号、密度一致，控件行的高度与基线对齐，列表的操作列不随标题长短移动，触控下限靠命中区域而不是把控件画大；§7 压力样本加"各种状态混排"和"全部完成"；§13 装饰要么表达信息要么去掉。
  - `templates/critic-brief.md`：截图清单下多一行 Capture set（目录、捕获时间、报告回来前冻结）。
- `skills/implement-design/SKILL.md` 0.3.0 → **0.3.1**：§4 对比步骤要求没有对应设计稿的页面对照画过的页面逐个控件比（指向 heuristics §6）。149 行，预算 150。

### 变更（反馈闭环与文档）

- `feedback/`：6 条入库并归档到 `archive/2026-09/`；`log.md` 追加处置；`proposals.md` 新增 P7（`capture.mjs` 的报告里写批次标识，拒绝覆盖上一批）和 P8（拷贝安装、插件安装的反馈怎么回到实验室）。
- `feedback/README.md`：补录一节写明宿主在另一台机器上时的做法（宿主里写草稿，带回来 `--import`；整份汇总先按事件拆开）。
- `README.md`：三个 skill 的版本表此前停在 0.8.5 / 0.2.1，改为当前版本；"已知局限"的宿主反馈改为三个项目；"使用反馈"说明拷贝安装和插件安装时采集是关着的，以及怎么补。

### 没有做的

- 条目建议的"各主题保持操作语义一致"没有对应的事故，`interaction.md` §6 已有"同一动作同一名称同一位置"，没有重复。
- 没有新增 tell，也没有把这次对模板感的反感写成对某种颜色或风格的禁令。
- "播放不等于标记看完"是宿主的产品事实，不进 skill。

### 未验证

- 这些改动还没有在宿主项目或评测里跑过。6 条来自同一个项目的同一天，原始会话和评审记录留在宿主那台机器上，本仓库只见到转述。
- 宿主使用时的套件版本、那一轮的模式与力度、评审给的分数、套件是怎么装到那台机器上的，都还没有核实。

## [0.9.0] - 2026-09-28

交互与易用性：让"方便、快捷、舒心、高效"变成设计时能算、评审时能查的东西。新增一个 reference（MINOR）；模式、交付物目录不变，surface contract 模板多一个块。

### 为什么

盘点后发现套件的交互"地板"（焦点、目标尺寸、加载时序、表单、空状态）已经扎实，缺的是效率与行为：没有量化任务交互成本的方法（评审只写了"数一数步骤"）；组件的键盘模型、快捷键设计没有规则；中文输入法组字完全没人管——"选词回车就把消息发出去""搜索框在搜拼音字母"是中文产品最常见的交互缺陷之一；toast、tooltip、组合框等组件只写到"照 APG 做"，没写模式名之外必须决定的事。宿主复盘和评测里没有这方面的现场证据，所以本版全部依据新读的一手来源（见 `research/log.md` 2026-09-28）。

### 新增（skill）

- `skills/design-studio/references/disciplines/interaction.md`：交互成本、键盘模型、快捷键、输入法、组件行为表、顺手默认值的唯一所有者。
  - §1 任务成本：每个高频任务写成 KLM 操作串（M 思考 1.2 s、P 指点 1.1 s、BB 点击 0.2 s、K 按键 0.28 s、H 换手 0.4 s、W 等待）相加，用来比较方向、改版前后、鼠标与键盘路径；附一个派单的算例（11.3 s → 2.5 s / 2.3 s）。规则："先砍思考和寻找，再砍点击"。
  - §2 键盘模型：Tab 在组件间、方向键在组件内；删除和关闭后焦点的去处；选中与焦点区分；禁用项可聚焦并说明原因。
  - §3 快捷键：只给高频任务、必须有常规路径、不改标准键、避开系统 / 读屏 / 浏览器占用的组合，以及中文输入法切换键；单字母快捷键遵守 WCAG 2.1.4；在菜单、tooltip、命令面板、`?` 面板里可见；命令面板支持拼音与首字母匹配。
  - §4 输入法：组字期间回车只上屏，不发送、不提交；边打边搜、校验、字数统计等上屏后再响应；交付写明 `isComposing || keyCode === 229` 的双重判断（Safari 10.1–26.6 在完成组字的回车上报 false）；无头截图测不了，标"待确认"直到手测。
  - §5 组件行为表：菜单、组合框、页面搜索、tooltip、toggletip、toast、行内编辑、选择与批量、排序拖拽、标签页、滑块、上传、复制按钮，每行写触发、按键、关闭与焦点去处、设计必须决定的事。
  - §6 顺手与舒心：记住上次的选择、好的默认值、利用已知上下文、指针下的东西不乱动、可撤销与草稿不丢、同一动作同一名称同一位置、高频即时、手势跟手且破坏性操作松手才生效。
  - §7 交付物与陷阱。
- `skills/design-studio/SKILL.md` 0.8.5 → **0.9.0**：description 加"Specifies interaction"与"交互、易用性、快捷键"触发词；路由表 product-ui 一行并入 interaction；`standard` 阅读顺序允许把 interaction 作为第二个 discipline；新算子 **`streamline`**（降任务成本：少决定少步骤、默认值与记忆、操作到对象上、键盘路径；不动外观和任务）。为守住 200 行预算，"Contract changes"一句并入 Feedback 段。
- `templates/surface-contract.md`：新增 **Task cost** 块（Operate 界面的操作串与估算，前后对比，鼠标与键盘路径）；critic 按截图重算。
- `templates/handoff-spec.md`：Behaviour 节列出交互交付物（任务成本、键盘图与快捷键、组件的 APG 模式与待决项、输入法规则）。

### 变更（skill）

- `references/disciplines/product-ui.md`：加载段加响应时间三档（0.1 s 输入本身响应、1 s 保持思路、10 s 注意力离开，过 10 s 给百分比进度和停止）；数值仍只在这里。"Elsewhere"加 interaction。
- `references/disciplines/ai-experience.md`：输入框"Enter 发送"加输入法例外。
- `references/process/system.md`：组件行为除了 APG 模式名和键盘图，还要写模式留空的决定（链接 interaction §5）。
- `references/platforms/desktop.md`：Keyboard 一行链接 interaction。
- `skills/critique-design/SKILL.md` 0.2.1 → **0.3.0**：Power user 视角加"高频任务的成本、键盘路径与快捷键"。
- `skills/critique-design/references/heuristics.md`：§2 由"数步骤"改为按截图写操作串并与 Task cost 块对照，额外查重复输入和"寻找"；§8 加键盘（焦点去处、选中与焦点、快捷键可见、不改标准键、WCAG 2.1.4）、输入法、toast / tooltip 内容、"不在指针下移动"。

### 新增（证据层）

- 6 份来源摘要：`nng-heuristics`、`wai-aria-apg`、`ui-events-ime`、`klm-kieras`、`rauno-interaction-details`、`carbon-notification-tooltip`；`wcag-22` 补第 32 条（2.1.4）。主题 03 加结论 14–18、未决问题和约束；`research/backlog.md` 勾掉 §4 第 2、11 项，登记第 13 项（触屏 KLM、子菜单斜向容差、原生平台输入法等缺口）。

### 站点

- `docs/skills/index.html`：disciplines 列表加 interaction 链接。

### 未验证

- 新规则还没有在宿主项目或评测里跑过。KLM 时间取自 Kieras 1993 的教学版（原论文未读）；子菜单斜向容差、拖拽的键盘拾取、复制按钮的原地反馈、中文输入法切换键冲突标为业内共识（practice）。

## [0.8.5] - 2026-09-28

运行环境升到最新稳定版。suite 契约不变。

### 变更（基础设施）

- `.github/workflows/check.yml`：Node 22 → **26**，Python 3.12 → **3.14**（2026-09-28 的最新稳定线：Node v26.10.0、Python 3.14.7，也是本仓库本机开发用的大版本）。Node 26 目前是 Current 线，2026 年 10 月转为 LTS。
- Playwright 1.59.1 → **1.63.0**（`package.json`、`package-lock.json`）。原因是实测出来的：在 CI 上用四种组合各跑一次浏览器安装，只有“Node 26 + Playwright 1.59.1”失败——浏览器能下完，卡在解压，直到超时；Node 24 配两个版本、Node 26 配 1.63.0 都正常。自带的 Chromium 随之从 147 换成 153。

### 变更（skill）

- `skills/design-studio/SKILL.md` 0.8.4 → **0.8.5**。
- `skills/design-studio/scripts/lib/capture-core.mjs`、`scripts/shot.sh`、`references/process/render-and-look.md`：宿主项目没装 Playwright 时提示的版本改为 1.63.0。

### 变更（评测）

- `evals/README.md`：各臂统一安装的 Playwright 版本改为 1.63.0。渲染用的浏览器变了，之后的轮次与前两轮（Chromium 147）的渲染不再逐像素可比；分数本来也不跨轮比较。

### 验证

- 本机（Node 26.8.2）在 1.63.0 上跑通：9 道闸门、评测工具自测、站点冒烟测试、`lint.mjs`、`capture.mjs`、`evals/render.mjs`、`shoot-catalog.mjs`（单条）。

## [0.8.4] - 2026-09-28

只动基础设施。suite 契约和 skill 正文都没变。

### 变更（基础设施）

- `.github/workflows/check.yml`：四个 action 升到最新大版本 v7（`actions/checkout`、`actions/setup-node`、`actions/setup-python`、`actions/upload-artifact`；版本取自各仓库 2026-09-28 的 releases）。原来的 v4/v5 基于 Node 20，GitHub 每次运行都在强制改用 Node 24 并给出弃用提醒。跨大版本的破坏性变更（运行时换成 Node 24、模块改为 ESM、`setup-node` 的自动缓存、`setup-python` 移除 `pip-install`）都不涉及这个工作流用到的参数。

### 修复（基础设施）

- `scripts/smoke-site.mjs`：对本地静态服务器的请求改用 `node:http`，并且每次都读完响应。原来用全局 `fetch` 时有几处没读响应体（就绪探测、链接状态检查）；Python 的 `http.server` 每次响应后关闭连接，Node 内置 HTTP 客户端（undici）的解析器随之触发内部断言，异常从 socket 事件里抛出，`try/catch` 接不住，整个脚本崩溃。偶发：同一个提交在分支上通过，合并到 `main` 后失败。
- `skills/design-studio/SKILL.md` 0.8.3 → **0.8.4**（版本号随仓库走，正文未改）。

## [0.8.3] - 2026-09-28

合并到 `main` 后第一次在 CI 上跑冒烟测试，Linux 机器上抓到本机一直没暴露的横向溢出。suite 契约不变。

### 修复（站点）

- **lab 的 11 个风格在 390 宽度下会随字体横向溢出**（色卡、宋版、蓝图、卡片柜、展签、控制台、贴纸、素页、后台、字样、线路图）。原因：搜索框是弹性行里的 `<input>`，它的固有宽度等于 20 个“平均字宽”，包着它的弹性子项不能缩到这个宽度以下；回退字体更宽时就把页面撑开。本机系统字体窄，所以一直是绿的。修法：`docs/lab/base.css` 让文本输入框可以收缩，7 个风格里包着输入框的弹性或网格子项加 `min-width: 0`。
- **贴纸风格在字体 CDN 不可达时页面宽 15 px**：副标题的入场动画有一瞬间放大超过 1，手机按那一刻的内容宽度定了布局视口，之后不再缩回。给动画元素的容器加 `overflow-x: clip`。
- 新站的首页、资源目录、套件页不受影响。

### 变更（闸门）

- `scripts/smoke-site.mjs` 新增一道闸门：屏蔽字体 CDN、把输入框固有宽度放大，逐页检查 390 宽度下不横向溢出（新站 3 页加 lab 的 16 个风格）。在旧样式上它报出全部 11 个风格，修复后通过。检查不再取决于跑测试那台机器装了什么字体。

### 变更（skill）

- `skills/design-studio/SKILL.md` 0.8.2 → **0.8.3**（版本号随仓库走，正文未改）。
- `skills/design-studio/references/casebook.md`：记入三条案例——弹性行里的输入框随字体撑宽窄屏、入场动画的瞬时放大撑宽手机布局视口、本机通过而 CI 失败说明检查依赖了机器字体。按案例簿的规矩，单次事故只进案例簿，不升为规则。

## [0.8.2] - 2026-09-28

第二轮盲评的结果，加上这一轮查出的评测工具缺陷。suite 契约不变；skill 只加了一条已有两次证据的规则。

### 新增（评测）

- **第二轮（`evals/runs/2026-09-27-r2/`）**：0.8.1 对不装 skill，一格三个样本，36 份产物分成 18 组盲评。0.8.1 赢了全部 6 份 brief、17 组、49 张评审票（共 54 张），平均总分 4.11 对 3.83（+0.28）。按事先登记的规则（赢至少 5 份**且**均分高至少 0.5），分差不到门槛，结论仍是“没有明确差别”；规则不事后改。花费是不装 skill 的 2.0 倍。唯一输掉的一组（审批流第二个样本）把“整批通过”做成了主按钮，也是唯一没派出评审子代理的一次运行。
- `evals/tools/aggregate.py`：汇总脚本。报告里的每个数字都由它从评审的原始回复算出，不再手算；支持一格多个样本。
- `evals/tools/run_judges.sh`：每位评审一个独立的无头会话，只能读自己的评审包。
- `evals/tools/selftest.mjs` 与 `evals/tools/fixtures/`：测量工具的自测，CI 里运行。
- `evals/results.schema.json`：对照组不再写死为第一轮的三个，一轮可以有两到三个臂。

### 修复（评测）

- `evals/tools/facts.mjs`：文字取样点落在一帧最后一行像素时（y = 899.55，视口高 900），浏览器的命中测试返回空，工具就把文字叠到默认的白底上，把深底浅字报成 1.12:1。现在取样点上移一行；命中测试没碰到文字时记为“未测”，不再猜。用修好的工具重测了两轮全部 54 份产物，只有一条事实有变（第二轮 02 s3，记在套件样本头上的假失败）。受影响的那一组按“流程出错则整组重评”的规则用正确的事实重评：由 2:1 变为 3:0，两次都是套件胜；旧评审存档在 `02-devtool-landing-en/judging/s3/superseded-facts-bug/`，不计入。第一轮结果不受影响。
- `evals/tools/run_round.sh`：运行期间阻止电脑休眠（第二轮有三次运行因休眠断网而重跑）。
- `evals/render.mjs`、`evals/tools/facts.mjs`：没有系统 Chrome 时退回 Playwright 自带的 Chromium。

### 变更（skill）

- `skills/design-studio/SKILL.md` 0.8.1 → **0.8.2**（版本号随仓库走，正文未改）。
- `skills/design-studio/references/disciplines/data-dense-ui.md`：网格或日历的单元格，文字之外最多带两种编码，第三种就去掉一种或给单元格更多空间，文字不为装饰让位；服务单一任务的面板按任务步骤排控件，用户所在的那一步是唯一主操作。证据：第二轮 06 的两个样本（单元格拥挤、面板先收款后签到）。

### 变更（站点）

- 套件页的评测记分板加入第二轮；首页“校样”栏加一条。

### 登记为提案，未成规则

- 标出风险时把安全选项做成主操作（只出现一次）；交付前的说法复核做成脚本（自相矛盾的说法 10 对 5）；第三轮加一个“去掉评审子代理”的对照臂；第三轮开始前重新标定评分量表并重新登记门槛。见 `feedback/proposals.md`。

## [0.8.1] - 2026-09-27

第一轮盲评（`evals/runs/2026-09-27/report.md`）之后的第一次修正。那一轮没有任何结论过了预先登记的门槛：0.8.0 对不装 skill 赢 5 份输 1 份，但平均只高 0.17；落地页 0:3 输给不装 skill，工艺均分 3.7 在三组里最低，每份花费是不装 skill 的 2.2 倍。按套件自己的可证伪条件，要改的是套件。改动都是通用规则，不针对六份 brief。suite 契约不变。

### 变更（skill）

- `skills/design-studio/scripts/lint.mjs`：底线新增四类可机械发现的缺陷——`clipped-text`（被截断或省略号截断的文字）、`label-wrap`（按钮、标签、时间戳意外折行）、`--above-fold "<选择器>"`（首屏必须出现的元素，按视口测量，不在首屏即不通过）、`--platform ios|android|harmonyos|miniprogram` / `--touch`（触控目标低于平台下限即不通过：iOS 与小程序 44，Android 48，HarmonyOS 40（建议 48），数字归 `layout-and-spacing.md` 所有）；另加 `safe-area`（底部栏压在 Home 指示条区域）与 `straight-quotes`（展示文字里的直引号）两个提示。`templates/options-board.html` 的直引号一并改掉。
- `skills/design-studio/SKILL.md` 0.8.0 → **0.8.1**：按实测的阅读成本改写开工阅读清单——`quick` 只读本文件；`standard` 读本文件、一份学科文件和非 Web 目标的平台文件，其余按条件加载，评审细则交给评审子代理；不再列目录或一次 `cat` 多个参考文件。拔高并入唯一一轮修复批次（标准档不再画两个变体，只在深度档保留）；修复批次约八次工具调用、不重读参考；交付前复核笔记里每一条位置、尺寸、颜色说法。实测依据：0.8.0 的额外开销 31% 在开工阅读，59% 在评审之后无上限的修复循环；六次运行里拔高一次都没发生。
- `references/disciplines/marketing-sites.md`：首屏是测出来的，不是说出来的；契约列出每个视口必须在首屏的元素并用 `--above-fold` 检查；移动端保留每个功能项和常驻主操作。`templates/surface-contract.md` 的"首屏"加一行选择器清单。
- `references/process/redesign.md`：因用户已习惯而保留的颜色，必须在屏幕上配文字代码、标签或图例；"状态不只靠颜色"同样适用于类别。
- `references/disciplines/ai-experience.md`：运行在等用户决定时，决定区（做什么、多少、风险、批准/拒绝）是屏幕上的第一样东西，计划上下文放在它下面。
- `references/platforms/{ios,android,mini-programs,harmonyos}.md`：触控下限和底部安全区写成要运行的检查（`lint.mjs --platform <x>`）。
- `references/process/render-and-look.md` §9 与 `process/handoff.md`：交付前把笔记、理由、决策里的每条位置/尺寸/颜色说法对照最终渲染复核，被推翻的旧说法删除，不与更正并列。
- `skills/critique-design` 0.2.0 → **0.2.1**：`references/heuristics.md` 工艺节加排版引号与行内代码两条；`references/rubric.md` 底线 F4 写明触控平台上低于下限即不通过。

### 新增（评测）

- `evals/tools/run_round.sh`：输出评测的无头运行器（每次运行一个独立的 `claude -p --safe-mode` 进程，臂名可带样本后缀 `-s1…`），此前只存在于临时目录。

## [0.8.0] - 2026-09-27

架构反转：14 个 skill 收成 3 个，外加一个只在本仓库里用的维护 skill；整个仓库按"事实来源 → 生成物 → 机械闸门"重建。起因是 2026-09-27 对 0.7.0 做的一次全面审计，结论是"内容好，结构不对"：

- **路由会出错。** 子 skill 的描述互相重叠。implement-design 的描述里写着 UI polish，所以一句"整体 UI 优化"可能落到实现者那条不做重设计的路径上；handoff-design 和 implement-design 都认领"切图、标注"。
- **流程会被跳过。** 核心流程只写在入口 skill 里，子 skill 被直接触发时整段跳过。同一条规则在 3 到 13 个文件里重复。`full` 模式开工前至少要读五层文件。
- **闸门接受平庸。** 质量门槛是评分 ≥2，而 2 分的定义就是"能用但平庸"；流程里没有拔高这一步；找参考会退化成读 HTML 文字。
- **目录的数据结构到顶了。** 中文说明不在事实来源里；S 档占 21.8%，其中 13 条 agent 读不到；约 12 组同一产品被拆成多行。539 张缩略图里约 92 张（17%）是反爬页、空白页、半加载页或被弹窗盖住，另有 62 条没有缩略图。
- **证据层是一天的快照。** 停在 2026-09-21，带着已知错误；平台规范除微信外没有一手摘要。
- **套件从没被评测过**，仓库也没有 CI。

**契约变更**：模式名全部保留；新增产出 `.design/PRODUCT.md`、`.design/surfaces/<surface>.md`、`.design/critique/<date>-<target>/`（评审报告与精选证据截图，入库）；reference 路径全部改变；critique-design 的 `qa` 模式改名为 `acceptance`。迁移见文末"弃用与迁移"。

### 变更（skill）

- `skills/design-studio/SKILL.md` 0.7.0 → **0.8.0**：改写成 200 行以内的运行契约。
  - 模式不变：`full` `piece` `options` `inspire` `critique` `redesign` `handoff` `implement`。
  - 新增投入档位 `quick` / `standard` / `deep`，按范围选，并在设计判读里说明选了哪一档。
  - deep 走 12 步循环：看宿主 → 真相文件 → 采集参考与联系表 → 发散（找出品类的惯性 → 参照 → 带种子的随机抽取 → 每个方向一个隔离的子 agent → 方案板）→ 收敛 → 系统 → 按界面契约画 → 渲染与底线检查 → 在新上下文里独立评审 → 拔高（作为第二轮评审）→ 交付 → 复盘。
  - 验证有上限：一轮批量截图、一批修复、至多一轮确认；评审至多两轮，剩下的如实交代。
  - 迭代用语：`bolder` `quieter` `distill` `harden` `clarify` `typeset` `recompose` `colorize` `delight`。
  - 开工前只读本文件和所选模式的起始文件；学科与平台文件在第 2 步读，其余到用到的那一步再读。
- references 按四类重排。每份都带 `evidence` / `sources` / `reviewed` / `review_by` frontmatter，来源指向 `research/sources/`：
  - `process/`：真相文件、参考研究、方向、重设计（功能地图、结构轴、变更成本反向规则、平等性审计）、系统、token 格式（DTCG 2025.10，含 Resolver）、渲染与查看、交接、生图通道；
  - `disciplines/`：产品界面、数据密集界面（数据可视化只在这一处）、AI 体验、营销站点（按内容形态选页面原型，不再套固定的 SaaS 骨架）、动效与动效 token、图标与应用图标、品牌、平面；
  - `platforms/`：姿态表与跨平台清单，iOS / iPadOS / macOS 26–27（Liquid Glass）、Android 16 / Material 3 Expressive、HarmonyOS 5/6、小程序、桌面（Fluent 2、macOS）、Web（Baseline 能力表）、嵌入宿主（Office/WPS 加载项、浏览器扩展、IDE 面板、MCP Apps / Apps SDK 组件）；
  - `fundamentals/`：排版、中文排版（含 CJK 字体授权矩阵）、色彩、布局与间距、材质、现代 CSS、无障碍（WCAG 2.2 + 欧盟 / 美国 / 中国法规）、反"生成感"、授权、可移植样机；
  - `casebook.md`：单次事故的经验（症状 → 原因 → 检查），不再散落在规则里。
- `templates/` 新增：PRODUCT.md、brief、功能地图、decisions、界面契约、可用的方案板 `options-board.html`、方向卡、DESIGN.md、`tokens.css`、`tokens.resolver.json`、交接规格与 `handoff.json`、验收报告，以及画板、演示文稿、动效演示、图标表、品牌规范与品牌测试表。
- `scripts/`：
  - 新增 `capture.mjs` + `lib/capture-core.mjs`（Playwright；路由表、登录态复用、构建标记、同意弹窗移除；遇到反爬页、空白页、报错页时以非零码退出；出联系表）；
  - 新增 `lint.mjs`（渲染后页面的确定性底线检查）、`seed.py`（发散的种子抽取）、`catalog.py`（资源目录查询）、`text_to_path.py`（字标转路径）；
  - `color_tools.py` 修正并扩展：黄色等高明度种子的色阶、`--dark` 保留种子色、支持颜色名、`cvd` 色觉模拟、`matrix --from tokens.css`；
  - `shot.sh` 修正：`--help`、`--wait` 取值检查、同一页面不同状态的截图不再互相覆盖；拒绝被嵌入的站点在 500 px 以下的尺寸跳过，并以退出码 3 报告，不再静默输出一张"拒绝连接"截图。
- 样机套件 v2（`assets/mockup-kit/`）：当前平台外观，`kit.json` 记录尺寸来源；演示页按目标重新排版，并通过自己的对比度检查。
- `skills/critique-design/SKILL.md` 0.1.6 → **0.2.0**：
  - 两轨评审：先凭新鲜眼光判断，再看机械证据；
  - 严重度 × 证据等级；
  - 评分改为二元底线 + 1–5 天花板，每一级都有锚点；通过门槛为各项 ≥3，适配、层级、辨识度 ≥4；
  - 一份有序启发式清单（`references/heuristics.md`），自检、评审和打分共用；
  - `templates/critic-brief.md` 规定独立评审子 agent 拿到什么：brief、契约、截图清单，不给作者的推理；
  - 模式 `qa` 改名为 `acceptance`，新增 `fresh`（design-studio 第 9 步调用的独立评审）。
- `skills/implement-design/SKILL.md` 0.2.4 → **0.3.0**：触发收窄为"已有设计 / 交接包 / 样稿，要在某个技术栈里实现"，"UI 优化"、切图标注不再触发它；`references/stacks.md` 更新（Web Baseline 原语，Flutter / SwiftUI / Compose / ArkUI / 小程序映射）。
- `iterate-design-lab` 0.2.1 → **0.3.0**：移到 `.claude/skills/iterate-design-lab/`，只在本仓库里可用，`disable-model-invocation: true`，不随插件安装；按新的目录、证据层、评测和闸门重写各模式。
- 反馈：`references/feedback.md` 保留捕获与收尾复盘，改为静默、不阻塞，只在解析得到本仓库 inbox 时才写；13 份复制的 `## Feedback` 段删掉，三个 SKILL.md 各留两行指针。

### 变更（资源目录）

- `catalog/resources.jsonl` 改为 schema v2：
  - 中文说明 `zh` 迁进事实来源，每条必填；
  - `updated` 改为 `status`，新增 `sunset`（已停运但保留为历史）；
  - 新增 `region`、`also`（第二归属）、`entry_points`、`api`、`caveats`、`name_zh`、`zh_how`；
  - `kind` 换成一套干净的枚举；
  - `agent_access` 移出，改由机器观测提供。
- `catalog/taxonomy.json` 取代 `sections.json`：15 个域、83 个小节（原来 12 个域、71 个小节），新增数据可视化、AI 设计、无障碍三个域，每个域和小节都有中英标题与说明。
- 条目从 601 条到 **812 条**：新增 223 条经过实际访问核验的条目，10 条重复条目并入同一产品的主条目（改为其 `entry_points`），删除 2 条（已停办的 Codrops Collective，停更的 Awesome Design Tools），修订 414 条。S 档从 21.8% 降到 11.3%（92 条），每个域都不超过 15%。
- 机器观测和人工策展分开。`scripts/check-links.py` 只追加 `catalog/observed.jsonl`，不再改写 `resources.jsonl`。它能识别停放域名、软 404 和各家挑战页，不再把 Cloudflare 的被动脚本误判为拦截；请求按主机串行。2026-09-27 全量探测结果：static 628 条、js 121 条、blocked 60 条、unknown 3 条。
- `scripts/build-catalog.py` 把资源、分类、观测和缩略图清单合在一起，生成 `skills/design-studio/references/catalog/`（`catalog.jsonl` 投影 + 各域视图）、`docs/data/`（`catalog.json`、`catalog.js`、`thumbs.js`、`lab-catalog.js`、`llms.txt`）和首页、目录页的静态区块。它校验 S 档配额和 S 档的 agent 可达性。
- 缩略图 v2：
  - `scripts/shoot-catalog.mjs` 与 skill 的 `capture.mjs` 共用 `lib/capture-core.mjs`：就绪等待、同意弹窗移除、多信号反爬检测、浏览器内像素质检（灰度标准差、边缘密度、主色占比）、800×500 WebP 编码；
  - GitHub 仓库用社交卡；截图失败或质检不过时退到 og:image，再退到排字卡；逐条修正写在 `catalog/shot-overrides.json`；每次运行都复检已有文件；
  - 结果记在 `docs/assets/thumbs/manifest.json`：812 条全覆盖，807 张通过质检（756 张截图、38 张 GitHub 社交卡、13 张 og:image），5 条用排字卡；共 20.6 MB，平均每张约 25 KB；
  - 旧的 `docs/assets/shots/*.jpg`（539 张，27.7 MB）全部删除。

### 变更（研究）

- `research/` 取代 `analysis/`、`raw/docs/`、`raw/research/`、`.planning/` 和 design-studio 的 `source-map.md`：
  - `sources/`：40 份一手来源摘要，全部在 2026-09-27 读取。16 份按原 slug 迁入并重读，24 份新增（Apple Liquid Glass 的材质、栏与图标，Material 3 Expressive，HarmonyOS，Fluent 2，WCAG 2.2 与各地无障碍法规，Web Baseline 2026，DTCG 2025.10，DESIGN.md 0.4，Apps SDK，MCP Apps，A2UI，AI 标识法规，同类 skill，OOUX，变更厌恶，jlreq，CJK 字体授权）。新增的每份都由独立 agent 对照原文核对过，更正记在各文件里；
  - `topics/`：9 篇中文主题综合；
  - `field/`：本站自用记录（含审计更正）和匿名化的宿主复盘；
  - 另有 `log.md`、`backlog.md`、`README.md`；`INDEX.md` 由 `scripts/build-research-index.py` 生成。
- 更正旧分析里的已知错误：DTCG Resolver 自 2025-10-28 起是稳定版；APCA 不在 WCAG 3 草案里，WCAG 3 的对比度方法未定；Material 3 的标准方案与 Expressive 是两套弹簧方案。
- 旧文件都在 git 提交 `f5c0421` 里。

### 新增（评测）

- 新增 `evals/`：
  - 6 份固定 brief：中文运维后台、开发者工具落地页、iOS 26 界面、小程序列表、agent 审批流、旧应用重设计；
  - 三组对照：不装 skill、0.7.0、0.8.0；
  - 盲评协议（`judging.md`）、统一渲染（`render.mjs`）与测量工具（`tools/`）、结果格式（`results.schema.json`）；
  - 100 条中英触发测试（`triggers.jsonl`），其中 45 条是近似但不该触发的请求或负例，用代理方法跑（`run_triggers.md`）。
- 首轮输出评测与触发评测（代理）都在 2026-09-27 跑完，结果在 `evals/runs/2026-09-27/`（[报告](evals/runs/2026-09-27/report.md)、`results.json`），汇总在 `research/field/evals-2026-09-27.md`，`/skills/` 页的记分板和首页“校样”栏已更新。
  - **按事先定好的规则，这一轮不能说装了套件就更好。** 0.8.0 对不装 skill 赢 5 份、输 1 份，但平均总分只高 0.17（4.17 对 4.00），不到 0.5 的门槛；输掉的开发者工具落地页是 0:3。0.7.0 对不装 skill 输 4 份（3.94 对 4.00）。0.8.0 对 0.7.0 赢 4 份、输 2 份。
  - 0.8.0 工艺均分 3.7，三组最低；说明与渲染不符的条目最多（7 条）；每份花费约为不装 skill 的 2.2 倍。按套件自己的可证伪条件，要改的是套件，不是评测，改动清单见报告第 8 节。
  - 一格一个样本，评审与设计同为 claude-opus-5-5，评分只用了 3–5 分；这些都让结论偏弱。
  - 触发评测（代理）角色视图准确率 0.8.0 为 100%，0.7.0 为 99%（t041、t042 两条 UI 打磨冲突行被判给实现者）。0.8.0 的描述写在题目之后，只能当上限看。
  - `docs/assets/showcase/showcase.json` 新增可选字段 `triggers`，套件页在记分板下列出触发评测（代理）的结果；格式写在同目录 README。

### 变更（站点）

- `docs/` 重做：
  - 首页：一句话说清是什么、真实产物、插件安装命令、按域排的资源字架；
  - 资源目录工作台：加权搜索（含中文二元组）、分面计数、详情抽屉、键盘操作、URL 状态、无 JS 时的静态列表；
  - 套件页：路线图、三个 skill、产出目录、评测记分板、真实产物、安装与升级。
  - 站点的视觉方向按套件自己的流程选定：方向板 → 盲评 → 独立评审，产物在 `docs/assets/showcase/2026-09-27-site/`。
- 原来的十六种方向页整体移到 `docs/lab/`，数据改由构建生成，缩略图换成新图。旧链接继续可用：`/?style=<id>` 跳到 `/lab/?style=<id>`，`/?q=` 等旧目录链接跳到 `/catalog/`。
- 页面上的目录数字全部由构建写入，不再手写。
- README 头图 `docs/assets/styles.jpg` 换成新站点的截图。

### 变更（基础设施）

- `scripts/check-lab-invariants.sh` 改为 `scripts/gates.py` 的薄入口。只用标准库，不联网，几秒跑完。九道闸门：
  - G1 资源目录与生成物
  - G2 缩略图清单覆盖全部条目
  - G3 来源头部与 INDEX
  - G4 skill frontmatter、行数预算、reference frontmatter、链接与路径；发布的 skill 里不得再出现已删除的 skill 名
  - G5 反馈条目
  - G6 触发测试集
  - G7 版本一致（SKILL.md、README、CHANGELOG、插件清单）
  - G8 `docs/` 不手写目录数字、链接可达
  - G9 不跟踪杂散文件
- `scripts/smoke-site.mjs`（`npm run smoke`）检查：
  - 控制台无报错，axe 无严重问题；
  - 390 宽和 320 宽都没有横向溢出；
  - 图片和链接都可达；
  - 搜索黄金用例、首页体积预算（图片之外 ≤150 KB）；
  - 旧链接跳转，生成区块与数据一致。
- `.github/workflows/check.yml`：每次 push 和 PR 先跑闸门，再用 Playwright 自带的 Chromium 跑站点冒烟测试。
- `package.json` 固定 Playwright 与 axe-core 的版本，只给本仓库的截图和冒烟测试用，skill 脚本不需要它。`node_modules/` 不入库。
- 插件安装：新增 `.claude-plugin/plugin.json` 与 `marketplace.json`，仓库根即插件根，`skills/` 自动发现：

  ```text
  /plugin marketplace add caocong1/design-skill-lab
  /plugin install design-skill-lab@design-skill-lab
  ```

- `scripts/evolve.sh` 修复：按绝对路径找 agent；工作区不干净就拒绝运行；自己建 `evolve/<日期>` 分支并提交；无人值守时只写提案和 Tier A 修正；加了工具白名单和超时；日志只写一处；支持 `--dry-run`。
- `scripts/collect-feedback.py` 校验 `project` 是描述宿主形态的通用标签；报告内容没变时不重写。反馈档案里的宿主项目名已匿名化。

### 弃用与迁移

以下 skill 已删除，内容并入 design-studio。路径相对 `skills/design-studio/`：

| 旧 skill | 现在在哪 |
| --- | --- |
| `explore-design-directions` | `references/process/directions.md`、`templates/options-board.html`、`templates/direction-card.md`；brief 部分在 `references/process/truth-files.md` |
| `find-design-inspiration` | `references/process/research.md`、`scripts/capture.mjs`、`scripts/catalog.py` |
| `design-product-ui` | `references/disciplines/product-ui.md`、`references/disciplines/data-dense-ui.md`、`references/disciplines/ai-experience.md`；`references/platforms/*`；`references/fundamentals/portable-mockups.md`；`assets/mockup-kit/` |
| `design-marketing-sites` | `references/disciplines/marketing-sites.md` |
| `build-design-system` | `references/process/system.md`、`references/process/token-formats.md`、`templates/DESIGN.md`、`templates/tokens.css`、`templates/tokens.resolver.json` |
| `design-motion` | `references/disciplines/motion.md`、`references/disciplines/motion-tokens.md`、`templates/motion-demo.html` |
| `design-icons` | `references/disciplines/icons.md`、`references/disciplines/app-icons.md`、`templates/icon-sheet.html` |
| `design-brand-identity` | `references/disciplines/brand.md`、`templates/brand-guidelines.md`、`templates/brand-test-sheet.html` |
| `design-graphics` | `references/disciplines/graphics.md`、`templates/artboard.html`、`templates/deck.html` |
| `handoff-design` | `references/process/handoff.md`、`templates/handoff-spec.md`、`templates/handoff.json`、`templates/acceptance-report.md` |
| `iterate-design-lab` | 移到仓库内的 `.claude/skills/iterate-design-lab/`，不随插件安装 |

其他改名：

| 旧 | 新 |
| --- | --- |
| critique-design 模式 `qa` | `acceptance` |
| `design-studio/references/typography.md`、`color.md`、`layout-and-spacing.md`、`anti-slop.md`、`licensing.md`、`portable-mockups.md` | `references/fundamentals/` 下同名文件 |
| `design-studio/references/render-and-look.md` | `references/process/render-and-look.md` |
| `design-studio/references/quality-rubric.md` | `skills/critique-design/references/rubric.md` |
| `design-studio/references/resource-map.md`、`resources/<domain>.md` | `references/catalog/`（生成物）+ `scripts/catalog.py` |
| `design-studio/references/source-map.md` | 各 reference 的 frontmatter + `research/INDEX.md` |
| `catalog/sections.json` | `catalog/taxonomy.json` |
| `docs/catalog-zh.js` | `catalog/resources.jsonl` 的 `zh` 字段 |

按符号链接安装过的：design-studio、critique-design、implement-design 的链接 `git pull` 后仍然有效，不用重链。被删掉的 10 个 skill 和移走的 `iterate-design-lab` 会留下失效链接，用下面的命令清掉。它只删这两个目录里指向不存在目标的符号链接，不碰有效链接和真实目录；其中一个目录不存在时 `find` 会报一行错，可以忽略。想先看清单，去掉 `-delete` 运行一次。

```bash
find ~/.claude/skills ~/.codex/skills -maxdepth 1 -type l ! -exec test -e {} \; -print -delete
```

插件安装的用户不受影响，装上的就是三个新 skill。

旧的站点链接仍然有效：`https://caocong1.github.io/design-skill-lab/?style=<id>` 会跳到实验页 `/lab/?style=<id>`，带 `q`、`domain`、`section`、`tier`、`id` 参数的旧目录链接跳到 `/catalog/`（参数原样保留）。

## [0.7.0] - 2026-09-24

主人纠正：两个宿主项目的整体 UI 优化都只打磨细节、结构不动，多主题只换配色。根因在 skill：方向的差异轴全是视觉轴；redesign 先看旧界面再出方向；"保留有效部分""现有系统是约束"等措辞把 agent 推向保守。本版把 redesign 改为从功能出发重新设计。**契约变更**：redesign 模式的流水线与交付物调整，新增产出 `.design/function-map.md`。

### 变更（skill）

- `skills/design-studio/SKILL.md` 0.6.1 → **0.7.0**：redesign = 功能拆解 -> 脱离旧界面出方向 -> 评审与资产盘点 -> 收敛 -> 系统 -> 迁移；"整体 UI 优化 / 全站优化 / 重新设计"默认按 redesign，细节修复是所有方向的共享基线；基线第一步写明 redesign 质疑页面结构、导航、容器和数据呈现；删去 0.6.0 的"保守重设计可省灵感步骤"；产出目录加 `function-map.md`。
- `skills/explore-design-directions/SKILL.md` 0.2.4 → **0.3.0**：新增 1b 功能拆解；四条结构轴（导航模式、任务容器、数据呈现、流程形态），产品界面至少选两条；redesign 至少两个重构方向，可以是完全不同的页面组织，精修最多一个；对比表首行改为"主要任务的操作成本"；多主题可结构化，但只在声明的变体点上切换，共用一套数据与状态层。
- `skills/build-design-system/SKILL.md` 0.1.4 → **0.2.0**：新增 Theme Families——主题是个性不是色相；全局 -> 族结构 -> 族 x 明暗颜色三层 token，按属性限定作用域；`:root` 上 `var()` 派生的 token 不随嵌套作用域变化。
- `skills/critique-design/SKILL.md` 0.1.5 → **0.1.6**：redesign-brief 也评结构；资产指用户依赖的东西，不是当前布局。
- `skills/design-product-ui/SKILL.md` 0.3.0 → **0.3.1**：redesign 时"先建模"就是功能拆解，且先于研究旧界面。
- `skills/design-studio/references/render-and-look.md`：工具梯级加"登录应用"截图做法（保存登录态，线上后端 + 本地前端）；截图陷阱加"每张截图带构建标记"。

## [0.6.1] - 2026-09-24

修反馈写入路径。suite 契约不变。

### 修复（skill）

- `skills/design-studio/references/feedback.md`：定位本仓库根目录的命令少上跳一级（`SKILL.md` 在根目录下两层），解析到的是 `skills/` 而不是仓库根，写入 `feedback/inbox/` 会失败。改为 `../..`，并加一行 `test -d` 确认 inbox 存在。本地路径使用与符号链接安装两种方式已实测。0.5.0 起就存在；首个宿主项目的 agent 没走到写入这一步，所以当时没暴露。
- `skills/design-studio/SKILL.md` 0.6.0 → **0.6.1**。

## [0.6.0] - 2026-09-24

第一次 evolve：从第一个宿主项目（一个带 Office/WPS 加载项的 Web 业务系统，完整 UI 优化一轮）补录 11 条反馈，应用 8 条，2 条进提案，1 条已在 0.5.1 修复。处置明细见 `feedback/log.md`。suite 契约新增一条澄清：宿主已有设计系统时以它为准。

### 变更（skill）

- `skills/design-studio/SKILL.md` 0.5.1 → **0.6.0**：Output Location 写明宿主已有 `DESIGN.md` / token 文件时原地更新、不另建 `.design/system/`；同一 agent 实现时 handoff 缩减为验收截图清单；保守的重设计可省灵感步骤。
- `skills/design-studio/references/render-and-look.md`：扫运行中应用时的截图陷阱——断言落地 URL 或就绪元素、前后同一环境、记录视口与倍率、尺寸取自 brief。
- `skills/design-product-ui/SKILL.md` 0.2.2 → **0.3.0**：`references/platforms.md` 新增"嵌入宿主的窗格"（Office/WPS 加载项、扩展侧栏、IDE 面板）；`references/data-dense-ui.md` 写明高密度界面字号下限；路由与描述同步。
- `skills/implement-design/SKILL.md` 0.2.3 → **0.2.4**：P0/P1 问题必须重拍证据截图后才算修复；全局控件样式被局部简写属性冲掉的反模式。
- `skills/critique-design/SKILL.md` 0.1.4 → **0.1.5**：独立评审要给截图清单而不是目录通配；已发出的建议不事后改写。
- `skills/build-design-system/SKILL.md` 0.1.3 → **0.1.4**：大量写死颜色时认可两阶段迁移（先机械迁到色阶类，再逐区换语义名），写明色阶重映射主题的局限。
- `skills/explore-design-directions/SKILL.md` 0.2.3 → **0.2.4**：落选方向做成可切换主题时，说明主题保留了什么，否则标为配色变体。

## [0.5.1] - 2026-09-24

修反馈捕获。0.5.0 上线后第一个宿主项目完整跑了一轮 UI 优化，agent 多次读到各 skill 末尾的 `## Feedback` 段，却一条都没记。原因有三：规则只说"遇到就记"，靠 agent 在任务中途自觉；有意偏离指引（并已写进宿主 `decisions.md`）不在触发条件里；完成定义里没有这一项。suite 契约不变。

### 变更（skill）

- `skills/design-studio/references/feedback.md`：新增**收尾复盘**（必做）——三问：被纠正 / 偏离或绕开了指引 / skill 缺失或出错，每个"是"记一条；最终回复以 `Skill feedback: N entries` 或 `none` 结尾。有意偏离按 `missing` / `friction` 记。明确按本地路径使用时同样写回本仓库，且写入本仓库 inbox 是预期行为。
- `skills/design-studio/SKILL.md` 0.5.0 → **0.5.1**：基线流程加第 10 步"复盘再收尾"，Definition of Done 加一条。
- 其余 12 个设计 skill 的 `## Feedback` 段改为"收尾复盘是完成的一部分"，各 PATCH 升一位。
- `skills/iterate-design-lab/SKILL.md` 0.2.0 → **0.2.1**：evolve 模式加第 0 步"补录"——主人指定宿主项目时，从其 `decisions.md`、评审、本轮提交和会话记录提炼条目，先给主人过目。

### 修复（文档）

- `feedback/README.md`：propose-only 开关的名字写错（应为 `PROPOSE_ONLY=1`）；补"补录"用法与收尾复盘说明。

## [0.5.0] - 2026-09-23

新增**使用反馈与自我迭代闭环**：套件在各个项目里被使用时，agent 把遇到的纠正、缺陷、别扭、能力缺口和偏好按统一格式写回本仓库 `feedback/inbox/`；`scripts/collect-feedback.py` 聚合成 `feedback/report.md`；`iterate-design-lab` 新增 `evolve` 模式按 Tier A/B/C 分流消化——措辞与事实修正直接应用，结构性改动进入 `feedback/proposals.md` 等主人确认。`scripts/evolve.sh` 可挂 launchd 每周自动跑一轮。闭环说明见 `feedback/README.md`。

### 新增

- `skills/design-studio/references/feedback.md`：反馈捕获协议（何时记、写到哪、条目格式），全部设计 skill 共享。
- `feedback/`：`README.md`（闭环说明）、`TEMPLATE.md`（条目模板）、`inbox/`、`archive/`、`proposals.md`（待确认提案）、`log.md`（处置日志，只追加）。
- `scripts/collect-feedback.py`：校验、聚合、加权排序、生成报告；支持 `--check` / `--archive` / `--import`（从宿主项目收回 `.design/skill-feedback/`）。
- `scripts/evolve.sh` + `scripts/com.design-skill-lab.evolve.plist`：无头自动迭代入口与 launchd 周任务示例。

### 变更（skill）

- 全部 12 个设计 skill 末尾新增 `## Feedback` 段，指向捕获协议；各 PATCH 升一位。
- `skills/iterate-design-lab/SKILL.md` 0.1.2 → **0.2.0**：新增 `evolve` 模式与分级自动应用策略（Tier A 直接改、Tier B 改完标记、Tier C 仅提案）。
- `skills/design-studio/SKILL.md` 0.4.4 → **0.5.0**（suite 版本）。

## [0.4.4] - 2026-09-23

把实验室页面从创建到三轮修改的过程收成 skill 里的规则。过程记在 `analysis/12-dogfooding-the-lab-page.md`（1.2）。suite 契约不变。0.4.3 只修了页面、没有改 suite 版本，所以这一条从 0.4.2 计到 0.4.4。

### 变更（skill）

- `skills/design-studio/references/render-and-look.md`：看图时要核对末行是否被滚动条切掉、切换变体后是否在页顶、画布截图是否其实是空白；截图的文字转述不能代替测量。
- `skills/design-studio/references/typography.md`：托管字体放在系统栈之前，CDN 失败时回到上一版渲染；CJK 只下用到的区段；单字重面关闭 `font-synthesis-weight`。
- `skills/explore-design-directions/SKILL.md` 0.2.0 → **0.2.1**：同一份内容可以换成另一种器具单独挂载；切换方向回到页顶；不要把方向数量写死成十。
- `skills/design-motion/SKILL.md` 0.1.1 → **0.1.2**：沿路径运动用 `offset-path`，第一帧就在线上；换整页视图时重置滚动，并在 View Transitions 的 `finished` 里再钉一次。
- `skills/design-graphics/SKILL.md` 0.1.0 → **0.1.1**：线上的标记对齐名称、线路盖住标记全身、标记画在笔画之上，横向滚动条不切最后一行。
- `skills/implement-design/SKILL.md` 0.2.0 → **0.2.1**：四条稿面正确时仍然会发生的布局陷阱（溢出轴联动、粘性表头的包含块、行透明度淡掉线路、换视图不重置滚动）。
- `skills/critique-design/SKILL.md` 0.1.1 → **0.1.2**：先滚到中段再切换，确认新视图从顶开始；图上的点要和笔画、和标签第一行比较。
- `skills/iterate-design-lab/SKILL.md` 0.1.1 → **0.1.2**：页面修复要等 `main` 的 `/docs` 对应的 Pages 构建变成 `built` 才算完成。

## [0.4.3] - 2026-09-23

页面修复。suite 契约没有变。

### 修复（页面）

- **线路图的车站被线路挡住**：总览里车站改画在全部线路之上，图下方留出横向滚动条的高度，最底下一行不再被滚动条切掉。竖向路线的站标改对齐站名（原先取整行中点，点掉在说明文字中间，看起来在线下面），线路盖住首尾站标的全身。列车改走 CSS `offset-path`，不再在动画开始前堆在图的原点。
- **切换风格时滚动条停在中段**：换方向现在回到页顶。终端、小岛这类锁住页面滚动的方向不会把上一个方向的滚动位置带出来。

## [0.4.2] - 2026-09-22

由线上页面的两个 bug 报告触发，顺带把页面从十个方向扩到十六个，并改用公用在线字体。过程与教训补记在 `analysis/12-dogfooding-the-lab-page.md`（1.1）。

### 修复（页面）

- **贴纸风格的砸入动画"播两遍"**：`st-slam` 关键帧的 100% 一帧没写 `opacity`，浏览器把它插值回等待态 `.st-await` 的 `opacity: 0`——贴纸落地、消失、再被脚本摘掉类名后重新出现，看起来就是重复播放。每一帧现在都写全属性，`animation-fill-mode: both`。同时修掉两处同源的小毛病：关键帧在 `transform` 里旋转、元素又设了 `rotate` 属性，落地角度是两倍再猛地弹回；hover 抖动会顶掉正在进行的砸入并让它从头重播。用 rAF 逐帧记录不透明度定位到根因（先前只数 `animationstart` 次数看不出来：动画确实只播了一次）。
- **贴纸风格的中文字形、粗细、基线不一致**——不是刻意效果。圆体字体栈把日文圆体 `Hiragino Maru Gothic ProN` 放在所有中文字体前面：它接管了大部分汉字（日文字形、单一字重被合成加粗），只把它没有的简体字（设、认、这……）漏给下一款字体。中文圆体（`Yuanti SC` / `YouYuan`）现在紧跟拉丁圆体之后，日文字体移出栈。

### 新增（页面）

- **五个新方向**（`docs/styles/` 下各一对 `.css` + `.js`）：`11 后台 Admin Panel`（导航树、面包屑、KPI、筛选表单、可排序可翻页的数据表、状态标签——按 brief 要求做"熟悉的东西"，并把它做好）；`12 画板 Design Canvas`（深色工具栏、图层面板、点阵画布与标尺、画框标签、选框把手与尺寸标注、属性检查器、CSS `zoom` 缩放）；`13 对话 Agent Chat`（会话列表即风格入口，资源成为回答里的引注 [n]，底部输入框即搜索，首条问候流式打字）；`14 字样 Type Specimen`（十二个域各用一种系统字体气质，`typography.md` 那张"按气质选字体栈"的表变成页面；样字带度量线并轮换字体）；`15 线路图 Metro Map`（SVG 线路图从"目录"枢纽扇出，小节是车站，S 首选是换乘站，SMIL 列车沿线行驶）。
- 外壳支持十个以上方向：数字键仍只绑前十个，`[` `]` 前后切换；此前打印 `num % 10` 的入口（色卡、贴纸、终端）改为超过十时打印完整编号。
- 五个新方向全部经渲染查看（1280 与 390 宽，域视图与搜索态），所有文字/背景对经 `color_tools.py` 计算 ≥ 4.5:1（初稿有五对不达标，已改色）。全部方向（最终十六个）在同一脚本下逐个挂载、进域、搜索、按 `]` 轮换，无脚本错误。
- **公用在线字体**（用户要求以在线字体替代系统字体）：`content.js` 声明字体包，外壳挂载前注入 `<link>`。全部走 jsDelivr 上的 npm 包——中文用中文网字计划的分包字体（猫啃珠圆体、猫啃糖圆体、思源宋体可变、霞鹜文楷、得意黑，只下载页面用到的 unicode 区段），拉丁用 fontsource（Inter、Archivo、Source Sans 3、Roboto Condensed、Barlow Condensed、Nunito、Playfair Display、EB Garamond、Libre Baskerville、Courier Prime、JetBrains Mono、Jost），全部 OFL。字体栈把 CDN 字体放在最前、系统栈留在后面：CDN 不可达时落回此前的渲染，页面不会因此不可用。后台、画板、对话、素页保持原生系统字体（那是它们的观点）。贴纸配 `font-synthesis-weight: none`，单字重的中文圆体不再被合成加粗。
- **第十六个方向：小岛 Cute Island**——WebGPU 从零写的可爱低多边形 3D 小游戏（WGSL、实例化绘制、三段卡通光照、轮廓光、雾、水波与树的摆动、4× MSAA，没有引擎）。十二座彩色小屋是十二个域，玩家是一颗会蹦的圆球，靠近按 E 进屋，目录在游戏 HUD 面板里翻；屋顶的星星数是 S 首选数。标签是每帧投影定位的 HTML；键盘、触屏方向键、点标签传送都能用。没有 WebGPU（或设备丢失）时退化成 2D 小岛地图，内容照样能用。为了让无头浏览器也能"渲染并查看"（它截不到 WebGPU 画布），模块带一个离屏渲染并回读像素的 `snapshot()`，外壳暴露 `DSL.module(id)` 给脚本。它算不算套件的范围：算——套件本来就要做游戏 HUD、3D 素材与沉浸式界面的美术指导、HUD 与动效；引擎代码是实现，这一页恰好自己实现了。

### 变更（skill）

- `skills/design-studio/SKILL.md` 0.4.1 → **0.4.2**（suite 版本；变化在共享 reference）。
- `skills/design-studio/references/typography.md`：圆体一行去掉 `Hiragino Maru Gothic ProN`；新增"日文字体排在中文伴随字体之前"的陷阱说明——按字符回落意味着任何带 CJK 覆盖的日文字体都会接管它有的汉字，只漏出简体独有字。
- `skills/design-motion/SKILL.md` 0.1.0 → **0.1.1**：反模式新增三条——关键帧末帧漏写属性会插值回底层值（入场像播两遍）；`transform` 里旋转与 `rotate` 属性叠加；第二个动画类顶掉正在进行的入场动画。

### 已知未做

- 新方向仍由作者自评；线路图的站名只在悬停时显示，靠下方线路表补足；小岛的 3D 场景只在 Linux 无头 Chrome（lavapipe）上离屏回读看过，真机 GPU 与 Safari 26 未验证；在线字体依赖 jsDelivr 可达。

## [0.4.1] - 2026-09-21

### 修复

- `skills/design-studio/scripts/shot.sh`：未知的 `--选项` 现在直接报错并打印用法。此前它会被当成输出目录，随后的数字参数又覆盖它，结果在当前目录下悄悄建出 `1280/`、`390/` 这样的文件夹——核验线上页面时我自己踩到了。`skills/design-studio/SKILL.md` 0.4.0 → **0.4.1**。

### 发布核验

- GitHub Pages 已从 `main` 分支的 `/docs` 发布；全部 14 个资源返回 200；对线上地址渲染查看了"控制台"（1280 宽，带 `?domain=motion` 深链）与"书目"（390 宽）。
- `LICENSE` 保持纯 MIT 文本后，GitHub 的许可识别从 NOASSERTION 变为 MIT。

## [0.4.0] - 2026-09-21

套件**第一次用在真实任务上**：给本仓库自己做页面。用户的要求是配好 LICENSE、写清楚 README、完善 Pages，并用套件自己的方法设计一个可切换至少九种风格的页面。过程、看图抓到的问题、套件缺了什么，记录在 `analysis/12-dogfooding-the-lab-page.md`。

### 新增

- **`LICENSE`**：MIT。理由：仓库的主体是要被复制进别人 skill 目录里使用的 Markdown 指令与几个小脚本，MIT 最短、最被广泛理解、与几乎所有项目兼容；没有需要 Apache-2.0 专利条款保护的东西；用 CC 系列许可会让附带的脚本处于尴尬位置。另附 `NOTICE` 写明范围与第三方材料（`LICENSE` 保持纯 MIT 文本，否则 GitHub 识别不出许可类型，会显示 NOASSERTION）：只覆盖原创内容；目录里的站点名称与商标归各自所有者；`raw/docs/` 下的摘要是学习笔记而非原文再分发，其中 `raw/docs/shape-of-ai.md` 的原文为 CC BY-NC-SA，已在摘要头部写明。
- **在线页面（十种设计方向）**：`docs/index.html` + `docs/app.js` + `docs/base.css` + `docs/styles/` 下九个风格文件。同一份内容、同一套 DOM，十个方向（色卡、瑞士、书目、终端、蓝图、卡片柜、展签、控制台、贴纸、素页）在字体气质、色彩策略、版式语法、密度、形状、层次六条轴上拉开，而不是换配色；每个方向在页眉带一张说明卡（概念、各轴取值、会在哪里失败）。风格在首次绘制前应用，保存在地址栏与 localStorage，数字键 1–0 切换，切换使用 View Transitions 并尊重"减少动态效果"。**只用系统字体**，离线与字体 CDN 不可用的网络下都能正常显示。十种风格全部经渲染查看，所有文字/背景对经 `color_tools.py` 计算均 ≥ 4.5:1。
- `docs/.nojekyll` 与 `docs/assets/styles.jpg`（十种风格的缩略图拼版，README 使用）；GitHub Pages 从 `main` 分支的 `/docs` 目录发布。
- `analysis/12-dogfooding-the-lab-page.md`（1.0）。

### 变更（skill）

- `skills/design-studio/SKILL.md` 0.3.0 → **0.4.0**（suite 版本；入口 skill 正文未变，变化在共享 reference）。
- `skills/explore-design-directions/SKILL.md` 0.1.0 → **0.2.0**：方案板新增"页面即方案板"（交付物本身是页面时，同一 DOM + 实时切换器，各方向在自己的作用域里重写 token 并重排布局；需要不同标记的方向其实是在要不同的内容）；新增**缩略图测试**（缩到约 600 px 并排看，分不清的两个就是同一个方向）；方向卡必须写"会在哪里失败"。
- `skills/design-studio/references/typography.md`：新增 `System Font Stacks by Voice`——十一种字体气质的系统字体栈与中文搭配；系统字体栈是一个有气质的选择，不是降级。
- `skills/design-studio/references/render-and-look.md`：Known traps 增加"半透明的固定浮层会把底下的控件透成幽灵按钮"。
- `skills/design-studio/references/source-map.md`：登记 `analysis/12-dogfooding-the-lab-page.md`；`typography.md` 的证据等级注明系统字体栈只在 macOS 上渲染查看过。

### 文档

- `README.md` 重写：英文摘要、在线页面链接与十种风格拼版图、30 秒安装、角色边界、skill 表、目录字段、仓库结构、脚本、非目标、已知局限、许可说明、维护清单。

### 已知未做

- 十种风格的自评由作者本人完成，没有独立的新眼光评审；字体只在 macOS 上看过，Windows / Android / Linux 下的回落字形未验证。
- 没有可用性验证：哪种风格真的更好找东西，没有数据。

## [0.3.0] - 2026-09-21

一次**方向修正**，由用户的两句话触发。第一句是质问：你的核心是设计，像 UI/UX 屏幕设计师那样出设计图，为什么会被前端技术局限——这些按理说是 coding agent 的事。第二句是补充：HTML / CSS 本来就是很多前端共通的语法，设计出 Web 形态的界面，agent 有能力把它转成对应的前端页面；更准确的语言特性指导只是锦上添花。

根因记录在 `analysis/11-distilled-skill-design.md`（1.1）：我把画图的媒介当成了设计的目标平台，把设计师的活滑成了实现者的活，并继承了同类项目"设计 = 生成前端代码"的框架。当时正在做的 Flutter golden test 脚手架已作废，未进入仓库。

### 新增

- **`skills/handoff-design/SKILL.md`**（0.1.0）：设计 → 开发的交接契约。交付验收图（按目标的逻辑尺寸、每个屏幕 × 状态 × 目标 × 主题一张）、可移植的 HTML/CSS 样稿、token、带全部状态的规格、切图清单、动效规格、平台注意事项与验收标准；之后**只凭截图**验收实现，并把偏差分为实现缺陷、规格缺口、平台差异三类。它刻意不包含任何目标技术栈的写法。
- **`skills/design-studio/references/portable-mockups.md`**：HTML/CSS 作为各目标通用的设计语言。哪些随目标变、哪些不变；**按目标的逻辑尺寸作画，单位一一对应**（1 CSS px = 1 pt = 1 dp = 1 vp = 1 个 Flutter 逻辑像素；375 宽小程序里 = 2 rpx）；可移植子集（flex 布局、一切取值 token 化、组件与状态在标记里具名、固定栏放在滚动区之外、哪些 CSS 写法会让实现者只能猜）；样稿概念到 Flutter / SwiftUI / Compose / ArkUI / 小程序的映射表；需要如实说明的保真度边界。
- **样机套件** `skills/design-product-ui/assets/mockup-kit/kit.css` 与示例 `skills/design-product-ui/assets/mockup-kit/demo.html`：iOS、Android（Material 3）、HarmonyOS、微信小程序（含胶囊与避让区标注）的设备框与系统栏结构，macOS / Windows 桌面窗口，固定画布等比缩放的数据大屏。边框画在盒子之外，屏幕保持精确的逻辑尺寸。示例用同一套 token 把一个"设备巡检"设计分别排进五个目标，经渲染查看；过程中抓到并修掉两个真实问题（中文状态标签因 `<i>` 被渲染成伪斜体；`font` 简写里用 `inherit` 作字体族导致整条声明失效）。

### 变更（skill）

- `skills/design-studio/SKILL.md` 0.2.0 → **0.3.0**：新增 `## Role and Medium`（套件是设计师；媒介永远是 HTML/CSS/SVG；目标平台只改变画框、惯例与约束；技术栈知识是优化项）；路由表加入 `handoff-design` 与 `portable-mockups.md`，`implement-design` 标注为"给实现者"；新增 `handoff` 模式，`full` 流水线以交接包收尾，`implement` 先交接再实现；核心规则改为"媒介是标记语言，眼睛是截图，目标可以是任何平台"，并新增"设计与实现是两份工作，不要滑进实现者的构建与测试问题"；产出目录加入 `handoff/<feature>/`。
- `skills/design-product-ui/SKILL.md` 0.1.0 → **0.2.0**：工作流第 0 步"点名目标"（平台与逻辑尺寸；用什么技术栈实现与作画无关）；产出改为"画在目标画框里、用可移植子集写、按目标 / 主题 / 状态出 PNG，多目标并排"；反模式加入"把非 Web 目标当成够不着"与"把重画的系统栏当自绘组件交出去"。
- `skills/implement-design/SKILL.md` 0.1.0 → **0.2.0**：重新定位为**实现者指南**；原"交接文档"一节移交给 `handoff-design`，换成"把样稿翻译到非 Web 技术栈"的五步；截图由实现者自己想办法产出。`references/stacks.md` 开头注明这些内容不是设计的前提。
- `skills/critique-design/SKILL.md` 0.1.0 → **0.1.1**：`qa` 模式接受任意来源的实现截图（浏览器、模拟器、真机、golden test、用户贴图），偏差三分类。
- `skills/design-studio/references/render-and-look.md`：拆成"看设计稿"（任何目标都只需要浏览器）与"验收实现"（只需要截图，怎么来是实现者的事）；设计用的工具阶梯里去掉了原生技术栈。
- `skills/design-product-ui/references/platforms.md`：说明这些惯例塑造的是**图**，平台怎么写代码不构成设计的限制。
- `skills/iterate-design-lab/SKILL.md` 0.1.0 → **0.1.1**：Perishable Register 加入 `portable-mockups.md` 与样机套件（画框尺寸与栏高会随设备和系统变化）。

### 文档与工具

- `README.md`：开头写明"套件的角色是设计师，不是前端工程师"；skill 表加入 `handoff-design`；非目标加入"不负责在目标技术栈里实现与测试"；加了一个 Flutter 目标的使用示例。
- `docs/index.html`：套件导览加入 `handoff-design` 与角色说明。
- `scripts/check-lab-invariants.sh`：skill 内的 `assets/` 路径与 `.css` / `.html` 引用也纳入存在性检查。
- `analysis/11-distilled-skill-design.md` 1.0 → **1.1**：补记第 6 条自我违反与"角色边界"一节。

### 已知局限

样机框里的系统栏是结构示意而不是官方 UI kit；HarmonyOS 的画框与栏高为近似值（已在文件内标注），小程序胶囊为 iOS 上的典型值（运行时应读取真实矩形）。Windows 窗口样式未单独渲染查看。

## [0.2.0] - 2026-09-21

由用户的一个追问和两个新站点触发：用户问"taste-skill 和 UI UX Pro Max 学了，那 Claude 的 frontend design skill 学过吗"，并补充了 v0.app 与 impeccable.cn。

### 新增

- **资源目录** 新增 2 条（共 601 条）：`v0`（Vercel 的提示词到应用生成器，含设计模式、设计系统与社区模板库）与 `impeccable-cn`（Impeccable 中文站），均标记 `origin: user-2026-09-21`。同时更新 `impeccable`（指向 `/slop` 规则目录与 `npx impeccable detect`）、`anthropic-frontend-design`、`anthropic-frontend-blog` 三条。
- **一手摘要** `raw/docs/impeccable-slop-rules.md`：约 46 条反模式规则分八类，逐条标注检测方式（CLI / 浏览器 / 仅 LLM / 可选），区分"AI 痕迹"与"基本质量"，含 2022 对 2026 的年代对照。
- `raw/docs/anthropic-frontend-design-skill.md` 补入配套文章（发布 2025-11-12，本次抓到全文）：分布收敛机制、四个可提示的轴、约 400 token 的审美提示、`web-artifacts-builder`。

### 变更（skill）

- `skills/design-studio/SKILL.md` 0.1.0 → **0.2.0**（其 references 发生了指导性变化）：
  - `references/anti-slop.md`：新增第三份带日期的清单（来自 Impeccable 的确定性检测规则）、"Cures decay too"一段（2025-11 被推荐的解药——Space Grotesk 一类"有特色的字体"、衬线、氛围渐变背景、错峰入场——在 2026 年逐条成为被检测的痕迹，因此只推荐**选择的方法**，不推荐具体答案），以及 `Mechanical Help` 一节。
  - `references/typography.md`：相邻字号层级约 1.25 倍；字体栈示例里的具体字体名改为占位符。
  - `references/layout-and-spacing.md`：卡片圆角约 8–16 px、粗强调边与大圆角二选一；带边框或底色的容器内文字至少 8 px（通常 12–16 px）内边距，正文不贴视口边缘。
  - `references/source-map.md`：登记新摘要与上游链接。
- `skills/build-design-system/SKILL.md` 0.1.0 → **0.1.1**：`references/token-formats.md` 的 DTCG 与 DESIGN.md 示例不再写具体字体名，避免示例被照抄成新的默认。

### 分析

- `analysis/02-ai-design-skills-survey.md` 1.0 → **1.1**：新增"解药也会过期"一节（三份带日期材料排成的时间线）、v0 的定位、如实记录的各项目阅读深度（Anthropic 的 skill 是读得最完整的一个），以及 impeccable.cn 与官方仓库的关系。
- `analysis/SOURCE_INDEX.md`：Anthropic 一行推进到 1.1，新增 Impeccable `/slop` 行。
- `.planning/seeds/SEED-002-design-lint.md`：补入规则来源与"CLI / 浏览器 / 仅 LLM"三分法，并记下"先评估直接使用现成检测器"。

### 文档与工具

- `docs/index.html`：**按新学到的规则自查后修改**——去掉每一行左侧的彩色竖条（与"卡片侧边粗色条"这一痕迹相邻，且同一分节内不承载额外信息），改为只在分节标题上放一个域色块并让标题吸顶；字体栈去掉 Inter；修复授权信息里长字符串不换行、被视口裁切的问题。均经重新渲染确认。
- `scripts/check-links.py`：局部验链（`--ids` / `--only`）不再覆盖当天的全量报告，改为把结果打印到终端。

### 来源版本与最后更新

| 来源 | 来源版本 | 分析 | 最后更新 |
| --- | --- | --- | --- |
| Anthropic `frontend-design` skill + 配套文章 | skill 三个快照（抓取 2026-09-20）；文章发布 2025-11-12 / 抓取 2026-09-21 | `analysis/02` 1.1 | 2026-09-21 |
| Impeccable `/slop` 规则目录 | 持续更新，中文站抓取 2026-09-21 | `analysis/02` 1.1 | 2026-09-21 |

## [0.1.0] - 2026-09-21

首版。用户给出 15 个设计站点作为样例，要求建立一个结构类似 `ai-agent-skill-lab` 的设计类 skill 项目：能按需求出完整设计、设计单个页面或组件、针对网站给灵感、同时做几套方案，并尽量想到资深设计师会做的其他用途。

### 新增

- **资源目录** `catalog/resources.jsonl`（599 条，S 131 / A 372 / B 96）与分类法 `catalog/sections.json`（12 个域、71 个分节，每个分节一句"资深设计师怎么用这类资源"）。每条标记学科域、分节、类型、标签、`best_for`、`how_to_use`（筛选维度、可深链的 URL 模式、API 与原始文件端点）、收费、登录、`agent_access`、授权、档位、活跃度、语言、来源。用户 2026-09-20 提供的 15 个站点全部收录并标记 `origin: user-2026-09-20`。
- **目录工具链**：`scripts/build-catalog.py` 从目录生成 `skills/design-studio/references/resources/*.md`（agent 运行时读取）与 `docs/catalog.js`（文档页读取），`--check` 校验 schema、重复与视图是否过期；`scripts/check-links.py` 用 curl 机械验链，依据真实响应把 `agent_access` 分类为 static / js / blocked / unknown，并单列"重定向到其他主机"以发现并购与改名。
- **skill 套件** `design-studio`（入口）+ 11 个子 skill：`explore-design-directions`、`find-design-inspiration`、`design-product-ui`、`design-marketing-sites`、`build-design-system`、`design-motion`、`design-icons`、`design-brand-identity`、`design-graphics`、`critique-design`、`implement-design`；以及维护 skill `iterate-design-lab`。
- **共享基础参考**（`skills/design-studio/references/`）：`typography.md`（含中文与混排）、`color.md`、`layout-and-spacing.md`、`anti-slop.md`、`render-and-look.md`、`quality-rubric.md`、`licensing.md`、`resource-map.md`、`source-map.md`（逐文件证据等级）。
- **专项参考**：`platforms.md`（iOS / Android / HarmonyOS / 小程序 / 桌面 / Web / CLI）、`data-dense-ui.md`（后台、表格、表单、仪表盘、数据大屏与数字孪生）、`ai-ux.md`、`motion-tokens.md`、`app-icons-and-favicons.md`、`production.md`（尺寸、印刷、渲染管线）、`guidelines-template.md`、`token-formats.md`（CSS 变量 / DTCG 2025.10 / DESIGN.md / 原生主题）、`stacks.md`。
- **脚本**：`skills/design-studio/scripts/color_tools.py`（WCAG 对比度 + APCA Lc、前景 × 背景矩阵、OKLCH 11 级色阶含中性色与暗色镜像、格式转换；仅标准库）与 `skills/design-studio/scripts/shot.sh`（无依赖多视口截图，强制指定配色方案）。
- **一手摘要 15 份**（`raw/docs/`）与 **分析 11 篇**（`analysis/01` 至 `analysis/11`），含同类 AI 设计 skill 横评、跨来源总综合，以及记录非目标与已知自我违反的 `analysis/11-distilled-skill-design.md`。
- **机械闸** `scripts/check-lab-invariants.sh`：目录有效且视图不过期、skill frontmatter 与行数、三处版本一致、分析元数据块与"对最终 skill 的影响"、摘要头部三要素、反引号路径存在、skill 间相对路径可解析、`SOURCE_INDEX` 日期不倒挂、易腐文件自我声明。
- **文档页** `docs/index.html`：可按域、类型、档位、收费、可达性、语言、来源筛选与搜索的资源目录，以及套件导览。
- `.planning/seeds/SEED-001-freshness-and-evidence.md`、`.planning/seeds/SEED-002-design-lint.md`。

### 来源版本与最后更新

| 来源 | 来源版本 | 分析 | 最后更新 |
| --- | --- | --- | --- |
| Anthropic `frontend-design` skill | 三个快照（2025-12 / 2026-06 / 当前），抓取 2026-09-20 | `analysis/02` 1.0 | 2026-09-21 |
| Vercel Web Interface Guidelines | 持续更新，抓取 2026-09-21 | `analysis/03` 1.0 | 2026-09-21 |
| Hobday 视觉规则、Laws of UX | 抓取 2026-09-21 | `analysis/03` 1.0 | 2026-09-21 |
| Emil Kowalski 动效文章、Material 3 动效 token | 抓取 2026-09-21 | `analysis/04` 1.0 | 2026-09-21 |
| Practical Typography、Radix Colors scale | 抓取 2026-09-21 | `analysis/05` 1.0 | 2026-09-21 |
| Lucide Icon Design Principles | 抓取 2026-09-21 | `analysis/06` 1.0 | 2026-09-21 |
| DTCG Format Module **2025.10**、DESIGN.md **alpha** | 抓取 2026-09-21 | `analysis/07` 1.0 | 2026-09-21 |
| clreq、《中文文案排版指北》、微信小程序设计指南 | 抓取 2026-09-20 | `analysis/08` 1.0 | 2026-09-21 |
| Shape of AI（索引页） | 抓取 2026-09-21 | `analysis/09` 1.0 | 2026-09-21 |
| 资源目录 | 599 条，验链 2026-09-21 | `analysis/01` 1.0 | 2026-09-21 |

### 过程记录

- 2026-09-20：一次性并行派出 9 个调研 agent（继承顶配模型），约 25 分钟后全部因额度耗尽而终止，未写出任何交付物；抢救回候选域名清单（`raw/research/2026-09-20-candidate-hosts.txt`）、GitHub 仓库元数据与部分已抓取的原文。
- 2026-09-21：改为主 agent 直接筛选撰写 + 脚本机械验链。首次全量验链（607 个 URL，约 100 秒）发现 8 处并购 / 改名 / 下线与 1 处许可证变更，详见 `analysis/SOURCE_INDEX.md` 的 `## 新鲜度审查`。
- 构建 `shot.sh` 时实测发现两个陷阱，均已修进脚本并写入 `render-and-look.md` 的 Known traps：无头 Chrome 会继承操作系统的深色模式，导致"浅色截图"实际为深色（改为始终强制指定配色方案）；无头 Chrome 的窗口宽度下限是 500 px，390 px 的"移动端截图"其实是 500 px 布局被裁切（改为在精确尺寸的 iframe 内渲染再裁切）。
- `docs/index.html` 按套件自己的流程做了一轮渲染自评：1280 / 390 两个宽度、明暗两个主题、筛选态与空态；对比度经脚本实测后把浅色主题的弱文字由 4.45:1 调到 5.27:1。

### 已知局限

见 `README.md` 的"已知局限"与 `analysis/11-distilled-skill-design.md` 的"已知的自我违反"：套件尚未被评测；平台规范、品牌、平面、营销站点、数据大屏等部分的证据等级为 practice（通识，未经本仓库核验）。
