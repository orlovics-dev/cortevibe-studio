export const EXPORT_ROOT_ALLOWLIST = new Set<string>([
  "package.json",
  "render.yaml",
  "server.ts",
  "index.html",
  "vite.config.ts",
  "tsconfig.json",
  "firebase-applet-config.json",
  "firestore.rules",
  "firebase-blueprint.json",
  "eslint.config.mjs",
  "metadata.json",
  ".env.example",
  ".gitignore",
]);

export const REQUIRED_AISTUDIO_ASSETS = new Set<string>([
  "public/assets/aistudio/1000985516_33fb49eb.png",
]);

/**
 * Pure security filter deciding whether a project-relative POSIX path is safe
 * and necessary to include in the Admin's clean GitHub/Render deployment ZIP.
 * Blocks all secrets (.env*), node_modules, build artifacts, git metadata,
 * path traversal, and unused heavy chat attachments.
 */
export function isSafeExportRelativePath(relPosixPath: string): boolean {
  const clean = relPosixPath.replace(/\\/g, "/").replace(/^\/+/, "");
  if (!clean || clean.includes("..") || clean.includes("\0")) return false;

  const lower = clean.toLowerCase();
  const baseName = lower.split("/").pop() ?? "";

  // Never include real environment secrets, private keys, or lock/cache dirs
  if (
    (baseName === ".env" || baseName.startsWith(".env.")) &&
    baseName !== ".env.example"
  ) {
    return false;
  }
  if (
    lower.endsWith(".pem") ||
    lower.endsWith(".key") ||
    lower.endsWith(".p12") ||
    lower.endsWith(".jks") ||
    lower.endsWith(".keystore")
  ) {
    return false;
  }

  const topSegment = clean.split("/")[0];
  if (
    topSegment === "node_modules" ||
    topSegment === "dist" ||
    topSegment === "dev-dist" ||
    topSegment === ".git" ||
    topSegment === ".playwright-cli" ||
    topSegment === ".aistudio"
  ) {
    return false;
  }

  // Root-level files must be explicitly allowlisted
  if (!clean.includes("/")) {
    return EXPORT_ROOT_ALLOWLIST.has(clean);
  }

  // Only src/ and public/ folders are exported
  if (topSegment === "src") {
    return !lower.endsWith(".test.ts");
  }

  if (topSegment === "public") {
    if (clean.startsWith("public/assets/aistudio/")) {
      return REQUIRED_AISTUDIO_ASSETS.has(clean);
    }
    return true;
  }

  return false;
}
