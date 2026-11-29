// 用完整 NEW LOGO.png（不裁切）生成 logo.png（原样）+ icon.png（整图等比放大到 512，最近邻保像素）
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "..", "assets", "logo");
const py = `
import os, shutil
from PIL import Image
d = r"""${dir}"""
src = os.path.join(d, "NEW LOGO.png")
full = Image.open(src).convert("RGBA")
# 侧栏 / README 用原图
full.save(os.path.join(d, "logo.png"))
# app 图标用整图等比放大到 512（不裁）
big = full.resize((512, 512), Image.NEAREST)
big.save(os.path.join(d, "icon.png"))
for f in ("mark.png",):
    p = os.path.join(d, f)
    if os.path.exists(p): os.remove(p)
print("logo.png", full.size, " icon.png", big.size, "(full logo, no crop)")
`;
const f = path.join(dir, "_gen_logo.py");
fs.writeFileSync(f, py, "utf8");
try {
  console.log(execSync(`python "${f}"`, { encoding: "utf8" }).trim());
} catch (e) {
  console.log("ERR:", e.message);
}
fs.unlinkSync(f);
