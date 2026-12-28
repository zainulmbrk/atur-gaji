import { readFileSync, writeFileSync } from "node:fs";

const edit = (file, fn) => writeFileSync(file, fn(readFileSync(file, "utf8")));

edit("prisma/schema.prisma", (s) => {
  if (s.includes("model Goal ")) return s;
  const next = s.replace(/(model User \{[\s\S]*?)\n\}/, "$1\n  goals        Goal[]\n}");
  return next + `
model Goal {
  id       String @id @default(cuid())
  userId   String
  user     User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  name     String
  amount   Int
  deadline String // YYYY-MM
  saved    Int    @default(0)
  @@index([userId])
}
`;
});

edit("components/shell.tsx", (s) => {
  if (s.includes('"/target"')) return s;
  if (!/\[\s*"\/nikah",\s*"[^"]*"/.test(s)) throw new Error("Menu /nikah tidak ditemukan di shell.tsx");
  return s
    .replace(/\[\s*"\/nikah",\s*"[^"]*"/, '["/target", "Target"')
    .replaceAll('active !== "/nikah"', 'active !== "/nikah" && active !== "/target"')
    .replace('active === "/profil"', 'active === "/target"\n                ? "Target"\n                : active === "/profil"');
});
console.log("Selesai.");
