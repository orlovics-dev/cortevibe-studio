import type { User } from "firebase/auth";
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import {
  DEFAULT_BILLING_CONFIG,
  sanitizeOptionalHttpsUrl,
  validateBillingConfigDraft,
  type BillingConfig,
  type BillingCycle,
  type PaymentMethod,
  type PaymentRequestDoc,
  type PaymentRequestStatus,
  type PlanStatus,
  type UserAccountDoc,
} from "./billingEngine";
import { OperationType, db, handleFirestoreError } from "./firebase";
import type { UserPlan } from "./types";

const BILLING_CONFIG_PATH = "appConfig/billing";

function toTimestampMs(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (value && typeof value === "object" && "seconds" in value) {
    return Number((value as { seconds: number }).seconds) * 1000;
  }
  return Date.now();
}

export function parseBillingConfigSnapshot(data: Record<string, unknown> | undefined): BillingConfig {
  if (!data) return { ...DEFAULT_BILLING_CONFIG };
  return {
    providerName:
      typeof data.providerName === "string" && data.providerName.trim()
        ? data.providerName
        : DEFAULT_BILLING_CONFIG.providerName,
    currency: "BRL",
    proMonthlyPrice:
      typeof data.proMonthlyPrice === "number"
        ? data.proMonthlyPrice
        : DEFAULT_BILLING_CONFIG.proMonthlyPrice,
    proAnnualPrice:
      typeof data.proAnnualPrice === "number"
        ? data.proAnnualPrice
        : DEFAULT_BILLING_CONFIG.proAnnualPrice,
    agencyMonthlyPrice:
      typeof data.agencyMonthlyPrice === "number"
        ? data.agencyMonthlyPrice
        : DEFAULT_BILLING_CONFIG.agencyMonthlyPrice,
    packAddonPrice:
      typeof data.packAddonPrice === "number"
        ? data.packAddonPrice
        : DEFAULT_BILLING_CONFIG.packAddonPrice,
    proMonthlyCheckoutUrl:
      typeof data.proMonthlyCheckoutUrl === "string" ? data.proMonthlyCheckoutUrl : "",
    proAnnualCheckoutUrl:
      typeof data.proAnnualCheckoutUrl === "string" ? data.proAnnualCheckoutUrl : "",
    agencyMonthlyCheckoutUrl:
      typeof data.agencyMonthlyCheckoutUrl === "string" ? data.agencyMonthlyCheckoutUrl : "",
    packAddonCheckoutUrl:
      typeof data.packAddonCheckoutUrl === "string" ? data.packAddonCheckoutUrl : "",
    pixKey: typeof data.pixKey === "string" ? data.pixKey : "",
    pixRecipientName:
      typeof data.pixRecipientName === "string"
        ? data.pixRecipientName
        : DEFAULT_BILLING_CONFIG.pixRecipientName,
    supportWhatsAppUrl:
      typeof data.supportWhatsAppUrl === "string" ? data.supportWhatsAppUrl : "",
    checkoutInstructions:
      typeof data.checkoutInstructions === "string"
        ? data.checkoutInstructions
        : DEFAULT_BILLING_CONFIG.checkoutInstructions,
  };
}

export function parseUserAccountSnapshot(
  uid: string,
  data: Record<string, unknown>
): UserAccountDoc {
  const plan: UserPlan =
    data.plan === "agency" || data.plan === "pro" || data.plan === "free" ? data.plan : "free";
  const planStatus: PlanStatus =
    data.planStatus === "pending_payment" || data.planStatus === "canceled"
      ? data.planStatus
      : "active";
  const billingCycle: BillingCycle =
    data.billingCycle === "monthly" || data.billingCycle === "annual" ? data.billingCycle : "none";
  return {
    uid: typeof data.uid === "string" ? data.uid : uid,
    email: typeof data.email === "string" ? data.email : "",
    displayName: typeof data.displayName === "string" ? data.displayName : "",
    photoURL: typeof data.photoURL === "string" ? data.photoURL : "",
    plan,
    planStatus,
    billingCycle,
    exportsThisMonth: typeof data.exportsThisMonth === "number" ? data.exportsThisMonth : 0,
  };
}

function parsePaymentRequestDoc(id: string, data: Record<string, unknown>): PaymentRequestDoc {
  return {
    id,
    userId: typeof data.userId === "string" ? data.userId : "",
    userEmail: typeof data.userEmail === "string" ? data.userEmail : "",
    userName: typeof data.userName === "string" ? data.userName : "",
    requestedPlan: data.requestedPlan === "agency" ? "agency" : "pro",
    billingCycle: data.billingCycle === "annual" ? "annual" : "monthly",
    paymentMethod:
      data.paymentMethod === "checkout_link" || data.paymentMethod === "card"
        ? data.paymentMethod
        : "pix",
    amountBrl: typeof data.amountBrl === "number" ? data.amountBrl : 0,
    receiptNote: typeof data.receiptNote === "string" ? data.receiptNote : "",
    status:
      data.status === "approved" || data.status === "rejected"
        ? (data.status as PaymentRequestStatus)
        : "pending",
    adminNote: typeof data.adminNote === "string" ? data.adminNote : "",
    createdAtMs: toTimestampMs(data.createdAt),
  };
}

export async function loadPublicBillingConfig(): Promise<BillingConfig> {
  try {
    const snap = await getDoc(doc(db, "appConfig", "billing"));
    if (!snap.exists()) {
      return { ...DEFAULT_BILLING_CONFIG };
    }
    return parseBillingConfigSnapshot(snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, BILLING_CONFIG_PATH);
  }
}

