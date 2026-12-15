// Sao chép kiểu dữ liệu, số liệu gói, dữ liệu mẫu và hàm tiện ích dùng chung từ web (frontend/src) sang mobile/src/shared.
// Chạy lại khi web đổi các file này:  npm run sync-shared
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const from = join(import.meta.dirname, "..", "..", "frontend", "src");
const to = join(import.meta.dirname, "..", "src", "shared");
const files = [
  "types.ts", "config/plans.ts", "state/context.ts",
  "data/documents.ts", "data/news.ts", "data/templates.ts", "data/lawyers.ts", "data/contracts.ts", "data/chat.ts", "data/utilities.ts",
  "lib/format.ts", "lib/summarize.ts", "lib/contract.ts", "lib/lawyers.ts", "lib/reminders.ts", "lib/extract.ts",
];
rmSync(to, { recursive: true, force: true });
for (const f of files) {
  mkdirSync(dirname(join(to, f)), { recursive: true });
  cpSync(join(from, f), join(to, f));
}
writeFileSync(join(to, "README.md"), "Thư mục này được sao chép tự động từ frontend/src bằng `npm run sync-shared`. Đừng sửa tay, hãy sửa ở web rồi chạy lại.\n");
console.log(`Đã đồng bộ ${files.length} file từ web.`);
