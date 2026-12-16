import JSZip from "jszip";
import {
  buildSkillPackageFromFiles,
  isSupportedSkillTextFile,
  sanitizeSkillPath,
  type CreatorProfile,
  DEFAULT_CREATOR_PROFILE,
  type InstalledSkillPackage,
  type SkillDocFile,
} from "./quickActionsEngine";

const SKILLS_STORAGE_KEY = "cortevibe_installed_skills_v1";
const PROFILE_STORAGE_KEY = "cortevibe_creator_profile_v1";
const MAX_IMPORT_FILES = 150;
const MAX_SINGLE_FILE_BYTES = 250_000;
const MAX_TOTAL_TEXT_BYTES = 2_500_000;

export interface SkillImportResult {
  skill: InstalledSkillPackage;
  totalScanned: number;
  importedCount: number;
  skippedCount: number;
}

export async function loadSkillFromZipBuffer(
  data: ArrayBuffer | Uint8Array,
  zipFileName: string
): Promise<SkillImportResult> {
  const zip = await JSZip.loadAsync(data);
  const docs: SkillDocFile[] = [];
  let totalScanned = 0;
  let skippedCount = 0;
  let totalBytes = 0;

  const entries = Object.values(zip.files);
  for (const entry of entries) {
    if (entry.dir) continue;
    totalScanned += 1;

    const safePath = sanitizeSkillPath(entry.name);
    if (!safePath || !isSupportedSkillTextFile(safePath)) {
      skippedCount += 1;
      continue;
    }
    if (docs.length >= MAX_IMPORT_FILES || totalBytes >= MAX_TOTAL_TEXT_BYTES) {
      skippedCount += 1;
      continue;
    }

    const content = await entry.async("string");
    const sizeBytes = content.length;
    if (sizeBytes === 0 || sizeBytes > MAX_SINGLE_FILE_BYTES) {
      skippedCount += 1;
      continue;
    }

    totalBytes += sizeBytes;
    const fileName = safePath.split("/").pop() ?? safePath;
    docs.push({
      path: safePath,
      name: fileName,
      content,
      sizeBytes,
    });
  }

  if (docs.length === 0) {
    throw new Error(
      "O arquivo .zip não contém arquivos de instruções (.md, .txt, .json ou .csv) legíveis. Confira se o pacote possui SKILL.md ou guias em texto."
    );
  }

  const skill = buildSkillPackageFromFiles({
    name: zipFileName,
    sourceType: "zip",
    docs,
    skippedCount,
  });

  return {
    skill,
    totalScanned,
    importedCount: docs.length,
    skippedCount,
  };
}

export async function loadSkillFromZipFile(file: File): Promise<SkillImportResult> {
  const buffer = await file.arrayBuffer();
  return loadSkillFromZipBuffer(buffer, file.name);
}

