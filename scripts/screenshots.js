// JUST WORK · README 界面截图（离屏渲染，不弹任何可见窗口）
//   运行：npx electron scripts/screenshots.js
//   输出：docs/screenshots/*.png
const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");

// 复刻 main.js 的读技能 / 版本处理器，让技能库与快捷 chips 能渲染
ipcMain.handle("skills:list", (_e, mode) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, "..", "assets", "skills", mode + ".json"), "utf8"));
  } catch {
    return [];
  }
});
ipcMain.handle("app:info", () => ({ version: "1.0.3", name: "JUST WORK", studio: "FUA Studio" }));

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "docs", "screenshots");
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// 造一份近 45 天的用量数据 + 限额，让柱状图有东西可画
const usageSeed = (() => {
  const o = {};
  const now = new Date();
  for (let i = 0; i < 45; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    const total = Math.round((0.2 + Math.random() * 1.6) * 40000);
    o[k] = { total, prompt: Math.round(total * 0.7), completion: Math.round(total * 0.3), byModel: {} };
  }
  return o;
})();
const seedJs = `localStorage.setItem('jw.tokenUsage', ${JSON.stringify(JSON.stringify(usageSeed))}); localStorage.setItem('jw.dailyLimit','200000'); true;`;

async function main() {
  await app.whenReady();
  const win = new BrowserWindow({
    width: 1360,
    height: 880,
    show: false,
    webPreferences: { offscreen: true, preload: path.join(ROOT, "preload.js") }
  });
  await win.webContents.loadFile(path.join(ROOT, "src", "index.html"));
  await sleep(800);

  const cap = async (file, driver) => {
    await win.webContents.executeJavaScript(driver);
    await sleep(550);
    const img = await win.webContents.capturePage();
    fs.writeFileSync(path.join(OUT, file), img.toPNG());
    console.log("  shot", file);
  };

  await cap("just-working.png", `document.querySelector('[data-mode="just-working"]').click(); true`);
  await cap("agent.png", `document.querySelector('[data-mode="agent"]').click(); true`);
  await cap("urgent.png", `document.querySelector('[data-mode="urgent"]').click(); true`);
  await cap("library.png", `document.querySelector('#libraryBtn').click(); true`);
  await cap("usage.png",
    `if(!document.querySelector('#library').hidden) document.querySelector('#libClose').click(); ` +
    seedJs + `document.querySelector('#usageBtn').click(); true`);

  console.log("  done → " + OUT);
  win.destroy();
  app.quit();
}
main();
