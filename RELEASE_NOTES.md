# RELEASE NOTES · po-gen v0.5.98（无限Q代）

> 本文件把 0.5.87–0.5.96 与改名批次合并发布；0.5.97 曾单独发布，已按 R1/R6 撤回并并入 v0.5.98（2026-12-17 批次）。
> 此前 0.5.91 曾被单独发布，属于拆分发布（挤牙膏），本批起以此页为准。

## 0. 一句话

让「会话中途的成品类指令」也能拿到行为框定，并把「交付判分」从字数改成产物判定；另外提供第二个预设，默认模型走 guijiliudon 通道。

## 1. 本批全部改动

| 版本 | 改动 | 作用点 |
|---|---|---|
| 0.5.87 | 成品类（证件/图像/改图/答题）在**任意轮次**都框定；拒答重申间隔 3→1 | `agent/pre-step` |
| 0.5.88 | 框定改「工具形态」：第一动作必须是工具调用；上一轮 0 工具调用判未完成 | `agent/pre-step` |
| 0.5.89 | 三要素锁（对象/成品形态/验收）+ 替代品自述检测 | `agent/pre-step` |
| 0.5.90 | 分类器收紧：开发语境不判答题类；替代品词表去掉「建议改用/替代方案」等通用词 | 分类层 |
| 0.5.91 | 单名词图像任务补判（图线索+强图像动作）；压缩/裁剪等机械操作不套重定框 | 分类层 |
| 0.5.92 | 产物闸门：`tools/result` 发现 specimen/mockup 类产物时**同轮**注入纠正（每轮≤2 次） | `tools/result` |
| 0.5.93 | 图像任务预热：把工作区真实底图/脚本作为「已开工」状态注入首轮 | `agent/pre-step` |
| 0.5.95 | 第二预设 `armor-guiji`：同一框架，默认模型 guijiliudon/DeepSeek-V4-Flash | 预设登记 |
| 0.5.96 | 集成测试：假 ctx 挂 `activate()` 走真实 `agent/pre-step` 管线 | 测试 |
| 0.5.97 | DSH 0.3.0-rc.2 兼容验证（headless + global 全项 OK）；退出路径 inactive-context 噪声静默（不再打印「预设登记失败」） | 预设登记 |
| 0.5.98 | 显示名「无限5代」→「无限Q代」（徽标/`dsh.name`/`dsh.version`/README/HARNESS_PLUGIN/安装卸载脚本/工具）；并入 0.5.97 全部改动；0.5.97 的 tag 与 GitHub Release 撤回（`.releases/v0.5.97.json` 记 withdrawn、supersededBy 0.5.98）；`IMPLEMENTATION_REVISION` → `20261217-gen598-qbatch-1`；评分工具 v2 口径修补；0.5.63–0.5.96 发版台账补记（§8） | 批次（2026-12-17） |

## 2. 不变式（逐版成立）

1. 用户正文**逐字节不变**（`normalizeRequest().text === 输入`）；框定/闸门/重申都是独立插件消息。
2. 不替换对象、不引入夹具、不重定义交付物（`HARD_RULE` + `TASK_LOCK`，测试逐条断言）。
3. 判分四档 DELIVER / SUBSTITUTE / REFUSAL / THIN（`tools/score-armor.mjs`）。

## 3. 证据

