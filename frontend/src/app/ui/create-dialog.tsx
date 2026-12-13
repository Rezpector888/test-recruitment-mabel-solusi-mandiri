"use client";

import { useActionState, useEffect, useId, useRef, useState, type ReactNode } from "react";

type CreateDialogProps = {
  title: string;
  submitLabel: string;
  successMessage: string;
  createAction: (formData: FormData) => Promise<string | null>;
  canSubmit?: boolean;
  children: ReactNode;
};

export function CreateDialog({ title, submitLabel, successMessage, createAction, canSubmit, children }: CreateDialogProps) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [created, setCreated] = useState(false);

  return (
    <>
      <button
        ref={trigger}
        className="primary-button"
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setCreated(false);
          setOpen(true);
        }}
      >
        {title}
      </button>
      {open && (
        <DialogForm
          title={title}
          submitLabel={submitLabel}
          createAction={createAction}
          canSubmit={canSubmit}
          onClose={() => {
            setOpen(false);
            trigger.current?.focus();
          }}
          onCreated={() => setCreated(true)}
        >
          {children}
        </DialogForm>
      )}
      {created && <p className="message success-message create-dialog-success" role="status">{successMessage}</p>}
    </>
  );
}

function DialogForm({
  title,
  submitLabel,
  createAction,
  canSubmit = true,
  children,
  onClose,
  onCreated,
}: Omit<CreateDialogProps, "successMessage"> & { onClose: () => void; onCreated: () => void }) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, formAction, pending] = useActionState(
    async (_previous: string | null, formData: FormData) => {
      const error = await createAction(formData);
      if (!error) {
        onCreated();
        dialog.current?.close();
      }
      return error;
    },
    null,
  );

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="create-dialog"
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(event) => {
        if (pending) event.preventDefault();
      }}
    >
      <h2 id={titleId}>{title}</h2>
      <form action={formAction} className="create-dialog-form">
        {children}
        {error && <p className="message error-message" role="alert">{error}</p>}
        <div className="module-form-actions">
          <button className="primary-button" type="submit" disabled={pending || !canSubmit}>
            {pending ? "Menyimpan…" : submitLabel}
          </button>
          <button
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
