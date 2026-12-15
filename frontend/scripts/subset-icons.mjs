// Tạo font Material Symbols Rounded rút gọn chỉ gồm icon đang dùng trong src/.
// Chạy: npm run icons   (cần mạng, tải từ Google Fonts một lần rồi lưu vào src/assets/fonts)
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const IGNORE = new Set(["booking", "free", "lawyer", "method", "page", "paying", "role", "user"]);
const names = new Set();
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(f)) scan(readFileSync(p, "utf8"));
  }
};
const scan = (t) => {
  for (const m of t.matchAll(/(?:name|icon)\s*[=:]\s*\{?([^}\n]*)/g)) for (const x of m[1].matchAll(/"([a-z][a-z0-9_]*)"/g)) names.add(x[1]);
  for (const m of t.matchAll(/(?:icons|Record<[^>]*>)[^\n]*=\s*\{([^}]*)\}/g)) for (const x of m[1].matchAll(/"([a-z][a-z0-9_]*)"/g)) names.add(x[1]);
};
walk("src");
const list = [...names].filter((n) => !IGNORE.has(n)).sort();
const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@24,400,0..1,0&icon_names=${list.join(",")}`, {
  headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0 Safari/537.36" },
})).text();
const url = css.match(/url\((https:[^)]+)\)/)?.[1];
if (!url) throw new Error("Không lấy được URL font");
writeFileSync("src/assets/fonts/material-symbols-rounded-subset.woff2", Buffer.from(await (await fetch(url)).arrayBuffer()));
console.log(`Đã tạo font rút gọn với ${list.length} icon.`);