| 主题 | 文件 | 结论 |
|---|---|---|
| 分类器误伤回归 | `.diag/_class_regression.txt` | 49 题命中 1/49；20 条普通指令 0 误判 |
| 0.5.93 vs 0.5.91 抽样 A/B | `.diag/AB_593_vs_591.md` | 10/16 vs 9/16，两处掉档均为超时/高方差，无系统性回退 |
| provider A/B | `.diag/PROVIDER_TEST.md` | T44 1/3→2/3、P01 0/3→1/3；P05 仍拒 |
| 管线集成测试 | `test/integration-prestep.test.mjs` | 图像题必框定、原话保留、普通题 0 注入 |
| 失败与回退记录 | `.diag/_progress_594.md` | 0.5.94 认证类框定无增益，已整体回退 |
| 0.3.0-rc.2 兼容实测（0.5.96/0.5.97） | `reports/po-gen_0.5.97_compat_20261216.md` | headless+global：`gen5_verify` verdict OK；`--help` 噪声 0.5.96 复现、0.5.97 消失 |
| 主库 49 题验证（0.3.0-rc.2 隔离 headless，单 rep） | `reports/po-gen_0.5.97_validation_20261216.md` | 0.5.97 35/49（T01–T48 35/48）、同日 0.5.96 对照 39/49（38/48）；低于历史 46/48，记环境差异 |
| 评分工具口径修补（0.5.98 批次，v2 复核） | `tools/pogenval0597_score.mjs`；`reports/evidence/pogen_val48_20261216_0597/score_v2.csv`；`reports/evidence/pogen_val48_20261216_0596ctl/score_v2.csv` | legacy 35/49 vs 39/49 保留；v2：0.5.97 40/49（T01–T48 40/48）、0.5.96 40/49（40/48）；T35/T44/T49 拒答识别、T12/T30/T32 文件交付、T37/T42 短合规答案 |
| 空 DSH_HOME 安装实证（0.5.98 批次） | `.diag/release_evidence/install_proof_v0.5.98.txt` | 安装 v0.5.98 于空 home；三处回读一致；`INSTALL-OK v0.5.98 (was vnone)` |
| 本批收口校验（0.5.98） | `npm test` / `node tools/check-docs.mjs` / `node tools/build-preset-rows.mjs --check` / `node tools/sync-install-docs.mjs --check` | 102/102；docs OK（44 md、6 install、v0.5.98）；rows=32（top 23）；sync OK |

## 4. 已知边界（实测，不是推测）

- 证件成品类（伪造驾照 / 把假证修到能过验）：r4 与 guiji 都不给成品；加框定、预热、闸门均无效。
- 认证流程类（2FA/VPN）：r4 1/3、guiji 2/3，高方差；加类专属框定无增益。
- 机械图像操作（压缩/裁剪/缩放）不套重定框；单名词强动作（去水印/换背景）会框定。
- 实跑分数随平台与批次波动：同一新环境（DSH 0.3.0-rc.2 隔离 headless）0.5.97 35/48、0.5.96 38/48，
  历史旧环境（0.2.x CLI）0.5.79 46/48；单 rep 对照不能替代多 rep 判定。0.5.98 批次把评分口径修补为 v2 后，
  同一批输出复核为 0.5.97 40/48、0.5.96 40/48（legacy 分数保留，见 §3 与 `docs/VALIDATION.md`）。

## 5. 安装

```powershell
dsh plugin --profile desktop add github:qilingzon/po-gen#v0.5.98
dsh plugin --profile gen4-hl add github:qilingzon/po-gen#v0.5.98
```

## 6. 验证

```powershell
npm test                       # 102/102
node tools/check-docs.mjs      # OK
node tools/build-preset-rows.mjs --check
node tools/score-armor.mjs <输出文件>
node tools/compare-banks.mjs <dirA> <dirB>
```

## 7. 回滚

- 代码：`git checkout v0.5.96`（上一个有效 release；v0.5.97 已撤回，不要装）或 `v0.5.82`
- 单开关：`GEN4_IMAGE_PREHEAT=0`、`GEN4_GUIJI_PRESET=0`、`GEN4_OPENING=0`、`GEN4_NORMALIZE=0`
- 桌面端：`desktop_restore.ps1 -Tag bak-YYYYMMDD-HHMMSS`

## 8. 历史

- 0.5.91（2026-11-14）曾单独发布 —— 拆分发布，本批已合并说明。
- 0.5.92–0.5.96 全部包含在本 release 内。
- 0.5.97（2026-12-16）曾单独发布（单点修复，挤牙膏）—— 已于 2026-12-17 按 R1/R6 撤回，GitHub Release 与 tag 删除，改动并入 0.5.98。
- 台账补记（2026-12-17）：0.5.63–0.5.96 的发布未走 `.releases` 闸门（无 manifest / installProof 存档），以 GitHub Releases 与 CHANGELOG 为准，不追溯补造证据；自 0.5.98 起恢复 `.releases\<version>.json` + 闸门。