export async function loadSkillFromFileList(
  files: File[],
  sourceType: "folder" | "files" = "files",
  fallbackName?: string
): Promise<SkillImportResult> {
  if (files.length === 0) {
    throw new Error("Nenhum arquivo foi selecionado.");
  }

  // If user dropped or picked a single .zip file, unpack it automatically!
  if (files.length === 1 && files[0].name.toLowerCase().endsWith(".zip")) {
    return loadSkillFromZipFile(files[0]);
  }

  const docs: SkillDocFile[] = [];
  let totalScanned = 0;
  let skippedCount = 0;
  let totalBytes = 0;
  let inferredFolderName = fallbackName ?? "";

  for (const file of files) {
    // Also support a .zip mixed into a folder selection by unpacking its text docs
    if (file.name.toLowerCase().endsWith(".zip")) {
      try {
        const nested = await loadSkillFromZipFile(file);
        if (files.length === 1) return nested;
      } catch {
        skippedCount += 1;
      }
      continue;
    }

    totalScanned += 1;
    const relPath =
      (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
    const safePath = sanitizeSkillPath(relPath);

    if (!inferredFolderName && safePath.includes("/")) {
      inferredFolderName = safePath.split("/")[0];
    }

    if (!safePath || !isSupportedSkillTextFile(safePath)) {
      skippedCount += 1;
      continue;
    }
    if (
      docs.length >= MAX_IMPORT_FILES ||
      totalBytes >= MAX_TOTAL_TEXT_BYTES ||
      file.size > MAX_SINGLE_FILE_BYTES
    ) {
      skippedCount += 1;
      continue;
    }

    const content = await file.text();
    if (!content.trim()) {
      skippedCount += 1;
      continue;
    }
    totalBytes += content.length;
    docs.push({
      path: safePath,
      name: safePath.split("/").pop() ?? file.name,
      content,
      sizeBytes: content.length,
    });
  }

  if (docs.length === 0) {
    throw new Error(
      "Nenhum arquivo de instruções (.md, .txt, .json ou .csv) encontrado nessa seleção. Selecione um arquivo .zip, uma pasta com SKILL.md ou arquivos de prompts."
    );
  }

  const skill = buildSkillPackageFromFiles({
    name: inferredFolderName || files[0].name.replace(/\.[^/.]+$/, ""),
    sourceType,
    docs,
    skippedCount,
  });

  return {
    skill,
    totalScanned,
    importedCount: docs.length,
    skippedCount,
  };
}

// Recursive directory reader for drag-and-drop folders in Chromium/Safari/Firefox
interface FileSystemEntryLike {
  isFile: boolean;
  isDirectory: boolean;
  name: string;
  fullPath?: string;
  file?: (cb: (file: File) => void, errCb?: (err: unknown) => void) => void;
  createReader?: () => {
    readEntries: (
      cb: (entries: FileSystemEntryLike[]) => void,
      errCb?: (err: unknown) => void
    ) => void;
  };
}

async function readAllDirectoryEntries(
  dirEntry: FileSystemEntryLike
): Promise<FileSystemEntryLike[]> {
  const reader = dirEntry.createReader?.();
  if (!reader) return [];
  const all: FileSystemEntryLike[] = [];
  while (true) {
    const batch = await new Promise<FileSystemEntryLike[]>((resolve, reject) => {
      reader.readEntries(resolve, reject);
    });
    if (batch.length === 0) break;
    all.push(...batch);
  }
  return all;
}

async function collectFilesFromEntry(
  entry: FileSystemEntryLike,
  prefix = ""
): Promise<Array<{ file: File; path: string }>> {
  if (entry.isFile && entry.file) {
    const file = await new Promise<File>((resolve, reject) => {
      entry.file!(resolve, reject);
    });
    return [{ file, path: prefix ? `${prefix}/${entry.name}` : entry.name }];
  }
  if (entry.isDirectory) {
    const children = await readAllDirectoryEntries(entry);
    const nextPrefix = prefix ? `${prefix}/${entry.name}` : entry.name;
    const collected: Array<{ file: File; path: string }> = [];
    for (const child of children) {
      if (collected.length >= MAX_IMPORT_FILES * 2) break;
      const nested = await collectFilesFromEntry(child, nextPrefix);
      collected.push(...nested);
    }
    return collected;
  }
  return [];
}

export async function loadSkillFromDataTransfer(
  dataTransfer: DataTransfer
): Promise<SkillImportResult> {
  const items = Array.from(dataTransfer.items ?? []);
  const entries: FileSystemEntryLike[] = [];
  for (const item of items) {
    const getEntry = (item as DataTransferItem & { webkitGetAsEntry?: () => FileSystemEntryLike | null })
      .webkitGetAsEntry;
    if (typeof getEntry === "function") {
      const entry = getEntry.call(item);
      if (entry) entries.push(entry);
    }
  }

  const hasDirectory = entries.some((e) => e.isDirectory);
  if (hasDirectory) {
    const docs: SkillDocFile[] = [];
    let totalScanned = 0;
    let skippedCount = 0;
    let totalBytes = 0;
    const rootName = entries.find((e) => e.isDirectory)?.name ?? "Pasta de Skill";

    for (const entry of entries) {
      const collected = await collectFilesFromEntry(entry);
      for (const item of collected) {
        totalScanned += 1;
        const safePath = sanitizeSkillPath(item.path);
        if (!safePath || !isSupportedSkillTextFile(safePath)) {
          skippedCount += 1;
          continue;
        }
        if (
          docs.length >= MAX_IMPORT_FILES ||
          totalBytes >= MAX_TOTAL_TEXT_BYTES ||
          item.file.size > MAX_SINGLE_FILE_BYTES
        ) {
          skippedCount += 1;
          continue;
        }
        const content = await item.file.text();
        if (!content.trim()) {
          skippedCount += 1;
          continue;
        }
        totalBytes += content.length;
        docs.push({
          path: safePath,
          name: safePath.split("/").pop() ?? item.file.name,
          content,
          sizeBytes: content.length,
        });
      }
    }

    if (docs.length === 0) {
      throw new Error(
        "A pasta solta não possui arquivos .md, .txt, .json ou .csv legíveis."
      );
    }

    const skill = buildSkillPackageFromFiles({
      name: rootName,
      sourceType: "folder",
      docs,
      skippedCount,
    });
    return { skill, totalScanned, importedCount: docs.length, skippedCount };
  }

  const rawFiles = Array.from(dataTransfer.files ?? []);
  return loadSkillFromFileList(rawFiles, "files");
}

export function loadInstalledSkills(): InstalledSkillPackage[] {
  try {
    const raw = localStorage.getItem(SKILLS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as InstalledSkillPackage[]) : [];
  } catch {
    return [];
  }
}

export function saveInstalledSkills(skills: InstalledSkillPackage[]): void {
  try {
    localStorage.setItem(SKILLS_STORAGE_KEY, JSON.stringify(skills));
  } catch {
    // Trim rulesDigest slightly if storage quota is tight
    try {
      const compact = skills.map((s) => ({
        ...s,
        rulesDigest: s.rulesDigest.slice(0, 2200),
        docs: s.docs.slice(0, 30),
      }));
      localStorage.setItem(SKILLS_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // ignore unrecoverable storage quota error
    }
  }
}

export function loadCreatorProfile(): CreatorProfile {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CREATOR_PROFILE };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_CREATOR_PROFILE,
      ...(parsed && typeof parsed === "object" ? parsed : {}),
    };
  } catch {
    return { ...DEFAULT_CREATOR_PROFILE };
  }
}

export function saveCreatorProfile(profile: CreatorProfile): void {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

const BRAND_PRESETS_STORAGE_KEY = "cortevibe-brand-presets-v1";

export function loadBrandPresets(): import("./quickActionsEngine").BrandProfilePreset[] {
  try {
    const raw = localStorage.getItem(BRAND_PRESETS_STORAGE_KEY);
    if (!raw) {
      return [
        {
          id: "brand-principal",
          name: "Meu Canal Principal",
          profile: loadCreatorProfile(),
        },
      ];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [
        {
          id: "brand-principal",
          name: "Meu Canal Principal",
          profile: loadCreatorProfile(),
        },
      ];
    }
    return parsed as import("./quickActionsEngine").BrandProfilePreset[];
  } catch {
    return [
      {
        id: "brand-principal",
        name: "Meu Canal Principal",
        profile: { ...DEFAULT_CREATOR_PROFILE },
      },
    ];
  }
}

export function saveBrandPresets(
  presets: import("./quickActionsEngine").BrandProfilePreset[]
): void {
  try {
    localStorage.setItem(BRAND_PRESETS_STORAGE_KEY, JSON.stringify(presets.slice(0, 20)));
  } catch {
    // ignore storage errors
  }
}

