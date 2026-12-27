// Chạy trước khi đưa bản mới lên: node ban/tools/dong-goi.mjs
// Ghi danh sách tệp và mã bản vào sw.js, nhờ đó máy đã cài app biết có bản mới và chạy được khi mất mạng.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
const goc = join(dirname(fileURLToPath(import.meta.url)), '..'), bo = /^(tools|tram)\/|^sw\.js$|\.md$|\.txt$/;
const di = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? di(p) : [relative(goc, p).replaceAll('\\', '/')]; });
const tep = di(goc).filter(f => !bo.test(f) && !f.startsWith('.')).sort(), h = createHash('sha256');
for (const f of tep) h.update(f).update(readFileSync(join(goc, f)));
const ma = 'ban-' + h.digest('hex').slice(0, 10), sw = join(goc, 'sw.js');
const s = readFileSync(sw, 'utf8').replace(/const PB = '[^']*';/, `const PB = '${ma}';`).replace(/const TEP = \[[^\]]*\];/, `const TEP = ${JSON.stringify(['./', ...tep.filter(f => f !== 'index.html').map(f => './' + f)])};`);
writeFileSync(sw, s); console.log(ma, tep.length, 'tệp');
