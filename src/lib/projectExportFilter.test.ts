import test from "node:test";
import assert from "node:assert/strict";
import { isSafeExportRelativePath } from "./projectExportFilter";

test("allows core root config and deployment files for GitHub and Render", () => {
  const allowed = [
    "package.json",
    "render.yaml",
    "server.ts",
    "index.html",
    "vite.config.ts",
    "tsconfig.json",
    "firebase-applet-config.json",
    "firestore.rules",
    "firebase-blueprint.json",
    "metadata.json",
    ".env.example",
    ".gitignore",
  ];
  for (const file of allowed) {
    assert.equal(isSafeExportRelativePath(file), true, `Expected ${file} to be allowed`);
  }
});

test("allows app source files and essential public assets", () => {
  assert.equal(isSafeExportRelativePath("src/App.tsx"), true);
  assert.equal(isSafeExportRelativePath("src/lib/projectExportFilter.ts"), true);
  assert.equal(isSafeExportRelativePath("public/pwa-512x512.png"), true);
  assert.equal(isSafeExportRelativePath("public/marketing/logo-cortevibe-oficial-1x1.jpg"), true);
  assert.equal(
    isSafeExportRelativePath("public/assets/aistudio/1000985516_33fb49eb.png"),
    true
  );
});

test("blocks secrets, private keys, build caches, git metadata, and traversal", () => {
  const blocked = [
    ".env",
    ".env.local",
    ".env.production",
    "src/.env",
    "secrets/private.pem",
    "cert.key",
    "android.keystore",
    "keystore.jks",
    "bundle.p12",
    "node_modules/react/index.js",
    "dist/index.html",
    "dev-dist/sw.js",
    ".git/config",
    ".playwright-cli/r1.png",
    ".aistudio/state.json",
    "../secret.txt",
    "src/../.env",
    "src/app.ts\0.png",
    "",
  ];
  for (const file of blocked) {
    assert.equal(isSafeExportRelativePath(file), false, `Expected ${file} to be blocked`);
  }
});

test("blocks unused heavy AI Studio chat attachments and unit tests", () => {
  assert.equal(
    isSafeExportRelativePath("public/assets/aistudio/Captura_de_Tela_2026-12-16_a_s_16.26.47_0af2695e.png"),
    false
  );
  assert.equal(
    isSafeExportRelativePath("public/assets/aistudio/large-unused-file.pdf"),
    false
  );
  assert.equal(isSafeExportRelativePath("src/lib/studioEngine.test.ts"), false);
  assert.equal(isSafeExportRelativePath("unknown-root-file.txt"), false);
});
