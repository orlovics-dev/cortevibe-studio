import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { OperationType, db, handleFirestoreError } from "./firebase";
import type { SkillPromptButton } from "./quickActionsEngine";
import {
  VALID_PUBLISHED_BUTTON_CATEGORIES,
  clampPublishedString,
  inferButtonCategory,
  sanitizePublishedButtonId,
  type PublishedButtonCategory,
  type PublishedCorteVibeButton,
} from "./publishedButtonsHelpers";

export {
  inferButtonCategory,
  sanitizePublishedButtonId,
  type PublishedButtonCategory,
  type PublishedCorteVibeButton,
};

/**
 * Loads all active admin-published buttons for every CorteVibe visitor/customer
 * in a single bounded query (max 50 documents).
 */
export async function loadPublishedButtons(): Promise<PublishedCorteVibeButton[]> {
  const path = "publishedButtons";
  try {
    const q = query(
      collection(db, path),
      where("active", "==", true),
      limit(50)
    );
    const snap = await getDocs(q);
    const buttons: PublishedCorteVibeButton[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() as Record<string, unknown>;
      const rawCat = String(data.category ?? "motion") as PublishedButtonCategory;
      buttons.push({
        id: String(data.id ?? docSnap.id),
        title: String(data.title ?? "Ação CorteVibe"),
        category: VALID_PUBLISHED_BUTTON_CATEGORIES.has(rawCat) ? rawCat : "motion",
        promptText: String(data.promptText ?? ""),
        sourcePack: String(data.sourcePack ?? "CorteVibe"),
        active: data.active !== false,
        createdBy: String(data.createdBy ?? ""),
      });
    });
    return buttons;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
    return [];
  }
}

/**
 * Publishes an array of extracted .zip / folder buttons permanently into Firestore
 * so every CorteVibe customer sees them natively across devices.
 * Requires verified Admin session (orlovics@gmail.com or /admins/{uid}).
 */
export async function publishSkillButtonsToCorteVibe(params: {
  buttons: SkillPromptButton[];
  sourcePack: string;
  adminUid: string;
}): Promise<PublishedCorteVibeButton[]> {
  const { buttons, sourcePack, adminUid } = params;
  const cleanPack = clampPublishedString(sourcePack, 1, 80, "Pacote CorteVibe");
  const published: PublishedCorteVibeButton[] = [];

  for (let i = 0; i < Math.min(buttons.length, 30); i++) {
    const btn = buttons[i];
    const id = sanitizePublishedButtonId(`${cleanPack}-${btn.title}`, i);
    const title = clampPublishedString(btn.title, 2, 80, `Botão ${i + 1}`);
    const promptText = btn.promptText.trim().slice(0, 2400);
    if (promptText.length < 10) continue;
    const category = inferButtonCategory(title, promptText);
    const path = `publishedButtons/${id}`;

    const ref = doc(db, "publishedButtons", id);
    try {
      const existingSnap = await getDoc(ref);
      if (existingSnap.exists()) {
        await updateDoc(ref, {
          title,
          category,
          promptText,
          sourcePack: cleanPack,
          active: true,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          id,
          title,
          category,
          promptText,
          sourcePack: cleanPack,
          active: true,
          createdBy: adminUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      published.push({
        id,
        title,
        category,
        promptText,
        sourcePack: cleanPack,
        active: true,
        createdBy: adminUid,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  return published;
}

/**
 * Creates a single official custom button directly from the CorteVibe UI (Admin only).
 */
export async function createSinglePublishedButton(params: {
  title: string;
  category: PublishedButtonCategory;
  promptText: string;
  sourcePack?: string;
  adminUid: string;
}): Promise<PublishedCorteVibeButton> {
  const title = clampPublishedString(params.title, 2, 80, "Novo botão CorteVibe");
  const promptText = params.promptText.trim().slice(0, 2400);
  if (promptText.length < 10) {
    throw new Error("A instrução do botão precisa ter pelo menos 10 caracteres.");
  }
  const sourcePack = clampPublishedString(params.sourcePack || "CorteVibe Oficial", 1, 80, "CorteVibe Oficial");
  const category = VALID_PUBLISHED_BUTTON_CATEGORIES.has(params.category) ? params.category : "motion";
  const id = sanitizePublishedButtonId(`cv-${title}-${Date.now().toString(36)}`);
  const path = `publishedButtons/${id}`;

  try {
    await setDoc(doc(db, "publishedButtons", id), {
      id,
      title,
      category,
      promptText,
      sourcePack,
      active: true,
      createdBy: params.adminUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id,
      title,
      category,
      promptText,
      sourcePack,
      active: true,
      createdBy: params.adminUid,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
    throw err;
  }
}

/**
 * Deletes an admin-published CorteVibe button permanently from Firestore.
 */
export async function deletePublishedButton(buttonId: string): Promise<void> {
  const path = `publishedButtons/${buttonId}`;
  try {
    await deleteDoc(doc(db, "publishedButtons", buttonId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
