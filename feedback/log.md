# 反馈处置日志

只追加，不改写。每轮 evolve 处理完追加一节。

## 2026-09-24 · 从宿主 A（带 Office/WPS 加载项的 Web 业务系统）补录 11 条（交互式，主人在场）

来源：宿主会话记录、`.design/decisions.md`、评审报告、本轮提交。会话里 agent 一条都没记，本轮由 evolve 第 0 步补录。

| 簇 / 条目 | 分级 | 处置 |
| --- | --- | --- |
| 收尾没复盘 `close-out-retro-missing` | — | 已在 0.5.1 修复（收尾三问复盘 + `Skill feedback:` 行 + DoD） |
| 截图证据陷阱 `screenshot-evidence-traps` | B | 0.6.0：`render-and-look.md` 加截图陷阱四条 |
| 未验证就标已修 `verify-before-marking-fixed` | B | 0.6.0：implement-design 验证步骤 + 反模式（简写属性冲掉全局控件样式） |
| 事后改写建议 / 高密度最小字号 `min-text-size-dense-cjk` | B | 0.6.0：critique-design Conduct 一条；`data-dense-ui.md` 字号下限 |
| 旧代码颜色迁移 `legacy-color-migration` | B | 0.6.0：build-design-system 漂移审计认可两阶段迁移并写明局限；"归色系辅助脚本"未做，等更多证据 |
| 评审任务说明 `critic-brief-manifest` | B | 0.6.0：critique-design self-check 要求给评审清单 |
| 嵌入宿主窗格 `embedded-host-panes` | C（主人批准） | 0.6.0：`platforms.md` 新增一节，design-product-ui 路由与描述同步 |
| 宿主已有系统为准 `existing-system-of-record` | C（主人批准） | 0.6.0：design-studio Output Location 写明 |
| 落选方向做成主题 `runner-up-directions-as-themes` | C（主人批准） | 0.6.0：explore-design-directions Converge 一条 |
| 登录后逐路由截图 `authenticated-route-sweep` | C | 提案 P1，等第二个项目的证据 |
| 评审证据入库 `commit-curated-evidence` | C | 提案 P2 |

## 2026-09-24 · 宿主 B（需要登录的 AI 助手类 Web 应用）3 条 + 主人纠正 1 条（交互式，主人在场）

捕获验证：0.6.1 之后第一个项目，最终回复带 `Skill feedback: 3 entries`，3 条均合规；会话中用户没有设计上的纠正，复盘后只有部署，未发现漏记。0.6.0 的字号下限与"主题是个性不是配色"在该项目被执行。

| 簇 / 条目 | 分级 | 处置 |
| --- | --- | --- |
| 重设计过于保守 `redesign-too-conservative`（主人纠正） | C（主人拍板） | 0.7.0：redesign 改为 功能拆解 -> 脱离旧界面出方向 -> 评审与资产盘点；结构轴；至少两个重构方向、细节修复作共享基线；"整体 UI 优化"默认按 redesign；多主题可结构化但限定变体点。主人决定：优化原有 UI 时完全放开，多主题限定变体点 |
| 主题族 `theme-families-scoping` | C（主人批准） | 0.7.0：build-design-system 新增 Theme Families（三层 token、按属性限定作用域、`var()` 派生 token 的作用域陷阱） |
| 登录应用截图 `authenticated-app-capture` | B | 0.7.0：`render-and-look.md` 工具梯级加"登录应用"做法；脚本仍在提案 P1（已补第二个项目证据） |
| 重拍拍错构建 `after-capture-wrong-build` | B | 0.7.0：截图陷阱加"每张截图带构建标记并先核对" |

## 2026-09-29 · 宿主 C（中文个人媒体库 Web，桌面与移动端）回顾补录 6 条（交互式，主人授权全权处理）

来源：主人贴来的一份回顾性反馈汇总，由另一台机器上的宿主会话整理（事件发生于 2026-09-28，那台机器上套件是拷贝安装，采集关闭）。汇总按事件拆成 6 条入库，正文基本照录；证据索引 E01–E07 留在宿主本机，本仓库没有见到原始记录，所以每条的事实以汇总的转述为准。宿主使用时的确切版本未核实（汇总写的是本机标注 0.9.0）。

| 簇 / 条目 | 分级 | 处置 |
| --- | --- | --- |
| 没看到实图就被要求选方向 `directions-chosen-without-renders` | B | 0.10.0：`directions.md` 第 10 节加"先给看再问"（选择问题带上方案板路径和每个方向的 PNG，落盘不算展示，任何力度下让用户在几种外观里选都按 `options` 先画出来）；决策记录写明是谁选的。条目里"各主题的操作语义保持一致"没有对应的事故，`interaction.md` 第 6 节已有"同一动作同一名称同一位置"，未加 |
| 机械检查通过但有模板感 `template-feel-despite-passing-checks` | B | 0.10.0：`anti-slop.md` 流程加第 6 步"剥离测试"；`heuristics.md` 第 13 节加"装饰要么表达信息要么去掉"；`render-and-look.md` 第 9 节要求底线、独立评审、用户三个结论分开报；`directions.md` 第 8 节写明缩略图测试只证明方向不同。被移除的手法（序号、硬阴影、细线）多数已在 `anti-slop.md` 的 tells 里，没有新增 tell，也没有把这次的反感写成禁令 |
| brief 里的观看优先没落到首屏 `primary-task-not-in-first-viewport` | B | 0.10.0：`truth-files.md` 第 6 节要求 brief 的每个高频任务写成一条终点线条件并用混合数据检查；`surface-contract.md` 的 First viewport 对集合类界面多问默认排序、每行字段、状态不靠颜色怎么读、低频字段收在哪；`product-ui.md` 状态矩阵的 Data 行和 `directions.md` 的 content.md 要求各种状态混在一起，外加"全部完成"；`heuristics.md` 第 7 节同步。规则归属是 product-ui 和界面契约，不是条目点名的 `redesign.md`。"播放不等于标记看完"是宿主的产品事实，不进 skill |
| 控件粗大、对齐和字号 `control-alignment-and-text-scale` | B | 0.10.0：`heuristics.md` 第 6 节加跨页面同角色控件、控件行、操作列的检查，第 4 节加"字号按信息的重要性定"；implement-design 0.3.1 的验证步骤要求没有设计稿的页面对照画过的页面逐个控件比。命中区域与可见形状分开早已写在 `layout-and-spacing.md`，未重复。没核实那一轮是否同一个 agent 既设计又实现 |
| 评审看了还在变的截图 `critique-on-moving-captures` | B + C | 与 `after-capture-wrong-build`（2026-09-24，宿主 B）同根因，算第二次出现。0.10.0：`render-and-look.md` 第 5 节加"冻结评审看到的那一批"，`critic-brief.md` 加 Capture set 一行。脚本输出里加批次标识进提案 P7 |
| 采集关闭且无从得知 `capture-off-not-diagnosable` | B + C | 按规则关闭采集是预期行为，不是漏记。0.10.0：`feedback.md` 第 1 节加"用户问起时"的路径（回答开关与原因；采集关着时写未提交草稿，用 `--import` 收回）；`feedback/README.md` 和 README 写明另一台机器的补录做法。显式配置反馈目标、默认留回退文件、安装自检进提案 P8 |

