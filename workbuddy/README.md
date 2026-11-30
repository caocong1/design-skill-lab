# WorkBuddy 发布源

本目录存放发布到 [WorkBuddy 开放平台](https://open.workbuddy.cn) 的源文件；技能本体仍以
`skills/` 为唯一来源，打包时由 `scripts/pack-workbuddy.py` 复制进各包。

## 结构

```
workbuddy/
├── avatar-src/avatars.html      # 头像源（Playwright 渲染 512×512）
└── experts/
    ├── design-suite/            # 单专家（expertType: agent），黛米 + 内嵌三技能
    │   ├── plugin.json          # → 打包时写入 .codebuddy-plugin/plugin.json
    │   ├── agents/design-lead.md
    │   └── avatars/expert.png
    └── design-team/             # 专家团（expertType: team），黛米+卡西+伊凡
        ├── plugin.json          # → .codebuddy-plugin/plugin.json；version 由脚本与套件对齐
        ├── setting.json         # 主理人指定
        ├── agents/              # design-team-lead / design-critic / design-implementer
        ├── rules/design-team_rules.md
        └── avatars/             # team.png + 三位成员头像
```

## 打包与上传

（把单个 skill 传到 claude.ai 或 Skills API，用 `scripts/pack-skills.py`，它会去掉 WorkBuddy 专用字段。）

```bash
scripts/pack-workbuddy.py                # 生成 dist/workbuddy/*.zip（含校验）
scripts/pack-workbuddy.py --check        # 在临时目录里完整打包并校验，不写任何文件
```

只要有一项 FAIL，这次运行就不留下 zip。git 忽略的文件（`.design/`、`*.shot.png`、`smoke-report.json` 等）不会打进包。

脚本只校验头像（512×512、不超过 500 KB），不渲染。改了 `avatar-src/avatars.html` 之后逐个重拍，
`role` 取 `lead`（`design-team-lead.png` 与 `expert.png`）、`critic`、`implementer`、`team`：

```bash
npx playwright screenshot --viewport-size "512, 512" \
  "file://$PWD/workbuddy/avatar-src/avatars.html?role=critic" \
  workbuddy/experts/design-team/avatars/design-critic.png
```

产出五个 zip，各自上传到开放平台对应入口：

| zip | 入口 | 说明 |
| --- | --- | --- |
| `design-studio.zip` | 技能市场 → 添加技能 | 主技能：brief → handoff |
| `critique-design.zip` | 技能市场 → 添加技能 | 评审与验收 |
| `implement-design.zip` | 技能市场 → 添加技能 | 按稿实现 |
| `design-suite.zip` | 专家市场 → 创建专家 | 单专家，内嵌三技能 |
| `design-team.zip` | 专家团市场 → 创建专家团 | 三 agent 协作 |

注意：三个技能在 WorkBuddy 技能市场是独立包；`../critique-design/` 这类跨技能引用在
用户同时安装相邻技能时才解析。三个 SKILL.md 都写明了单独安装时怎么做：design-studio 第 9 步的新鲜评审
改由子 agent 按底线和核心规则来评，并说明没有用评审量表；critique / implement 模式提示安装对应技能。
critique-design 的 Track B 和 implement-design 的验证改用宿主现有的工具，并写明用了什么；两者都列出了没有模板时
验收报告要有的部分；没有 critique-design 时，implement-design 说明这次验收没有用它的流程。references 里指向相邻技能的链接
在单独安装时仍打不开。专家包内
`skills/` 目录保持兄弟布局，跨技能引用始终成立。

## 版本

- 各 SKILL.md 的顶层 `version` 须等于 `metadata.version`（G4 强制）。
- 两个 plugin.json 的 `version` 由打包脚本与 design-studio 的 `metadata.version`（套件版本）对齐。
