"use client";

import { useActionState, useEffect, useId, useRef, useState, type ReactNode } from "react";

type FormDialogProps = {
  title: string;
  submitLabel: string;
  successMessage?: string;
  action: (formData: FormData) => Promise<string | null>;
  iconTrigger?: { label: string; icon: "pencil" | "trash" };
  canSubmit?: boolean;
  children: ReactNode;
};

export function FormDialog({
  title,
  submitLabel,
  successMessage,
  action,
  iconTrigger,
  canSubmit,
  children,
}: FormDialogProps) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const destructive = iconTrigger?.icon === "trash";

  return (
    <>
      <button
        ref={trigger}
        className={iconTrigger ? "secondary-button table-icon-button" : "primary-button"}
        data-destructive={destructive || undefined}
        type="button"
        aria-haspopup="dialog"
        aria-label={iconTrigger?.label}
        title={iconTrigger?.label}
        onClick={() => {
          setSaved(false);
          setOpen(true);
        }}
      >
        {iconTrigger ? (
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {destructive ? (
              <path d="M3 6h18M9 6V3h6v3M5 6l1 14h12l1-14M10 10v6m4-6v6" />
            ) : (
              <path d="m15 5 4 4M4 20l5-1L21 7l-4-4L5 15l-1 5Z" />
            )}
          </svg>
        ) : title}
      </button>
      {open && (
        <DialogForm
          title={title}
          submitLabel={submitLabel}
          action={action}
          canSubmit={canSubmit}
          destructive={destructive}
          onClose={() => {
            setOpen(false);
            trigger.current?.focus();
          }}
          onSaved={() => setSaved(true)}
        >
          {children}
        </DialogForm>
      )}
      {saved && successMessage && (
        <p
          className={iconTrigger ? "table-edit-success" : "message success-message create-dialog-success"}
          role="status"
        >
          {successMessage}
        </p>
      )}
    </>
  );
}

function DialogForm({
  title,
  submitLabel,
  action,
  canSubmit = true,
  destructive,
  children,
  onClose,
  onSaved,
}: Omit<FormDialogProps, "successMessage" | "iconTrigger"> & {
  destructive: boolean;
  onClose: () => void;
  onSaved: () => void;
}) {
  const titleId = useId();
  const descriptionId = destructive ? `${titleId}-description` : undefined;
  const dialog = useRef<HTMLDialogElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);
  const [error, formAction, pending] = useActionState(
    async (_previous: string | null, formData: FormData) => {
      const error = await action(formData);
      if (!error) {
        onSaved();
        dialog.current?.close();
      }
      return error;
    },
    null,
  );

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) {
      element.showModal();
      if (destructive) cancelButton.current?.focus();
    }
  }, [destructive]);

  return (
    <dialog
      ref={dialog}
      className="form-dialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onClose={onClose}
      onCancel={(event) => {
        if (pending) event.preventDefault();
      }}
    >
      <h2 id={titleId}>{title}</h2>
      <form action={formAction} className="form-dialog-fields">
        {destructive ? <div id={descriptionId}>{children}</div> : children}
        {error && <p className="message error-message" role="alert">{error}</p>}
        <div className="module-form-actions">
          <button
            className={destructive ? "danger-button" : "primary-button"}
            type="submit"
            disabled={pending || !canSubmit}
          >
            {pending ? (destructive ? "Menghapus…" : "Menyimpan…") : submitLabel}
          </button>
          <button
            ref={cancelButton}
            className="secondary-button"
            type="button"
            disabled={pending}
            onClick={() => dialog.current?.close()}
          >
            Batal
          </button>
        </div>
      </form>
    </dialog>
  );
}
