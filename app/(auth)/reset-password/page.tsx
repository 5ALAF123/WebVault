"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthShell, FormFieldError } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { resetPasswordSchema } from "@/lib/validations";
import type { z } from "zod";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type ResetValues = z.infer<typeof resetPasswordSchema>;

export default function ResetPasswordPage() {
  const [sessionState, setSessionState] = React.useState<"checking" | "ready" | "missing">("checking");
  const [done, setDone] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirm: "" },
  });

  React.useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    void supabase.auth.getUser().then((result: { data: { user: { id: string } | null } }) => {
      setSessionState(result.data.user ? "ready" : "missing");
    });
  }, []);

  async function onSubmit(values: ResetValues) {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setFormError(null);
    const { error } = await supabase.auth.updateUser({ password: values.password });
    if (error) {
      setFormError("Could not update your password. The link may have expired — request a new one.");
      return;
    }
    setDone(true);
    window.setTimeout(() => {
      window.location.href = "/dashboard";
    }, 1200);
  }

  return (
    <AuthShell
      title="Set a new password"
      description="Choose a strong password for your vault."
      footer={
        <Link href="/login" className="font-medium text-accent hover:underline">
          Back to sign in
        </Link>
      }
    >
      {sessionState === "checking" ? (
        <p className="text-sm text-muted">Verifying your reset link…</p>
      ) : sessionState === "missing" ? (
        <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-4 text-sm leading-relaxed text-amber-300">
          This password reset link is invalid or has expired.{" "}
          <Link href="/forgot-password" className="font-medium underline">
            Request a new one
          </Link>
          .
        </div>
      ) : done ? (
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-center">
          <p className="text-sm font-medium text-emerald-300">Password updated</p>
          <p className="mt-1 text-xs text-muted">Taking you to your vault…</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
          <div>
            <Label htmlFor="password">New password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              className="mt-1.5"
              {...register("password")}
            />
            <FormFieldError message={errors.password?.message} />
          </div>
          <div>
            <Label htmlFor="confirm">Confirm new password</Label>
            <Input
              id="confirm"
              type="password"
              autoComplete="new-password"
              placeholder="Repeat your new password"
              className="mt-1.5"
              {...register("confirm")}
            />
            <FormFieldError message={errors.confirm?.message} />
          </div>
          {formError ? (
            <p role="alert" className="rounded-lg border border-red-500/20 bg-red-500/10 p-2.5 text-xs text-red-400">
              {formError}
            </p>
          ) : null}
          <Button type="submit" variant="primary" loading={isSubmitting} className="w-full">
            Update password
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
