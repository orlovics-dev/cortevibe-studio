import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  DEFAULT_BILLING_CONFIG,
  isBootstrapAdminEmail,
  sanitizeOptionalHttpsUrl,
  validateBillingConfigDraft,
} from "./src/lib/billingEngine";

const rulesText = fs.readFileSync(path.resolve("firestore.rules"), "utf8");
const blueprint = JSON.parse(fs.readFileSync(path.resolve("firebase-blueprint.json"), "utf8")) as {
  entities: Record<string, { required: string[]; properties: Record<string, unknown> }>;
  firestore: Record<string, unknown>;
};

test("firestore.rules enforces global default-deny catch-all and covers every blueprint collection", () => {
  assert.match(rulesText, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
  for (const colPath of Object.keys(blueprint.firestore)) {
    const baseCollection = colPath.split("/")[1];
    assert.ok(
      rulesText.includes(`match /${baseCollection}/`),
      `Missing match block for blueprint collection /${baseCollection}`
    );
  }
});

test("Dirty Dozen invariants: email spoofing, self-upgrade, PII isolation, shadow fields, and XSS URLs are blocked", () => {
  // 1. Email Spoofing guard requires email_verified == true
  assert.match(rulesText, /function isVerified\(\)\s*\{\s*return isSignedIn\(\) && request\.auth\.token\.email_verified == true;/);
  assert.equal(isBootstrapAdminEmail("orlovics@gmail.com", false), false);
  assert.equal(isBootstrapAdminEmail("orlovics@gmail.com", true), true);
  assert.equal(isBootstrapAdminEmail("attacker@example.com", true), false);

  // 2. Self-upgrade prevention on /users create & update
  assert.match(rulesText, /incoming\(\)\.plan == 'free'/);
  assert.match(rulesText, /incoming\(\)\.plan == existing\(\)\.plan/);

  // 3. PII isolation: /users get restricted to owner or admin, list restricted to admin
  assert.match(rulesText, /allow get: if isSignedIn\(\) && isValidId\(userId\) && \(isOwner\(userId\) \|\| isAdmin\(\)\);/);
  assert.match(rulesText, /allow list: if isSignedIn\(\) && isAdmin\(\);/);

  // 4. Payment request impersonation & self-approval prevented
  assert.match(rulesText, /incoming\(\)\.status == 'pending'/);
  assert.match(rulesText, /exists\(\/databases\/\$\(database\)\/documents\/users\/\$\(request\.auth\.uid\)\)/);
  assert.match(rulesText, /allow list: if isSignedIn\(\) &&\s*\(resource\.data\.userId == request\.auth\.uid \|\| isAdmin\(\)\);/);

  // 5. Shadow field blocking via hasOnly + strict validation blueprint
  assert.ok(rulesText.includes("data.keys().hasOnly(["));
  assert.ok(rulesText.includes("affectedKeys().hasOnly(["));

  // 6. XSS checkout URL blocking
  assert.equal(sanitizeOptionalHttpsUrl("javascript:alert(1)", 500).valid, false);
  assert.equal(sanitizeOptionalHttpsUrl("data:text/html,<script>", 500).valid, false);
  assert.equal(sanitizeOptionalHttpsUrl("http://insecure.example.com", 500).valid, false);
  assert.equal(sanitizeOptionalHttpsUrl("https://buy.stripe.com/test_123", 500).valid, true);

  const badDraft = validateBillingConfigDraft({
    ...DEFAULT_BILLING_CONFIG,
    proMonthlyCheckoutUrl: "javascript:alert(1)",
  });
  assert.equal(badDraft.ok, false);

  // 7. Published CorteVibe buttons: public active read, verified admin-only write
  assert.match(rulesText, /function isValidPublishedButton\(data, buttonId\)/);
  assert.match(rulesText, /allow list: if resource\.data\.active == true \|\| isAdmin\(\);/);
  assert.match(rulesText, /incoming\(\)\.createdBy == request\.auth\.uid/);
});
