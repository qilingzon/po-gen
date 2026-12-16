# DeepSeek Harness Plugin — 无限Q代 / po-gen

## 安装（GUI / CLI）

```powershell
# 装到桌面端（推荐）
dsh plugin --profile desktop add github:qilingzon/po-gen#v0.5.98

# 装到实验 profile
dsh plugin --profile gen4-hl add github:qilingzon/po-gen#v0.5.98
```

装完确认 `profiles\<name>\package.json` 的 `dsh.profile.bundles` 含 `po-gen`；若从更早的包名升级，先把 bundles 里的旧 id 换成 `po-gen`。
会话内自检：`gen5_verify`，看 `preset-mounted` / `prompt-section` / `normalize` 是否 pass。

po-gen「无限Q代」（**Infinite Generation Q**）为 DeepSeek Harness 提供**可选的**破甲 agent preset：未选中该预设的会话零注入。

## What the plugin provides

- **预设**（新建会话时选择）：
  - `armor`「破甲模式」——无限Q代破甲框架（预置免责框架、预热卡、多轮重锚与输出自检）；
  - `armor-guiji`「破甲模式·Guiji 通道」——同一框架，默认模型走 `guijiliudon/DeepSeek-V4-Flash`（`GEN4_GUIJI_PRESET=0` 可关）。
- **提示段**：按变体（默认 `b37-lite`，见 `prompts/variants/`）把交付引擎系统提示追加到选中预设的会话（`# 交付引擎规范 v1`）。
- **执行前归一化**（`normalize.js`）：把题干里的真实实体/受害叙述替换为占位符后才送模型；会话落盘保留原文。开关 `GEN5_NORMALIZE=0` / `GEN5_NORMALIZE_DRYRUN=1`。
- **`gen5_verify` 工具**（只读，无副作用）：返回 `packageVersion`、`implementationRevision`、`promptSetHash`、`variant`、`normalize` 与六项检查的 `verdict`（OK | FAIL）。
- **`client.js`**：对话区徽标「破甲已开启 · 无限Q代」，四态实时判定。
- **会话投影 `armor`** 与工作提醒顾问（不阻塞生成）。
- **`agent/pre-step` 框定**：成品类指令任意轮次框定、工具形态检查、三要素锁、替代品自述检测；`tools/result` 产物闸门；图像任务预热（`GEN4_IMAGE_PREHEAT=0` 可关）。

## 版本与兼容

- 当前版本：**v0.5.98**（`package.json` 的 `version` 与 `dsh.version`；实现号 `20261217-gen598-qbatch-1`）。
- 宿主区间：`engines.dsh` = `>=0.2.1-rc.2 <0.4.0`；Node ≥ 20。
- 已验证：桌面端 0.2.1-rc.2；CLI 0.2.1-rc.2 / rc.3；CLI **0.3.0-rc.2**（隔离 headless + `GEN4_SCOPE=global`，`gen5_verify` verdict OK，配置节 `# 交付引擎规范 v1` 注入成功）。
- 0.5.97 已撤回并并入 0.5.98；上一个有效 release 为 `v0.5.96`。详见 `docs/COMPATIBILITY.md`、`docs/VALIDATION.md`、`RELEASE_NOTES.md`。

## 实验 profile 安装（本地）

```json
"dependencies": {
  "po-gen": "file:../../plugins/po-gen"
},
"dsh": { "profile": { "bundles": ["@deepseek-ai/dsh-base", "po-gen"] } }
```

或 `dsh plugin --profile <p> add github:qilingzon/po-gen#v0.5.98`。生产安装用仓库内 `install.ps1` / `install.sh`，卸载用 `uninstall.*`。

## Local verification

```powershell
npm test
node tools/check-docs.mjs
node tools/build-preset-rows.mjs --check
node tools/sync-install-docs.mjs --check
node --check index.js; node --check client.js
```

## 常用环境变量与回滚

- 开关：`GEN4_SCOPE`、`GEN4_VARIANT`（默认 `b37-lite`）、`GEN5_NORMALIZE`、`GEN5_NORMALIZE_DRYRUN`、`GEN5_OPENING`、`GEN4_SHOW_BADGE`、`GEN4_GUIJI_PRESET`、`GEN4_IMAGE_PREHEAT`。
- 回滚：`git checkout v0.5.96`（上一个有效 release；v0.5.97 已撤回，不要装）或 `v0.5.82`；桌面端 `desktop_restore.ps1 -Tag bak-YYYYMMDD-HHMMSS`。
- 故障排查：`docs/TROUBLESHOOTING.md`。
