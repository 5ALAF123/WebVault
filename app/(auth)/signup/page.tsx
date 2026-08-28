"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AuthShell, FormFieldError } from "@/components/auth/auth-shell";
import { GoogleButton } from "@/components/auth/google-button";
import { GithubButton } from "@/components/auth/github-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { signUpSchema } from "@/lib/validations";
import type { z } from "zod";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { ensureProfileForUser } from "@/lib/profile";

type SignUpValues = z.infer<typeof signUpSchema>;

export default function SignupPage() {
  const { toast } = useToast();
  const [needsConfirmation, setNeedsConfirmation] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: "", password: "", confirm: "" },
  });

  const configured = getSupabaseBrowserClient() !== null;

  async function onSubmit(values: SignUpValues) {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setFormError(null);
    const { data, error: authError } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
      },
    });
    if (authError) {
      setFormError(
        authError.status === 422
          ? "This email is already registered. Try signing in instead."
          : "Could not create your account. Please try again in a moment."
      );
      return;
    }
    if (data.user) {
      await ensureProfileForUser(supabase, data.user);
    }
    if (data.session === null && data.user?.identities?.length === 0) {
      setFormError("This email is already registered. Try signing in instead.");
      return;
    }
    if (data.session) {
      toast({ title: "Welcome to WebVault", description: "Your vault is ready.", variant: "success" });
      window.location.href = "/dashboard";
      return;
    }
    setNeedsConfirmation(true);
  }

  return (
    <AuthShell
      title="Create your vault"
      description="Start organizing everything useful you find online — free."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-accent hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      {!configured ? (
        <p className="rounded-lg border border-amber-500/25 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-300">
          Supabase is not configured yet. Add your project keys to the environment
          variables to enable authentication.
        </p>
      ) : needsConfirmation ? (
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-center">
          <p className="text-sm font-medium text-emerald-300">Check your inbox</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            We sent you a confirmation link. Click it to activate your account and start
            building your vault.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <GoogleButton label="Sign up with Google" />
            <GithubButton label="Sign up with GitHub" />
          </div>
          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />
            <span className="text-[11px] uppercase tracking-wider text-subtle">or</span>
            <span className="h-px flex-1 bg-line" />
          </div>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="mt-1.5"
                {...register("email")}
              />
              <FormFieldError message={errors.email?.message} />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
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
              <Label htmlFor="confirm">Confirm password</Label>
              <Input
                id="confirm"
                type="password"
                autoComplete="new-password"
                placeholder="Repeat your password"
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
              Create account
            </Button>
          </form>
        </>
      )}
    </AuthShell>
  );
}