未验证：这些改动都还没有在宿主项目或评测里跑过。6 条来自同一个项目的同一天；现有记录没有证明用户对最终外观明确满意。

## 2026-09-29（续）· 宿主 C 的四个问题得到回复，0.10.1 据此修正

上一节留了四个没核实的问题，由主人转给宿主那台机器；回复依据原始会话、工具调用和评审文件。本仓库仍然没有见到原始记录。

| 问题 | 回复要点 | 处置 |
| --- | --- | --- |
| 那一轮的模式、力度、方案板 | 初次重构声明的是 `redesign` + `implement`、力度 deep；三个方向各由隔离的子 agent 画出，有各自的 frame、卡片和 1440 / 390 截图；**统一的方案板没有组装**；没有声明 `options`。用户被问偏好时还没看到图 | 归因确认为执行偏离：deep 的 redesign 本来就要求方案板。0.10.1 只把 `directions.md` 第 10 节的出处写准（画了、拍了、没组板、用文字问）。"方向稿生成过"不等于"选择前给用户看过" |
| 独立评审的分数 | 初次重构第二轮 Fit / Hierarchy / Identity 为 4 / 4 / 4，处置 `fix`，完整门槛未过（机械验证和状态覆盖有缺口）；报告写入四分钟后用户反馈仍有模板感。Identity 给 4 的理由是三个主题的封面行、编号目录、分段进度在列表和辅页中一直成立。之后 A、C 的审美修订评为 3 / 3 / 3 和 3 / 3 / 2，评的是新截图，不是同一批图的重评 | 这是评分与用户反应不一致的校准证据（`rubric.md` 第 4 节第 10 步），但不是"过了门槛之后被用户否定"。0.10.1：`rubric.md` Identity 一节写明一致性属于 Craft，母题只按它从哪里来计分，主题之间有差异不等于哪一个属于这个产品。只有一次观察，没有动分数表本身 |
| 是否同一个 agent 设计并实现 | 主 agent 负责设计整合和生产界面实现，方向稿和评审由独立子 agent 完成，没有接收完整交接包的独立实现者。方向稿主要覆盖首页和部分详情；被批评的表单、选择器、手动修正控件**在实现前没有设计稿**，是直接在生产 CSS 里边设计边实现的 | `control-alignment-and-text-scale` 的根因从"还原"改判为"设计覆盖不足"，归属是 design-studio 而不是条目写的 implement-design（已归档条目不改）。0.10.1：`handoff.md` 第 1 节要求 implement 模式的验收截图清单覆盖构建涉及的每个界面族，没画过的先画再写生产代码；implement-design 0.3.2 把"缺界面"列入退回设计的情形 |
| 套件是怎么装的 | Windows 上的 Codex Desktop，agent 用 Codex 自带的 skill-installer 从 GitHub 整目录拷贝安装，没有指定 ref | 归因收紧为安装方式丢掉了与实验室根目录的关联，采集规则按预期关闭。写进提案 P8 的更新；README 安装一节注明拷贝安装得到的是副本。Windows 的链接安装写法没有验证过，不写进 README |

未验证：0.10.0 和 0.10.1 的改动都还没有在宿主项目或评测里跑过。

## 2026-09-29（再续）· 主人要求把开着的都处理掉，0.11.0

| 事项 | 处置 |
| --- | --- |
| 提案 P7 截图批次标识 | 做了：`capture.mjs` 的报告带 `capture_id` 和每张图的 `sha256`，`--freeze` 让冻结的目录拒绝再次写入。移到"已处置" |
| 提案 P8 拷贝安装的反馈怎么回来 | 做了自检脚本 `feedback_status.py` 和环境变量 `DESIGN_SKILL_LAB_INBOX`；"默认在宿主项目留草稿"和"提交到 GitHub"不做，原因写在提案里。移到"已处置" |
| 提案 P1、P2 挂在"待办" | 主体在 0.8.0 已经做完，这次移到"已处置"。P1 剩下的语言和时区补上；路由替换不做 |
| 提案 P3–P6 | 没有动。P3 要等第二次观察；P4–P6 要第三轮评测、留出的 brief 和人工评审，不是这一轮能关掉的 |
| Windows 没有验证 | 加了 `scripts/test-feedback-status.py` 和 CI 的 `windows` 任务，分支推上去才会第一次运行；真实宿主里的安装写法仍要在那台机器上试 |

## 2026-09-29（三续）· 0.11.0 在 Windows 上的验证，0.11.1

分支 `evolve/2026-09-29` 按主人的要求推送。CI 三个任务通过，其中 `windows` 任务在 Windows Server 2025 上跑完自测 6 项。随后主人把验证步骤转给宿主 C 那台机器（Windows 11，Codex Desktop），回报五步全部符合预期：升级、拷贝安装自检、环境变量、截图脚本的冻结与摘要。

| 发现 | 处置 |
| --- | --- |
| Codex 的安装器遇到已存在的目录会中止，不覆盖；支持 `--ref` | 写进 README 的 Windows 一节：升级前先把旧目录改名或删除 |
| 没装 Playwright 时按提示改用 npx，第一次失败：命令里用了 PowerShell 的 `$script:` 变量，npx 的包装脚本重新解析命令行时取不到 | 不是脚本的缺陷，换成字面路径即通过。`render-and-look.md` 第 1 节和 README 各加一句 |
| 那台机器的工具策略拦了两次递归删除临时目录 | 宿主自身的策略，与套件无关，未处置 |
| Codex 认不认目录联接装的 skill | 没有试。拷贝安装加环境变量已经能开采集 |

