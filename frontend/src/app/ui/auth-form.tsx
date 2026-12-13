"use client";

import { useActionState, useState } from "react";
import { login, register } from "../auth-actions";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const [error, formAction, pending] = useActionState(isRegister ? register : login, null);
  const [email, setEmail] = useState("");

  return (
    <form action={formAction} className="auth-form">
      <div className="form-field">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="admin@example.com"
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>
      <div className="form-field">
        <label htmlFor="password">Kata sandi</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={isRegister ? "new-password" : "current-password"}
          minLength={isRegister ? 12 : undefined}
          maxLength={1024}
          aria-describedby={isRegister ? "password-hint" : undefined}
          required
        />
        {isRegister && <p id="password-hint" className="field-hint">Minimal 12 karakter.</p>}
      </div>
      {error && <p className="message error-message" role="alert">{error}</p>}
      <button type="submit" className="primary-button" disabled={pending}>
        {pending ? "Memproses…" : isRegister ? "Daftar" : "Masuk"}
      </button>
    </form>
  );
}
