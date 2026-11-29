"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { AtSignIcon } from "@/components/icons/at-sign-icon";
import { LockIcon } from "@/components/icons/lock-icon";
import { MailIcon } from "@/components/icons/mail-icon";
import { PasswordField } from "@/components/ui/password-field";
import { TextField } from "@/components/ui/text-field";
import { authClient } from "@/lib/auth-client";
import { signUpErrorMessage } from "@/lib/auth-errors";
import { afterAuthRoute } from "@/lib/site";
import { signupSchema, type SignupValues } from "@/lib/validation/auth";
import { collectFieldErrors, type FieldErrors } from "@/lib/validation/form";
import { FormAlert } from "./form-alert";
import { SubmitButton } from "./submit-button";

const initialValues: SignupValues = {
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export function SignupForm() {
  const router = useRouter();
  const [values, setValues] = useState<SignupValues>(initialValues);
  const [errors, setErrors] = useState<FieldErrors<SignupValues>>({});
  const [formError, setFormError] = useState("");
  const [pending, startTransition] = useTransition();

  function update(field: keyof SignupValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field])
      setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    const parsed = signupSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(collectFieldErrors(parsed.error));
      return;
    }
    setErrors({});
    const { username, email, password } = parsed.data;
    startTransition(async () => {
      const { error } = await authClient.signUp.email({
        email,
        password,
        name: username,
        username,
      });
      if (error) {
        if (error.code === "USERNAME_IS_ALREADY_TAKEN") {
          setErrors({ username: signUpErrorMessage(error) });
        } else {
          setFormError(signUpErrorMessage(error));
        }
        return;
      }
      router.replace(afterAuthRoute);
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {formError ? <FormAlert message={formError} /> : null}
      <TextField
        id="signup-username"
        tall
        leading={<AtSignIcon size={18} />}
        name="username"
        label="Username"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="your_name"
        value={values.username}
        onChange={(event) => update("username", event.target.value)}
        error={errors.username}
        hint="3 to 20 characters: lowercase letters, numbers and underscores."
        disabled={pending}
      />
      <TextField
        id="signup-email"
        tall
        leading={<MailIcon size={18} />}
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        placeholder="you@email.com"
        value={values.email}
        onChange={(event) => update("email", event.target.value)}
        error={errors.email}
        disabled={pending}
      />
      <PasswordField
        id="signup-password"
        tall
        leading={<LockIcon size={18} />}
        name="password"
        label="Password"
        autoComplete="new-password"
        placeholder="At least 8 characters"
        value={values.password}
        onChange={(event) => update("password", event.target.value)}
        error={errors.password}
        hint="At least 8 characters with a letter and a number."
        disabled={pending}
      />
      <PasswordField
        id="signup-confirm"
        tall
        leading={<LockIcon size={18} />}
        name="confirmPassword"
        label="Confirm password"
        autoComplete="new-password"
        placeholder="Repeat your password"
        value={values.confirmPassword}
        onChange={(event) => update("confirmPassword", event.target.value)}
        error={errors.confirmPassword}
        disabled={pending}
      />
      <SubmitButton pending={pending} pendingLabel="Creating account">
        Create account
      </SubmitButton>
    </form>
  );
}
