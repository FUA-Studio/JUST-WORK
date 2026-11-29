// JUST WORK · skill data builder
// Normalizes the compact specs in scripts/skills/*.js into the runtime
// schema and writes assets/skills/*.json, asserting exact counts.
const fs = require('fs');
const path = require('path');

const just = require('./skills/just.js');
const agent = require('./skills/agent.js');
const urgent = require('./skills/urgent.js');

const EXPECT = { 'just-working': 55, agent: 40, urgent: 25 };

function normalize(list, mode) {
  const seen = new Set();
  return list.map((s) => {
    if (!s.id || seen.has(s.id)) throw new Error(`[mode:${mode}] bad/dup skill id: ${s.id}`);
    seen.add(s.id);
    const io = (s.io || []).map(([k, l, t = 'text']) => ({ k, l, t }));
    const tpl = s.tpl || '';
    const rec = {
      id: s.id,
      name: s.n,
      cat: s.c,
      desc: s.d,
      io,
      tpl,
      fn: s.fn || null,
      out: s.out || 'md',
      lang: s.lang || null,
      ext: extFor(s.out),
      mode
    };
    // 真实 SKILL.md：frontmatter + 指令正文。body 用于喂模型（system prompt），
    // skillmd 是带 frontmatter 的完整文件，供界面查看 / 导出。
    rec.body = skillBody(rec);
    rec.skillmd = skillMd(rec);
    return rec;
  });
}

/* 喂给模型的 system 指令（SKILL.md 正文，不含 frontmatter） */
function skillBody(rec) {
  const ioLines = (rec.io || []).filter((f) => f.l).map((f) => `- ${f.l}（字段 ${f.k}）`);
  const sections = [
    `# 角色\n你是「${rec.name}」的资深执行者（分类：${rec.cat}）。`,
    `# 任务\n${rec.desc}\n根据用户输入，直接产出一份可交付的成品。`
  ];
  if (ioLines.length) sections.push(`# 输入字段\n${ioLines.join('\n')}`);
  sections.push(rec.tpl
    ? `# 输出格式（Markdown，照此结构填写）\n${rec.tpl}`
    : '# 输出\n直接输出计算 / 处理结果，不附加解释。');
  const rules = rec.fn
    ? ['- 这是本地纯计算工具，结果由工具直接算出，不依赖模型。']
    : [
        '- 直接给成品，不要开场白、寒暄、免责声明。',
        '- 依据输入填写；输入没有的字段留空或按最常见情况补全并注明假设，不编造数据。',
        '- 用中文，Markdown 小标题与列表保持清晰。'
      ];
  sections.push(`# 规则\n${rules.join('\n')}`);
  return sections.join('\n\n');
}

/* 完整 SKILL.md 文本（带 frontmatter） */
function skillMd(rec) {
  const fm = [`name: ${rec.name}`, `description: ${rec.desc}`];
  if (rec.fn) fm.push(`tool: ${rec.fn}`);
  return `---\n${fm.join('\n')}\n---\n\n${rec.body}\n`;
}

function extFor(out) {
  switch (out) {
    case 'code': return 'code';
    case 'json': return 'json';
    case 'txt': return 'txt';
    case 'md': default: return 'md';
  }
}

const outDir = path.join(__dirname, '..', 'assets', 'skills');
fs.mkdirSync(outDir, { recursive: true });

let total = 0;
for (const [mode, list] of Object.entries({ 'just-working': just, agent, urgent })) {
  const data = normalize(list, mode);
  if (data.length !== EXPECT[mode]) {
    throw new Error(`COUNT MISMATCH for ${mode}: got ${data.length}, expected ${EXPECT[mode]}`);
  }
  const file = path.join(outDir, `${mode}.json`);
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
  total += data.length;
  // category distribution (handy for UI + docs)
  const cats = {};
  data.forEach((s) => { cats[s.cat] = (cats[s.cat] || 0) + 1; });
  console.log(`  ${mode.padEnd(13)} ${data.length} skills  ${JSON.stringify(cats)}`);
}

console.log(`\n  total skills: ${total} (expected ${55 + 40 + 25})`);
console.log('  OK: all counts match. Wrote assets/skills/*.json');
