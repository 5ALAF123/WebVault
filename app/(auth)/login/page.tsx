"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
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
import { signInSchema } from "@/lib/validations";
import type { z } from "zod";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type SignInValues = z.infer<typeof signInSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [formError, setFormError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  const configured = getSupabaseBrowserClient() !== null;

  async function onSubmit(values: SignInValues) {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setFormError(null);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });
    if (authError) {
      const message =
        authError.message === "Invalid login credentials"
          ? "Incorrect email or password. Please try again."
          : authError.message === "Email not confirmed"
            ? "Please confirm your email address first — check your inbox."
            : "Could not sign you in. Please try again in a moment.";
      setFormError(message);
      return;
    }
    toast({ title: "Welcome back", variant: "success" });
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <AuthShell
      title="Welcome back"
      description="Sign in to your vault and pick up where you left off."
      footer={
        <>
          New to WebVault?{" "}
          <Link href="/signup" className="font-medium text-accent hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      {!configured ? (
        <p className="rounded-lg border border-amber-500/25 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-300">
          Supabase is not configured yet. Add your project keys to the environment
          variables to enable authentication.
        </p>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <GoogleButton />
            <GithubButton />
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
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link href="/forgot-password" className="text-xs text-accent hover:underline">
                  Forgot password?
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                className="mt-1.5"
                {...register("password")}
              />
              <FormFieldError message={errors.password?.message} />
            </div>
            {formError ? (
              <p role="alert" className="rounded-lg border border-red-500/20 bg-red-500/10 p-2.5 text-xs text-red-400">
                {formError}
              </p>
            ) : null}
            <Button type="submit" variant="primary" loading={isSubmitting} className="w-full">
              Sign in
            </Button>
          </form>
        </>
      )}
    </AuthShell>
  );
}