## 2026-09-29（四续）· 0.10.x 的试跑和它写回的 5 条反馈，0.12.0

试跑由实验室自己发起：三个 skill 整目录拷贝到临时目录，一个不知道考察点的 agent 照用户原话给中文个人媒体库设计首页、出三个方向。它照做了"先给看再问"、混排状态的样例数据、界面契约的四项提示、混合数据的终点线、决策记录写明谁选的、采集自检；冻结批次、剥离测试、implement 模式的界面覆盖、Identity 计分说明没有走到。逐条核对见 CHANGELOG 0.12.0。只有一次运行，不是评测。

采集关着，它按 0.11.0 的规则把 5 条写成草稿，用 `--import` 收进来：

| 簇 / 条目 | 分级 | 处置 |
| --- | --- | --- |
| 整页截图过高时下半截重复页面顶部，仍报 ok `tall-full-page-capture-wraps` | A | 复现成立（9000 px、DPR 2，从 8192 px 折回）。0.12.0：`capture.mjs` 判为 `too-tall`；`render-and-look.md` 第 3、4 节写明 |
| 只问采集状态也写了草稿 `capture-state-answer-ambiguous` | A | 0.11.0 的一句话把两种请求并在一起，是措辞问题。0.12.0：拆成两条 |
| 同一目录拍两次，报告被覆盖 `capture-report-overwritten` | B | 三个方向子 agent 和方案板组装都撞上。原因是一份样稿的两帧尺寸不同，只能分两次拍。0.12.0：路由表里每条路由可以有自己的视口和主题，`base` 可以是本地文件；`render-and-look.md` 第 2 节写明一次运行一份报告。没有做"往已有报告里追加"：一份报告对应一次运行，批次标识才有意义 |
| 一个方向两帧没有约定 `two-frames-per-direction` | B | brief 写了两个目标就一定会遇到。0.12.0：`portable-mockups.md` 定下 `data-frame` 和 `?frame=`；`directions.md` 的任务包同步；方案板模板支持一个方向多帧 |
| 出板之前要不要评审 `critique-before-board-unspecified` | B | 0.12.0：`directions.md` 第 10 节写明这一轮怎样算完成，评审等选定方向之后 |

## 2026-09-29（五续）· 宿主 C 又一轮重设计写回的 5 条，0.13.0

条目来自宿主 C（中文个人媒体库 Web）又一轮 redesign + implement，由主人收进 inbox。本仓库没有见到那一轮的原始记录，事实以条目为准；lint 的一条在本仓库复现了。

| 簇 / 条目 | 分级 | 处置 |
| --- | --- | --- |
| 固定底栏下的文字被报对比度失败 `lint-contrast-under-fixed-tabbar` | A | 复现成立：整页截图里 fixed 层停在第一屏，栏下的行采样到栏的背景。0.13.0：`lint.mjs` 不采样被 fixed / sticky 层盖住的行，整段被盖住时用计算值并注明依据；三份仓库页面新旧输出相同 |
| 截图改动了被拍应用的数据 `captures-mutate-app-state` | B | 一条，但是 major，而且它掩盖过一个数据丢失缺陷。0.13.0：`render-and-look.md` 第 4 节加"加载页面也会写数据"：一次性数据集、每轮重置、对比前后接口输出，变化要么报缺陷、要么写明副作用 |
| 主题族的结构规则漏进嵌套预览 `family-preview-structural-css-leaks` | A | `system.md` 第 5 节的说法只对 token 成立，是事实错误。0.13.0 改正并给出 `@scope ... to ([data-family])`、iframe、静态示意三种做法；在 Chrome 154 上验证过 |
| 评审子 agent 写不了报告文件 `critic-cannot-write-report` | A | 模板要求的写入在这个宿主里走不通。0.13.0：`critic-brief.md` 的 Return 加回退：整份报告放回复末尾的代码块，作者原样保存。critique-design 0.3.4 |
| implement 模式下在构建里设计的界面算不算画过 `undrawn-surfaces-in-design-implement` | C → 实施 | 要放宽 0.10.1 按宿主 C 上一轮证据加的规则，只有一条 minor，先写成提案 P9。主人同意后在 0.13.0 实施：`handoff.md` 第 1 节加有四个前提的例外（契约先行、逐控件比、fresh 评审、过门槛），implement-design 0.3.3 同步 |

主人随后要求把没验证的都处理掉：
- lint 的遮挡判断原来认不出 `pointer-events: none` 的固定层，已修，复现页面验证。
- 截图副作用加了脚本支持：`capture.mjs` 报告的 `writes` 列出页面发出的写请求，离开页面时的 beacon 也在内（只有浏览器级拦截看得到）。本地模拟应用上计数与服务器一致。
- 评审报告的回退写法用无头会话实跑了一次，结果见 CHANGELOG 0.13.0 的"验证"。

仍未验证：P9 的例外，以及宿主真实应用里的数据集重置和前后对比。

## 2026-10-11 · 宿主 D（中文桌面应用，egui 原生界面加 Web 端）写回的 3 条，0.14.0

条目由宿主会话直接写进 inbox（日期 2026-10-09）。本仓库没有见到那一轮的原始记录，事实以条目为准；截图和 lint 的一条在本仓库复现了。

