import { lazy, Suspense, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Mail,
  ShieldAlert,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { authAPI } from "../services/api";

const ConfirmDialog = lazy(() => import("./ConfirmDialog"));

const getErrorMessage = (error, fallback) =>
  error.response?.data?.error || fallback;

function Feedback({ error, success }) {
  if (error) {
    return (
      <p role="alert" className="flex items-start gap-2 text-sm text-red-700">
        <AlertCircle size={18} aria-hidden="true" className="shrink-0" />
        <span>{error}</span>
      </p>
    );
  }

  if (success) {
    return (
      <p role="status" className="flex items-start gap-2 text-sm text-green-700">
        <CheckCircle2 size={18} aria-hidden="true" className="shrink-0" />
        <span>{success}</span>
      </p>
    );
  }

  return null;
}

function Field({ id, label, type = "text", value, onChange, autoComplete }) {
  return (
    <label htmlFor={id} className="block text-sm font-medium text-gray-700">
      {label}
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        required
        className="mt-1.5 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
      />
    </label>
  );
}

export default function AccountSettings({ user, onUserUpdated, onAccountDeleted }) {
  const { updateRefreshToken } = useAuth();
  const [account, setAccount] = useState(user);
  const [loadingAccount, setLoadingAccount] = useState(true);
  const [accountError, setAccountError] = useState("");

  const [email, setEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [emailSuccess, setEmailSuccess] = useState("");
  const [savingEmail, setSavingEmail] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    let active = true;

    authAPI
      .getAccount()
      .then(({ data }) => {
        if (!active) return;
        setAccount(data);
        onUserUpdated(data);
      })
      .catch((error) => {
        if (!active) return;
        setAccountError(
          getErrorMessage(error, "Could not load your account details."),
        );
      })
      .finally(() => {
        if (active) setLoadingAccount(false);
      });

    return () => {
      active = false;
    };
  }, [onUserUpdated]);

  const handleUpdateEmail = async (event) => {
    event.preventDefault();
    setEmailError("");
    setEmailSuccess("");
    setSavingEmail(true);

    try {
      const { data } = await authAPI.updateEmail(email, emailPassword);
      setAccount((previous) => ({ ...previous, ...data.user }));
      onUserUpdated({ ...account, ...data.user });
      setEmail("");
      setEmailPassword("");
      setEmailSuccess("Email address updated.");
    } catch (error) {
      setEmailError(getErrorMessage(error, "Could not update your email."));
    } finally {
      setSavingEmail(false);
    }
  };

  const handleUpdatePassword = async (event) => {
    event.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (newPassword !== confirmPassword) {
      setPasswordError("The new passwords do not match.");
      return;
    }

    setSavingPassword(true);
    try {
      const { data } = await authAPI.updatePassword(
        currentPassword,
        newPassword,
      );
      updateRefreshToken(data.refreshToken);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSuccess(
        "Password updated. Other sessions must sign in again within 15 minutes.",
      );
    } catch (error) {
      setPasswordError(
        getErrorMessage(error, "Could not update your password."),
      );
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deletingAccount) return;
    setDeleteError("");
    setDeletingAccount(true);

    try {
      await authAPI.deleteAccount(deletePassword);
      onAccountDeleted();
    } catch (error) {
      setDeleteError(
        getErrorMessage(error, "Could not delete your account and saved data."),
      );
      setShowDeleteConfirm(false);
      setDeletingAccount(false);
    }
  };

  return (
    <>
      <section className="mx-auto w-full max-w-3xl space-y-6">
        <header className="border-b border-gray-200 pb-5">
          <h2 className="text-2xl font-semibold text-gray-900">Your account</h2>
          <p className="mt-1 text-sm text-gray-600">
            Manage the details and sign-in information for your reading list.
          </p>
        </header>

        {accountError && (
          <div
            role="alert"
            className="flex items-start justify-between gap-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <span>{accountError}</span>
            <button
              type="button"
              onClick={() => {
                setAccountError("");
                setLoadingAccount(true);
                authAPI
                  .getAccount()
                  .then(({ data }) => {
                    setAccount(data);
                    onUserUpdated(data);
                  })
                  .catch((error) =>
                    setAccountError(
                      getErrorMessage(
                        error,
                        "Could not load your account details.",
                      ),
                    ),
                  )
                  .finally(() => setLoadingAccount(false));
              }}
              className="shrink-0 font-medium underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        )}

        <section
          aria-labelledby="account-email-heading"
          className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="mb-5 flex items-start gap-3">
            <Mail
              size={20}
              aria-hidden="true"
              className="mt-0.5 text-blue-600"
            />
            <div>
              <h3
                id="account-email-heading"
                className="font-semibold text-gray-900"
              >
                Email address
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                Currently using{" "}
                {loadingAccount ? (
                  <span role="status" className="text-gray-500">
                    Loading account…
                  </span>
                ) : (
                  <span className="font-medium text-gray-800">
                    {account?.email || user?.email}
                  </span>
                )}
              </p>
            </div>
          </div>

          <form onSubmit={handleUpdateEmail} className="space-y-4">
            <Field
              id="new-email"
              label="New email address"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
            />
            <Field
              id="email-current-password"
              label="Current password"
              type="password"
              value={emailPassword}
              onChange={(event) => setEmailPassword(event.target.value)}
              autoComplete="current-password"
            />
            <Feedback error={emailError} success={emailSuccess} />
            <button
              type="submit"
              disabled={savingEmail || !email || !emailPassword}
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {savingEmail ? "Saving…" : "Update email"}
            </button>
          </form>
        </section>

        <section
          aria-labelledby="account-password-heading"
          className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="mb-5 flex items-start gap-3">
            <KeyRound
              size={20}
              aria-hidden="true"
              className="mt-0.5 text-blue-600"
            />
            <div>
              <h3
                id="account-password-heading"
                className="font-semibold text-gray-900"
              >
                Password
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                Use a strong password you don’t use elsewhere. Other sessions
                will need to sign in again within 15 minutes.
              </p>
            </div>
          </div>

          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <Field
              id="current-password"
              label="Current password"
              type="password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              autoComplete="current-password"
            />
            <Field
              id="new-password"
              label="New password"
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              autoComplete="new-password"
            />
            <p className="-mt-2 text-xs text-gray-500">
              At least 8 characters, including an uppercase letter, a number,
              and a special character.
            </p>
            <Field
              id="confirm-new-password"
              label="Confirm new password"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
            />
            <Feedback error={passwordError} success={passwordSuccess} />
            <button
              type="submit"
              disabled={
                savingPassword ||
                !currentPassword ||
                !newPassword ||
                !confirmPassword
              }
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {savingPassword ? "Saving…" : "Update password"}
            </button>
          </form>
        </section>

        <section
          aria-labelledby="delete-account-heading"
          className="rounded-xl border border-red-200 bg-white p-5 sm:p-6"
        >
          <div className="mb-5 flex items-start gap-3">
            <ShieldAlert
              size={20}
              aria-hidden="true"
              className="mt-0.5 text-red-600"
            />
            <div>
              <h3
                id="delete-account-heading"
                className="font-semibold text-gray-900"
              >
                Delete account
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-gray-600">
                Permanently delete your account and all saved articles and
                categories. This cannot be undone.
              </p>
            </div>
          </div>
          <div className="space-y-4">
            <Field
              id="delete-current-password"
              label="Current password"
              type="password"
              value={deletePassword}
              onChange={(event) => setDeletePassword(event.target.value)}
              autoComplete="current-password"
            />
            <Feedback error={deleteError} />
            <button
              type="button"
              disabled={!deletePassword || deletingAccount}
              onClick={() => setShowDeleteConfirm(true)}
              className="rounded-lg border border-red-300 px-4 py-2.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Delete account and data
            </button>
          </div>
        </section>
      </section>

      {showDeleteConfirm && (
        <Suspense fallback={null}>
          <ConfirmDialog
            isOpen={showDeleteConfirm}
            onCancel={() => setShowDeleteConfirm(false)}
            onConfirm={handleDeleteAccount}
            title="Delete your account?"
            message="Your account, saved articles, and categories will be permanently deleted. You will be signed out, and this action cannot be undone."
            confirmText={deletingAccount ? "Deleting…" : "Delete account"}
          />
        </Suspense>
      )}
    </>
  );
}
