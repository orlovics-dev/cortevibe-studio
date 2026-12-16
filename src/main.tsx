import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { FirebaseErrorBoundary } from "./components/FirebaseErrorBoundary";
import { AuthBillingProvider } from "./context/AuthBillingContext";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <FirebaseErrorBoundary>
    <AuthBillingProvider>
      <App />
    </AuthBillingProvider>
  </FirebaseErrorBoundary>
);