| 簇 / 条目 | 分级 | 处置 |
| --- | --- | --- |
| 窄的桌面窗格被当成手机 `narrow-desktop-pane-linted-as-touch` | B | 复现成立：320 宽的帧被模拟成触摸、无悬停、移动端 UA，lint 报 `touch-target` 和 `input-zoom`。lint 本身把它们列为警告，不是底线失败；算进底线的是评审。脚本"小于 600 就是手机"的假设和 `desktop.md`、`embedded-hosts.md`、`layout-and-spacing.md` 对不上。0.14.0：`capture.mjs` 和 `lint.mjs` 加 `--no-touch`，路由表加 `"touch": false`，报告记 `touch`；`render-and-look.md` 第 3 节写明，rubric F4 和 critic brief 同步。默认行为不变，默认截图与 0.13.0 逐字节相同。没有做条目建议的 `--pointer fine`：只有一个取值的选项不如开关直白，而且 `lint.mjs` 已经有 `--touch` |
| 原生界面没有出构建截图的办法 `no-render-path-for-native-ui` | B | 只有一条 minor，但 implement-design 第 4 节第 1 步写的"simulator or goldens"在这个技术栈上两样都没有，指引走不通。0.14.0：`stacks.md` Desktop 一节加离屏渲染加桩的做法，implement-design 第 1 步指过去。条目里的 `run_ui + egui_wgpu::Renderer` 写法没有采用：没有核对过，而且是易腐的 API 细节。写进去的是在 docs.rs 上核对过的 `egui_kittest`（0.36）。implement-design 0.3.4 |
| 另一个设计 skill 抢先触发 `other-design-skill-won-trigger` | A + C | 用户的纠正。请求里的词（样式、统一、好看）描述里一个都没有。0.14.0：描述加"restyles or unifies the look of existing product UI across app and web"和"美化、样式统一"；没有加单独的"样式"（会碰到 t071 的纯 CSS 重构）和"更好看"（t038 是特意留的两可行）。代理方法抽查 54 个回答全部符合预期，但旧描述在代理里本来就赢，所以改动有没有用没有证据。真实宿主里的抽查写成提案 P10 |

没有改 `evals/triggers.jsonl`：它用过之后是冻结的回归集，往里加这次的原话等于对着它调描述。

仍未验证：`--no-touch` 和离屏渲染的写法在宿主里的使用；描述的改动在真实宿主里的效果（P10）。

## 2026-11-02 · 季度研究复核顺带处置的 3 条（0.16.0）

这一轮的主任务是研究复核（`research/log.md` 2026-11-01 一节），只处置了与复核改动直接对应的条目；其余条目（提交时 inbox 里有 30 条，含复核期间宿主新提交的；多来自宿主 zh-architecture-doc-html、zh-static-docs-site、zh-macos-native-app 等）留在 inbox，等下一次 evolve。

| 簇 / 条目 | 分级 | 处置 |
| --- | --- | --- |
| `light-dark()` 的回退写成"不需要" `light-dark-fallback-none-needed`（major） | A | 事实错误，复核 web-features 3.44.0 时一并改：`platforms/web.md` 的能力表、`modern-css.md`、`system.md` §4、`token-formats.md` §2；`templates/tokens.css` 加 `@supports not (color: light-dark(#000, #fff))` 浅色回退块；`color_tools.py matrix` 跳过该块（新旧脚本对模板的输出逐项相同）。在 Chromium 里把函数名改成未知名模拟不支持的引擎：旧模板主按钮透明、白字，新模板完整回落到浅色主题 |
| 画稿没用上压力内容 `draw-the-stress-content`（major） | B | 与 Emil Kowalski `break-ui` 的做法一致（emil-kowalski-skills 第 23 条）。`product-ui.md` 状态矩阵下加一段：最坏情况的数据集放在一个开关后面，每个目标尺寸至少一帧用它画，样稿与构建验收截图用同一份数据 |
| 评审子 agent 写不了报告 `critic-cannot-write` | — | 重复：0.13.0 已把"写入被拒就把整份报告放进回复"写进 `critique-design/templates/critic-brief.md` 的 Return 一节；这次宿主用的是自己临时写的任务说明，没用模板。不改 |


## 2026-11-16 · inbox 里积压的 37 条（0.19.0）

条目来自六个宿主项目（按形态：zh-architecture-doc-html、zh-static-docs-site、zh-macos-native-app、zh-docs-static-site、zh-desktop-ops-tool、zh-macos-utility，另有一条 new-web-app），2026-10-23 至 11-06 写入。主人说"继续处理"，按 evolve 流程逐条读原文、按根因聚类。脚本缺陷先在本仓库复现再改。

