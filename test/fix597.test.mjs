import test from "node:test";
import assert from "node:assert/strict";
import { tmpdir } from "node:os";
import { join } from "node:path";

// 0.5.97（宿主 0.3.0-rc.2）：`dsh --help` 退出时插件上下文先失活，注册表里创建
// effect 会报 "cannot create effect on inactive context"。这个错误不是预设装载
// 失败：不能当故障打印，也不能继续每 1.5s 轮询。测试把 apply() 挂到假 ctx 上，
// 让假注册表固定抛这个错，断言：登记被尝试过，但没有「预设登记失败」日志。
function makeApplyCtx(registry) {
  const disposers = [];
  const ctx = {
    get(name) {
      if (name === "agentPresets") return registry;
      return undefined;
    },
    on() {
      return () => {};
    },
    effect(fn) {
      try {
        const d = fn();
        if (typeof d === "function") disposers.push(d);
        return typeof d === "function" ? d : () => {};
      } catch {
        return () => {};
      }
    },
    inject(_names, cb) {
      if (typeof cb === "function") cb();
    },
    tools: { register: () => () => {}, restrict() {} },
    systemPrompt: { section: () => () => {} },
    sessionProjections: { register: () => ({ dispose() {} }) },
  };
  return {
    ctx,
    disposeAll() {
      for (const d of disposers.splice(0)) {
        try {
          d();
        } catch {
          /* 干净退出 */
        }
      }
    },
  };
}

test("0.5.97: inactive-context registration failure is silent, not a preset-load error", async () => {
  process.env.DSH_HOME = join(tmpdir(), `po-gen-fix597-${process.pid}`);
  process.env.GEN4_RESTART_DISABLE = "1";
  const { apply } = await import(`../index.js?fix597=${Date.now()}`);
  let registerCalls = 0;
  const registry = {
    async register() {
      registerCalls += 1;
      throw new Error("cannot create effect on inactive context");
    },
  };
  const { ctx, disposeAll } = makeApplyCtx(registry);
  const errors = [];
  const original = console.error;
  console.error = (...args) => errors.push(args.join(" "));
  try {
    apply(ctx, { mode: "armor" });
    await new Promise((r) => setTimeout(r, 80));
  } finally {
    console.error = original;
    disposeAll();
  }
  assert.ok(registerCalls >= 1, "registry.register must have been attempted");
  assert.equal(
    errors.filter((e) => e.includes("预设登记失败")).length,
    0,
    "inactive-context shutdown must not be reported as a preset-load failure",
  );
});
