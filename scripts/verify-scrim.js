// 离屏验证 scrim 残留 bug 是否修复：开用量 → 关用量 → 检查遮罩是否撤掉
const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");
ipcMain.handle("skills:list", (_e, m) => {
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, "..", "assets", "skills", m + ".json"), "utf8")); }
  catch { return []; }
});
ipcMain.handle("app:info", () => ({ version: "1.0.4", name: "JUST WORK" }));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 1200, height: 800, show: false, webPreferences: { offscreen: true, preload: path.join(__dirname, "..", "preload.js") } });
  await win.webContents.loadFile(path.join(__dirname, "..", "src", "index.html"));
  await sleep(700);
  const out = await win.webContents.executeJavaScript(`(async () => {
    const $ = (s) => document.querySelector(s);
    const wait = (ms) => new Promise(r => setTimeout(r, ms));
    const res = {};
    // 开用量
    $("#usageBtn").click(); await wait(400);
    res.usage_open_scrim = !$("#scrim").hidden;           // 应为 true
    res.usage_open = !$("#usage").hidden;                  // 应为 true
    // 关用量
    $("#usClose").click(); await wait(400);                // 等 220ms 动画 + 余量
    res.usage_closed = $("#usage").hidden;                  // 应为 true
    res.scrim_after_close = !$("#scrim").hidden;           // 应为 false（遮罩已撤）
    // 再开技能库 → 关，也验证
    $("#libraryBtn").click(); await wait(400);
    res.lib_open_scrim = !$("#scrim").hidden;              // 应为 true
    $("#libClose").click(); await wait(400);
    res.scrim_after_lib_close = !$("#scrim").hidden;       // 应为 false
    return JSON.stringify(res);
  })()`);
  console.log("SCRIM-CHECK:", out);
  const ok = (() => { try { const r = JSON.parse(out); return r.usage_open_scrim && r.usage_open && r.usage_closed && !r.scrim_after_close && r.lib_open_scrim && !r.scrim_after_lib_close; } catch { return false; } })();
  console.log(ok ? "PASS: 遮罩随面板关闭正常撤除" : "FAIL: 遮罩仍有残留");
  win.destroy(); app.quit();
});