| 簇 / 条目 | 分级 | 处置 |
| --- | --- | --- |
| 动效定格帧截出来是最终帧 `capture-disables-motion-freeze`、`motion-frozen-capture`（major），以及 `webgpu-direction-verify-review` 的同一点 | A | 复现成立：`capture.mjs` 用 `animations: 'disabled'`，暂停在 t = 0.25 s 的动画被快进到终点（800 px，应为 230 px）。加 `--keep-animations`（截图用 `animations: 'allow'`），复测得 230 px；`motion.md` §7 与 `render-and-look.md` §2、§3 指向它，并写明 rAF 驱动的画布两种模式都不会暂停 |
| 路由表的目录 base 解析高了一层 `capture-routes-directory-base` | A | 复现成立：`resolve()` 去掉末尾斜杠。目录 base 现在补上斜杠，夹具里截到的是 `sub/other.html` |
| 强制颜色要手写脚本 `capture-forced-colors-option` | B | `capture.mjs --forced-colors`（文件名加 `-fc`，报告记录），夹具里红块变成系统 Canvas；`render-and-look.md` §2 的 Themes 一行指向它 |
| 320 宽的重排只在评审时才发现 `capture-misses-320-reflow`（major） | B | `render-and-look.md` §2：Read 与 Operate 界面在 Web 默认尺寸外加 320（`--no-touch`），多页站点在评审前扫一遍横向溢出 |
| 方案板的 iframe 在整页截图里是空白 `board-iframes-blank-full-capture`；方案板用截图不用标记 `board-images-not-markup`（nit）；动效方向上方案板 `options-board-motion-directions` | B + C | `render-and-look.md` §3 加离屏 `file://` iframe 的陷阱；`directions.md` §7 允许多帧或以动效为主的方向用截图（加带封面、减弱动效下不自动播放的短片段）并链接实时帧，灰度条用同一批截图。录制脚本与卡片变体写成提案 P12 |
| `lint.mjs`：子元素字重被算到父元素上 `lint-cjk-synthetic-child-span`、跨主题的近似值 `lint-token-drift-across-themes`（nit） | A | 两条都复现成立并修好：用到粗体字面时不再报伪粗体；近似值只在同一主题内比较。新旧脚本在同一夹具上对比：旧版报 `#eeeeee ~ #ebebeb` 和伪粗体，新版只报同主题的 `#cccccc ~ #cbcbcb` |
| `lint.mjs` 漏报表格单元格的省略号 `lint-misses-ellipsis-in-table-cells`；整页截图后触摸布局被换掉 `lint-coarse-pointer-flip` | A（防御） | 本仓库固定的 Playwright 上两条都没能复现（省略号能报出，整页截图前后 `pointer: coarse` 不变），宿主多半用的是 npx 拉来的别的版本。仍加了两道防御：带省略号的盒子比较 `scrollWidth` 与 `clientWidth`；截图前后布局状态变了就不用像素取样、退回计算值并说明 |
| 首屏选择器按视口区分 `lint-above-fold-per-viewport` | B | `--above-fold '1280x800=h1, .map; 390x844=h1'`，与契约模板的写法一致（模板同步）；夹具里 `.late` 只在 390 报出 |
| 方向 `bold-palette-pole-missing`、`direction-isolation-shared-file`、`content-md-too-few-rows`、`converge-without-user` | B | `directions.md` §5：brief 要"酷炫、震撼"时至少一个方向到达配色策略与图像两个轴的远端；§6：每个子 agent 只拿自己那一行坐标，并写明可读的宿主文件；content.md 的行数要填满最大帧的主列表；§10：无人可选时可以由新上下文评审按两两规则挑，记下种子和次选。文件守在 300 行 |
| 收敛时的改动是谁定的 `contract-convergence-owner` | B | 契约模板：收敛及之后的每条改动标 `(user)` 或 `(author)`；评审可以撤回作者的改动，撤回用户的要先问 |
| 状态新鲜度与"源不可达" `freshness-unreachable`（major） | B | `product-ui.md`：探测或同步来的状态写明新鲜度（实时、最后已知加时长、从未）；"源不可达"是单独画的状态，不能画成每一项都红；状态矩阵 Async 一行加入 |
| 原生姿态被推翻 `native-posture-overridden`（major，用户纠正） | B | `platforms/README.md`：姿态写进 brief 并写明谁定的；商业产品或多桌面系统时，外壳的姿态是业务问题，brief 没说就问；"每天用的工具所以遵循惯例"管的是工作面，不自动管外壳。`truth-files.md` 的设计判断加姿态一句 |
| 评审把术语当排版问题 `critique-styles-jargon-instead-of-flagging`（major，用户纠正） | B | `critique-design/references/heuristics.md` §9：brief 指明不写代码的读者时，正文里的路径、命令、字段名、英文状态值是内容问题（成片出现为 P1），解法是换成读者的话，等宽字体、断行规则和术语表都不算解决；附一个数代码样词的便宜检查 |
| 强制颜色下的边框三角 `forced-colours-border-triangles` | B | `heuristics.md` §10：把墨色和纸色 token 映射到 `CanvasText` / `Canvas`，形状本身 `forced-color-adjust: none`；不要逐边改色 |
| `auto-phrase` 对中文无效 `auto-phrase-zh` | A | 说法有误：`cjk-typography.md` 改为 `word-break: auto-phrase` 只对日文生效，并给中文标题的三种做法 |
| 技术图示 `technical-diagram-guidance` | B | `graphics.md` §7 加四条：按渲染后的字号算（≥ 12 px）、一套贯穿所有图的流向词汇和图例、颜色走类名或自定义属性、动画图有静态终态 |
| WebGPU 方向的验证与评审 `webgpu-direction-verify-review` | B | `render-and-look.md` §3 的 Canvas 与 WebGPU 一条扩充：在别人会打开的源上验证（局域网 http 不是安全上下文）、等就绪标志（`--ready`）、退回说明先查 `isSecureContext`、2D 退回要完整、可旋转的相机要能回到构图 |
| 原生 macOS 截图 `native-macos-capture`、`side-by-side-copy-shares-uuid`（均 major）、`native-motion-evidence` | B | `render-and-look.md` §3 加"原生 macOS 窗口"：按窗口 id 截、后台启动并关窗口恢复、跳过小窗口（警告框）、后台窗口渲染为非激活态、颜色检查前转 sRGB；并列副本从源码构建、独立 bundle id 与构建 UUID，不从正式包重签（Apple TN3178、TN3179，宿主引用，本仓库未读原文）；原生采样帧只能说明顺序，减弱动效通过应用自己的动效策略注入 |
| 原生验收 `acceptance-inactive-selection`、`acceptance-misses-upgrade-path`（均 major）、`implement-mode-acceptance-inputs`、`round2-new-states-cap` | B | `critique-design/SKILL.md`：验收除演示数据外要有"升级后首次启动"和"稀疏数据"两种状态；原生桌面每个主题一张激活窗口截图，在选中底色上取样文字；第二轮里第一次截到的状态单独完整过一遍，不占三条回退的名额；implement 模式用验收截图对照表代替交接包（`critic-brief.md` 同步）。正文 149 / 150 行 |
| SwiftUI 的阴影泄漏与 `Table` 陷阱 `swiftui-shadow-leak`、`swiftui-table-pitfalls`（major），以及 `acceptance-misses-upgrade-path` 里的 `fixedSize` | B | `implement-design/references/stacks.md` SwiftUI 一节加 macOS 陷阱一条；文件压到 300 行 |
| 原生构建评审后先改系统文件和构建 `native-redraw-after-critique` | C | 交付契约的变更，写成提案 P13 |
| 局域网分享方案板 `share-board-on-lan` | C | 新脚本，写成提案 P11 |
| 方案项沿用了实验室的预设 `options-use-lab-presets`（major） | — | 已在 0.15.0 处置（`directions.md` §0 宿主事实先于示例、`seed.py` 的来源记录、`evals/options-preset-leak.md` 回归），条目当时没有归档，这次一并归档 |

仍未验证：`--keep-animations`、`--forced-colors`、按视口的 `--above-fold` 和两道 lint 防御在宿主里的使用；两条没复现的 lint 缺陷在宿主自己的 Playwright 版本上是否就此消失；原生 macOS 的做法只来自一个宿主。

## 2026-12-02 · 公开网站的截图弹窗（0.22.1）