export async function saveBillingConfigAdmin(draft: BillingConfig): Promise<BillingConfig> {
  const validated = validateBillingConfigDraft(draft);
  if (!validated.ok) {
    throw new Error(validated.error);
  }
  const clean = validated.value;
  try {
    await setDoc(doc(db, "appConfig", "billing"), {
      ...clean,
      updatedAt: serverTimestamp(),
    });
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, BILLING_CONFIG_PATH);
  }
}

export async function checkIsFirestoreAdmin(uid: string): Promise<boolean> {
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, "admins", uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function ensureUserAccountDoc(user: User): Promise<UserAccountDoc> {
  const path = `users/${user.uid}`;
  const ref = doc(db, "users", user.uid);
  const safeDisplayName = (user.displayName ?? user.email?.split("@")[0] ?? "Criador")
    .trim()
    .slice(0, 100);
  const checkedPhoto = sanitizeOptionalHttpsUrl(user.photoURL ?? "", 500);
  const safePhotoUrl = checkedPhoto.valid ? checkedPhoto.value : "";

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const payload = {
        uid: user.uid,
        email: (user.email ?? "").trim().slice(0, 160),
        displayName: safeDisplayName,
        photoURL: safePhotoUrl,
        plan: "free" as UserPlan,
        planStatus: "active" as PlanStatus,
        billingCycle: "none" as BillingCycle,
        exportsThisMonth: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(ref, payload);
      return {
        uid: payload.uid,
        email: payload.email,
        displayName: payload.displayName,
        photoURL: payload.photoURL,
        plan: payload.plan,
        planStatus: payload.planStatus,
        billingCycle: payload.billingCycle,
        exportsThisMonth: payload.exportsThisMonth,
      };
    }

    const existing = parseUserAccountSnapshot(user.uid, snap.data() as Record<string, unknown>);
    if (existing.displayName !== safeDisplayName || existing.photoURL !== safePhotoUrl) {
      await updateDoc(ref, {
        displayName: safeDisplayName,
        photoURL: safePhotoUrl,
        updatedAt: serverTimestamp(),
      });
      return {
        ...existing,
        displayName: safeDisplayName,
        photoURL: safePhotoUrl,
      };
    }
    return existing;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitPaymentConfirmation(
  user: User,
  input: {
    requestedPlan: "pro" | "agency";
    billingCycle: "monthly" | "annual";
    paymentMethod: PaymentMethod;
    amountBrl: number;
    receiptNote: string;
  }
): Promise<PaymentRequestDoc> {
  const reqId = `pay_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `paymentRequests/${reqId}`;
  const cleanNote = input.receiptNote.trim().slice(0, 240);
  const safeName = (user.displayName ?? user.email?.split("@")[0] ?? "Cliente")
    .trim()
    .slice(0, 100);
  const safeEmail = (user.email ?? "").trim().slice(0, 160);
  const safeAmount = Math.max(0, Math.min(50000, Math.round(input.amountBrl * 100) / 100));

  try {
    await setDoc(doc(db, "paymentRequests", reqId), {
      userId: user.uid,
      userEmail: safeEmail,
      userName: safeName,
      requestedPlan: input.requestedPlan,
      billingCycle: input.billingCycle,
      paymentMethod: input.paymentMethod,
      amountBrl: safeAmount,
      receiptNote: cleanNote,
      status: "pending",
      adminNote: "",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id: reqId,
      userId: user.uid,
      userEmail: safeEmail,
      userName: safeName,
      requestedPlan: input.requestedPlan,
      billingCycle: input.billingCycle,
      paymentMethod: input.paymentMethod,
      amountBrl: safeAmount,
      receiptNote: cleanNote,
      status: "pending",
      adminNote: "",
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listMyPaymentRequests(uid: string): Promise<PaymentRequestDoc[]> {
  const path = "paymentRequests";
  try {
    const q = query(collection(db, path), where("userId", "==", uid), limit(25));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => parsePaymentRequestDoc(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllPaymentRequestsAdmin(): Promise<PaymentRequestDoc[]> {
  const path = "paymentRequests";
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => parsePaymentRequestDoc(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllUsersAdmin(): Promise<UserAccountDoc[]> {
  const path = "users";
  try {
    const q = query(collection(db, path), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => parseUserAccountSnapshot(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function approvePaymentRequestAndUpgrade(
  req: PaymentRequestDoc,
  adminNote = "Pagamento confirmado pelo administrador."
): Promise<void> {
  const path = `paymentRequests/${req.id}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, "paymentRequests", req.id), {
      status: "approved",
      adminNote: adminNote.trim().slice(0, 240),
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, "users", req.userId), {
      plan: req.requestedPlan,
      planStatus: "active",
      billingCycle: req.billingCycle,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function rejectPaymentRequestAdmin(
  requestId: string,
  adminNote = "Comprovante não localizado. Entre em contato pelo suporte."
): Promise<void> {
  const path = `paymentRequests/${requestId}`;
  try {
    await updateDoc(doc(db, "paymentRequests", requestId), {
      status: "rejected",
      adminNote: adminNote.trim().slice(0, 240),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserPlanAdmin(
  userId: string,
  plan: UserPlan,
  billingCycle: BillingCycle
): Promise<void> {
  const path = `users/${userId}`;
  try {
    await updateDoc(doc(db, "users", userId), {
      plan,
      planStatus: "active",
      billingCycle: plan === "free" ? "none" : billingCycle === "none" ? "monthly" : billingCycle,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
