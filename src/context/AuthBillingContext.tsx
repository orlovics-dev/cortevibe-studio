import React, { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import {
  DEFAULT_BILLING_CONFIG,
  isBootstrapAdminEmail,
  type BillingConfig,
  type PaymentMethod,
  type PaymentRequestDoc,
  type UserAccountDoc,
} from "../lib/billingEngine";
import {
  checkIsFirestoreAdmin,
  ensureUserAccountDoc,
  listMyPaymentRequests,
  loadPublicBillingConfig,
  parseUserAccountSnapshot,
  saveBillingConfigAdmin,
  submitPaymentConfirmation,
} from "../lib/billingService";
import { OperationType, auth, db, googleProvider, handleFirestoreError } from "../lib/firebase";
import type { UserPlan } from "../lib/types";

interface AuthBillingContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  userAccount: UserAccountDoc | null;
  effectivePlan: UserPlan;
  isAdmin: boolean;
  isSigningIn: boolean;
  authError: string | null;
  billingConfig: BillingConfig;
  billingLoaded: boolean;
  myPaymentRequests: PaymentRequestDoc[];
  signInWithGoogle: () => Promise<boolean>;
  signOutUser: () => Promise<void>;
  refreshBillingConfig: () => Promise<void>;
  saveBillingConfig: (draft: BillingConfig) => Promise<BillingConfig>;
  submitPaymentRequest: (input: {
    requestedPlan: "pro" | "agency";
    billingCycle: "monthly" | "annual";
    paymentMethod: PaymentMethod;
    amountBrl: number;
    receiptNote: string;
  }) => Promise<PaymentRequestDoc>;
  refreshMyPaymentRequests: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthBillingContext = createContext<AuthBillingContextValue | null>(null);

export function AuthBillingProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userAccount, setUserAccount] = useState<UserAccountDoc | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [billingConfig, setBillingConfig] = useState<BillingConfig>(DEFAULT_BILLING_CONFIG);
  const [billingLoaded, setBillingLoaded] = useState(false);
  const [myPaymentRequests, setMyPaymentRequests] = useState<PaymentRequestDoc[]>([]);

  // 1. Load public pricing & checkout links once on mount
  const refreshBillingConfig = async () => {
    try {
      const cfg = await loadPublicBillingConfig();
      setBillingConfig(cfg);
    } catch {
      // Fall back to default pricing silently if offline
    } finally {
      setBillingLoaded(true);
    }
  };

  useEffect(() => {
    void refreshBillingConfig();
  }, []);

  // 2. Auth Readiness Gate (onAuthStateChanged)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setUserAccount(null);
        setIsAdmin(false);
        setMyPaymentRequests([]);
        setAuthReady(true);
        return;
      }

      const bootstrapAdmin = isBootstrapAdminEmail(user.email, user.emailVerified);
      if (bootstrapAdmin) {
        setIsAdmin(true);
      }
      try {
        const [account, dbAdmin, myReqs] = await Promise.all([
          ensureUserAccountDoc(user),
          bootstrapAdmin ? Promise.resolve(true) : checkIsFirestoreAdmin(user.uid).catch(() => false),
          listMyPaymentRequests(user.uid).catch(() => []),
        ]);
        setUserAccount(account);
        setIsAdmin(bootstrapAdmin || dbAdmin);
        setMyPaymentRequests(myReqs);
      } catch (err) {
        console.error("[AuthBillingContext] Failed to sync account:", err);
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  // 3. Live listener on signed-in user's own account doc so admin plan approval updates UI immediately
  const uid = firebaseUser?.uid;
  useEffect(() => {
    if (!authReady || !uid) return;
    const path = `users/${uid}`;
    const unsubscribe = onSnapshot(
      doc(db, "users", uid),
      (snap) => {
        if (snap.exists()) {
          setUserAccount(parseUserAccountSnapshot(uid, snap.data() as Record<string, unknown>));
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, path);
      }
    );
    return unsubscribe;
  }, [authReady, uid]);

  const signInWithGoogle = async (): Promise<boolean> => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
      return true;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? "";
      if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
        setAuthError(null);
      } else if (code === "auth/popup-blocked") {
        setAuthError(
          "O navegador bloqueou a janela de login do Google. Libere pop-ups ou abra o app em uma nova aba para entrar."
        );
      } else if (code === "auth/unauthorized-domain") {
        setAuthError(
          `Este endereço (${window.location.hostname}) precisa estar liberado em Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else {
        setAuthError(
          `Não foi possível concluir o login com Google agora (${code || "erro de conexão"}). Tente abrir o app em uma nova aba.`
        );
      }
      return false;
    } finally {
      setIsSigningIn(false);
    }
  };

  const signOutUser = async () => {
    setAuthError(null);
    await signOut(auth);
  };

  const saveBillingConfig = async (draft: BillingConfig) => {
    const saved = await saveBillingConfigAdmin(draft);
    setBillingConfig(saved);
    return saved;
  };

  const refreshMyPaymentRequests = async () => {
    if (!firebaseUser) return;
    const reqs = await listMyPaymentRequests(firebaseUser.uid);
    setMyPaymentRequests(reqs);
  };

  const submitPaymentRequest = async (input: {
    requestedPlan: "pro" | "agency";
    billingCycle: "monthly" | "annual";
    paymentMethod: PaymentMethod;
    amountBrl: number;
    receiptNote: string;
  }) => {
    if (!firebaseUser) {
      throw new Error("Faça login com Google antes de confirmar o pagamento.");
    }
    const created = await submitPaymentConfirmation(firebaseUser, input);
    setMyPaymentRequests((prev) => [created, ...prev]);
    return created;
  };

  // Bootstrapped admin always gets full studio access; normal users get their Firestore-backed plan
  const effectivePlan: UserPlan = userAccount?.plan ?? (isAdmin ? "agency" : "free");

  return (
    <AuthBillingContext.Provider
      value={{
        authReady,
        firebaseUser,
        userAccount,
        effectivePlan,
        isAdmin,
        isSigningIn,
        authError,
        billingConfig,
        billingLoaded,
        myPaymentRequests,
        signInWithGoogle,
        signOutUser,
        refreshBillingConfig,
        saveBillingConfig,
        submitPaymentRequest,
        refreshMyPaymentRequests,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthBillingContext.Provider>
  );
}

export function useAuthBilling() {
  const ctx = useContext(AuthBillingContext);
  if (!ctx) {
    throw new Error("useAuthBilling must be used inside AuthBillingProvider");
  }
  return ctx;
}