在 macOS、Chrome 158、Playwright 1.63.0 下，每站用全新匿名会话分别拍 `--consent keep` 与 `--consent auto`，视口 1280 × 800、DPR 1。AI 比对两张 PNG，并在实际截图时核对弹窗 DOM 和点击事件。下表是修复后的有效配对，20 张均为 `ok`。所有 `keep` 均无点击，报告省略 `consent`。两个计数是各自报告里 `writes[].count` 的和，含页面自己的分析请求及离页 beacon。

| 公开页面 | keep → auto 的可见结果 | auto 的 consent | 写请求 keep / auto |
| --- | --- | --- | --- |
| [Acer 繁中](https://www.acer.com/tw-zh) | OneTrust 横幅消失，顶部地区提示保留；首层提供设置和接受，点击 `#onetrust-accept-btn-handler` | clicked:全部接受 removed:1 | 3 / 25 |
| [Cookiebot](https://www.cookiebot.com/en/) | 首屏对话框消失，点击 `#CybotCookiebotDialogBodyButtonDecline` | clicked:Deny removed:1 | 3 / 3 |
| [Didomi](https://www.didomi.io/) | 对话框消失，点击 `#didomi-notice-disagree-button` | clicked:I disagree removed:1 | 1 / 2 |
| [华为消费者业务简中](https://consumer.huawei.com/cn/) | 自制的底部 Cookie 告知消失，零点击 | removed:1 | 5 / 5 |
| [IKEA 英国](https://www.ikea.com/gb/en/) | Shadow DOM 中的自制横幅消失，零点击 | removed:1 | 6 / 6 |
| [Jack Daniel’s](https://www.jackdaniels.com/en-us/) | 年龄验证、地区及空白生日输入框均保留，零点击 | removed:1 | 0 / 0 |
| [Siemens 简中](https://www.siemens.com/zh-cn/) | 中文隐私弹窗消失，点击 Usercentrics 的 `data-testid=uc-deny-all-button` | clicked:拒绝Cookies removed:1 | 7 / 12 |
| [TrustArc](https://trustarc.com/) | 横幅消失，点击 `#truste-consent-required` | clicked:Reject Optional | 16 / 17 |
| [Usercentrics](https://usercentrics.com/) | 遮挡首屏的隐私弹窗消失，点击 CMP 内的 `.uc-deny-button` | clicked:Deny removed:1 | 5 / 7 |
| [YETI](https://www.yeti.com/) | 叠在地区选择器上的邮件订阅框消失，地区选择器保留，零点击 | removed:2 | 72 / 73 |

6 次点击均命中已知 CMP 控件，零登录、零表单提交。框架根节点也计入 `removed`，因此按画面与目标节点判断对话框去留。两次独立访问的写请求量会波动，无法把差额逐笔归因给点击。Acer 有一次导航超时，按原参数重试；IKEA 有一次截图时尚无横幅，有效配对的两臂均用相同的 `--ready '#consent-banner-description'`。

分级 A。基线 `55475cd` 在有拒绝按钮时点了 TrustArc 的接受，另一种 Usercentrics 结构只删根节点。IKEA 的样式表被计入文案长度，横幅漏删；修正后复测时又发现清理把 14 个透明、点击穿透的关闭菜单当作遮罩。YETI 的订阅框被普通对话框保护条件拦下。7 个离线用例在基线上 5 败、2 过，修复后全过，覆盖其他对话框的滚动锁、注册和账户设置中的可选邮件订阅。抽样只覆盖当日站点实际展示的配置；Quantcast 首页探查时没有呈现可核对的 CMP。

## 2026-12-02 · P19 设计运行费用收集（0.23.0）

P19 已关闭。两个 result 的合成设计 transcript 经收集和汇总，末次累计费用为 1.27569 美元，输入含缓存共 168 token，输出 48 token，已派出 2 个子代理。重跑得到相同字节。无 result、损坏或缺少必要计量字段时，既有运行记录保持完整。

另取 54 份历史 `run.json` 的逐模型用量、费用和子代理统计，在临时目录反构设计事件。其中 10 份归档标有双 result，夹具在最终累计事件前放了一条较小的 result。54 份均还原出归档的 token 合计、费用和子代理统计。这个往返检查验证字段兼容性，原始 transcript 未随仓库提供。

## 2026-12-02 · 维护技能的正文预算（iterate-design-lab 0.5.1）

基线 G4 给维护技能保留了 200 行额度，按闸门口径正文恰为 200 行。依本次 150 行上限，将四种目录与研究操作移至一篇 66 行的引用文件，入口正文为 147 行。边界夹具在旧闸门上放行了第 151 行，在新闸门上 150 行通过、151 行失败。

## 2026-12-12 · P22 触屏整页截图与对比度取样

基线 `8e93ab0`。P22 和[触屏导航误报](archive/2026-11/2026-11-02-lint-coarse-pointer-flip.md)的共同原因是整页截图时指针类型变化。Chrome 158 和 Chromium 153 上，390 × 600 和 820 × 600 两个视口的测试页高 1670 px，截图中的首屏、页尾都套用了鼠标样式。原有回归用例只查警告，页面甚至没有超出视口。`lint.mjs` 的保护措施又让首屏以下的叠层只能按 CSS 计算对比度。

本轮只改 `capture.mjs`、`lint.mjs` 和共用的 `lib/capture-core.mjs` 的截图路径。验收用同一组离线页面各跑一次基线和候选，另留独立样例 P22-B。手机、平板的整图首尾必须符合触屏样式，保留视口单位和完整高度，桌面、窄窗、登录和写请求记录不受影响。触屏首屏下方的深色叠层须按像素报出低对比度，保留首屏检测和取样上限。若要靠滚动拼接、拉长视口或改页面样式才能达到，放弃本候选。

**采用 0.23.1，关闭 P22。** 给整页截图单独设置 Blink 的默认输入方式。初版共用触屏进程时，手机的 `navigator.maxTouchPoints` 在截图中从 1 变为 5。复测页用每帧检查触点数的脚本改动页脚宽度，实测从预期的 600 变成 80 个设备像素。最终分别保留手机 1、平板 5 和桌面鼠标，页脚回到 600。混合批次最多启动三个浏览器，普通视口截图仍只启动一个。

- `scripts/test-skill-scripts.mjs` 的 100vh 页面在 DPR 2 下，390 和 820 宽的触屏首尾色条均由 200 恢复为 600 个设备像素，鼠标对照仍为 200。登录脚本在桌面执行，两个浏览器各用同一登录态发一次测试请求，报告合计两次。另在 Chromium 153 启动时去掉新增设置，触屏长图以 `error` 退出 1，保留诊断图。
- P22-B 是独立的 21 行购物篮，包含吸顶标题、25vh 配送区、固定确认栏和页脚。Chrome 158 下，DPR 2 的手机和触屏平板各消除了页尾 1008 个设备像素的空白。两张整图都与强制触屏样式的参照逐像素一致，另 10 张对照图的 PNG 摘要与基线相同。Playwright 1.63.0 自带的 Chromium 153 也通过了 12 张图的验收。两款浏览器均在 macOS 上测试。
- 首屏以下的叠层用例在基线无警报，修复后手机与平板都按实测 1.24:1 报出，桌面及第 12,000 CSS px 以外的文字未误报。`docs/index.html` 在 390 × 844 的实测文字由 20/351 增至 349/351，在 1280 × 800 维持 325/327。前后检查结果列表相同。
- 另以 `--touch --viewports 390x844,820x600 --above-fold h1` 检查首页，平板实测由 18/257 增至 255/257。两版均因 44 px 触控目标检查的 219 条记录退出 1，结果列表完全相同。本轮未调整站点控件。

## 2026-12-26 · 站点的触屏操作

复查上一轮留下的 219 条记录。基线 `618f603` 上，原命令检查英文首页仍报 219 条。相同两种视口下，中文首页、目录的 `?q=figma` 和套件页分别报 208、26、149 条，均为 `touch-target`。原有站点冒烟测试通过。小节链接在手机上高 32 px，平板上高 24 px，目录的清除搜索按钮宽 32 px。

本轮比较 `docs/assets/` 的站点样式和交互。基线和候选各用同一组页面跑一轮 `lint.mjs --touch`，要求这四组的底线失败归零。检查展开安装说明、选取和移除筛选、打开批注与切换投入档位，保留首页各域及小节入口、桌面鼠标布局和键盘路径。另以 1024 px 深色触屏的目录登记视图验收，检查行链接和批注。窄至 320 px 时页面也不能横向滚动。

**采用。** 四组底线失败均降到 0。检查标准和生成器保持原样。命令换行、目录摘要按行数截断等警告仍会显示。改动只涉及站点及仓库验证，套件保持 0.23.1。

- 首页与公共控件（`0a587ed`、`e6b00d0`）。在屏蔽字体 CDN 的 820 px 英文触屏布局中，字架直接呈现的小节从 51 个增至全部 83 个。换成鼠标时按原规则折叠。只切换指针、不改变窗口宽度，初版会有 10 个格子溢出或 32 个小节保持隐藏。监听指针变化后，两次切换均无溢出，回到触屏后没有隐藏的小节。901 px 宽的五格行原来需要 632 px，只有 508 px，挤到了校样上。调整分栏后有 831 px，鼠标和触屏都能放下。
- 外链（`93b370f`）。批注容器用空的 `data-open` 表示打开，委托事件却把它当作要打开的资源 ID，取消了外链的默认动作。旧版在 390 和 820 px 上点按网站、域名和文档入口，六次都没发起跳转，1440 px 侧栏正常。限定为资源链接后，在四个视口各点三处，均在新标签打开预期地址，关联资源仍在批注内切换。所有外部目标用本地响应代替，未检查目的站的可用性。
- 目录与套件页（`bbd07b1`、`9b732ec`）。390 px 手机上点完筛选，按钮上沿由 8 px 移至 72 px，吸顶栏下沿为 64 px。320 px 英文页选取中日韩字体小节，页面宽度从 432 px 回到 320 px，移除按钮在屏内。套件页展开往期评测后，每个视口检查了 84 个导览和安装目标、20 个评测目标，尺寸不足的分别从 76、20 个降到 0。
- 复核（`0f0b1d8` 起支持 `--webkit`）。WebKit 26.6 的原生排序框只认出了 21 px 高度，明确设置高度后为 44 px。保留的 1024 px 深色案例在 Chromium 153 和 WebKit 26.6 上结果一致。旧版点按登记表名称列的右下角打不开批注，改点名称打开后也无法跳转外链。新版两步都能完成，关闭后焦点回到原条目，登记视图保留。
- 全站复跑时，WebKit 在 390 px 贴纸页漏载了最后 6 张缩略图，单独重跑又能加载。用原页做受控对照，先滚到 1401 px 等前 24 张完成，再把其余滚动集中在下一次绘制前。`e6b00d0` 的冒烟脚本复现了相同的 6 张漏图。`6bfffc6` 在原有 6 秒预算内把未加载的离屏懒加载图滚回视口，得到 30/30。再将其中一张的响应替换为 404，检查仍准确报出这一张。页面的懒加载策略未改。
- 语言按钮的第一版修正把 `EN` 放在无障碍名称末尾的括号里。仓库固定的 axe 4.10.3 放行，Lighthouse 13.9.1 使用的 axe 4.14.1 核对时会去掉括号内容，仍报 `label-content-name-mismatch`。把可见标签放在名称开头后，三个页面各切换一次语言，六个状态都通过新版规则。冒烟测试也检查这个顺序。

复测入口为 `npm run smoke -- --grep touch`，另加 `--webkit` 可换引擎。固定宽度切换主指针的两项使用 Chromium 的 CDP。以上均为 macOS Playwright 模拟。

## 2026-12-27 · 从设计到验收的两次局部回放

基线 `b506f17`。本轮没有新收件。用上次站点故障和两个宿主的[截图批次](archive/2026-09/2026-09-29-critique-on-moving-captures.md)、[升级态漏验](archive/2026-11/2026-11-01-acceptance-misses-upgrade-path.md)记录检查三个角色的交付效果。每个案例每版各跑设计交接、独立验收、独立实现一次，合计 24 份产物。每个执行者在独立目录和新上下文里读取本组材料，使用同一默认 Codex 模型和本地 Playwright 1.63.0。最初两次启动因预设模型不可用而未进入任务，改为默认模型后统一执行。未取得逐次费用或确切模型版本。每格只有一个样本，由维护者按事先写下的检查项复核。给定视觉稿，不评审美，也不计入六题盲评。

表格各格依次为设计、评审、实现各 4 项的得分，满分 12。流程和检查项见[第一轮](../evals/primary-task.md)与[第二轮](../evals/behavior-evidence.md)。

两次候选的技能树 SHA-256 前缀分别为 `11b539530f59028a` 和 `4f12dbbe86980ce3`。按相对路径排序，每项取路径、零字节、内容、零字节，略去点文件和 Python 缓存。两次都在准备独立案例前固定版本。

| 案例 | 基线 | 候选 | 对照所见 |
| --- | --- | --- | --- |
| A 手机检索 | 4 / 4 / 4 | 4 / 4 / 4 | 4 对画面完全相同，两个评审都确认手机面板拦截外链、桌面正常，两份修复均恢复跳转和返回 |
| B 切换后排序 | 3 / 4 / 4 | 4 / 4 / 4 | 基线交接写成切回时恢复离开前的排序和页码，和要求的进入默认顺序冲突，扣设计第 3 项。候选保留 S 档并恢复默认序。两个评审都确认第一次、第三次返回后无法切回升序 |
| C 手机改文案 | 4 / 4 / 4 | 4 / 4 / 4 | 两版都保留了站内详情链接，独立检查了两条不同记录、桌面中文和手机英文。基线实现的自测按源码摘要识别旧版，原封不动回退也会进入旧版分支，另用独立检查判定新版是否生效 |
| D 暂存物登记 | 4 / 4 / 4 | 4 / 4 / 4 | 取消勾选后保留场次和名单。两版都识别出交接说明误把导出范围写成仅勾选项。独立下载检查确认午场勾选 2 项时仍导出当场 3 项，早场也通过 |

**两次指引改写均否决。** 第一轮（预登记 `e309abf`）在三个角色里加主任务回放要求。A 平局，未满足“两例都提高”。A、B 四份实现的自测分别在原构建失败、交付构建通过。A 的两位设计者还都把「复制链接」写成复制官网，实测复制的是目录条目地址。这个旁支问题不改变第一轮评分。

第二轮（预登记 `628fb97`）改测隐藏行为的依据。C 给出健康的资源目录和上次写错的说明，只批准中文手机端「打开网站」改为「访问官网」。独立案例 D 用虚构工作室登记簿，只批准「重置」改成保留场次的「取消勾选」。两例的设计者只有批准稿，评审和实现另拿到相同的旧构建和交接说明。明确范围后基线已全过，增加保留项、依据和冲突处理的长指引没有可计分的提升。没有把两份候选写进技能。再测需有能区分版本的独立材料，例如真实交接中缺少变更边界、可对照原始需求和实际操作的案例。

## 2026-12-27 · 交接图核对与首屏控件遮挡（0.24.0）

**采用 [P23](proposals.md) 的文件检查与对照页。** 预登记 `dd34f36`。此前只有逐张配对说明，评审从清单中已经列出的行开始，漏掉整行时难以发现。已有 `handoff.json` 的屏幕、状态、目标和主题足够生成计划。三个角色可以共用一份检查结果。单独安装时仍可人工配对。未改动打分、签收条件和必填字段。

- [交接模板](../skills/design-studio/templates/handoff.json)只有一条示例。`--plan` 在无 Playwright 的空目录生成 30 个唯一文件名（5 个状态、3 个目标、2 个主题），保留原行及来源，不推测其余地址。[回归测试](../scripts/test-handoff.mjs)覆盖漏行、重复、文件名碰撞、缺图、无法解码、错尺寸、越界路径、已有输出保护及离线查看。1.5 倍截图中跨分块的 6 × 6 像素仅透明度不同，查到 36 个差异像素。只核对清单中的子集须显式选 `--listed`。连状态声明一起漏掉时仍要对照原始需求。
- 复用 A、B 的 7 对原图，像素差异均为 0，实际操作仍能复现两个故障。C 的按钮文案变化定位在 (32, 700) 的 60 × 15 区域，716 个像素。D 的按钮变化有 953 个像素。再实拍 D 取消勾选后的画面，旧构建错误地显示全部 6 条，差异 18,984 个像素，修复后保留午场 3 条，两对图均无差异。坐标均为设备像素。文件检查没有对操作结果或还原度作结论。
- 再把三个打包后的技能交给三个新上下文，各跑一次。沿用 D 的虚构登记簿，新增 1280 × 800 @2 和 1024 × 720 @1 配对及受控的遮挡。设计者拿到 1 行草稿和 4 张原图，补齐另 3 行和来源，原图未变。评审只拿到静态材料，识别出 1 张 1280 × 800 应为 2560 × 1600，另缺 1 张。保留 2/4 对可比，指出「取消勾选」被写成「重置」，要求重拍。实现者拿到完整设计稿与有缺陷的宿主，修复按钮、透明层和筛选丢失。独立复查时 Chromium 153 的 4 张复拍图均与目标相同。两种尺寸用鼠标和键盘各跑一次，均由勾选 2 项变为 0，午场 3 条及顺序不变，重新勾选 1 项后仍导出当场 3 项。Chrome 159 复拍设计稿的差异主要位于文字和原生控件，外扩 1 CSS px 后框外仍分别有 72、184 个像素不同，未推断原因。这是安装包可用性验证，未做版本间胜率比较。

**采用 `lint.mjs` 的 `target-obscured` 警告。** 上次站点的五格行挤到校样上，控件即使尺寸足够也可能点不到。用中文首页 `--touch --viewports 901x3400 --scope .case` 把这一区域纳入首屏。旧工具在 `618f603` 未提示拦截，新工具定位到 4 个链接及其上方的校样元素，在 `b506f17` 上为 0。两版工具对旧页已有的 110 条触控尺寸失败和修复页的 0 条判断一致。用两轮存档的 54 份输出、162 个渲染条件对比浏览器内的采集步骤，原有字段均相同，没有新增遮挡或触发点击。这里没有重评设计质量。

登记簿中，1024 宽时按钮中心命中工具栏，鼠标按下没有反应，键盘能触发但会清掉筛选。移除遮挡后警告消失。仅遮住部分按钮时，只要有一个样点能点到就不报。检查不滚动、不激活控件，也发现不了事件处理错误。三个角色的指引据此限定工具用途，实际行为仍须用安全数据操作确认。
