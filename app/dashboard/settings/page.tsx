"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  KeyRound,
  Loader2,
  LogOut,
  Monitor,
  MoonStar,
  Sun,
  Upload,
  UserRound,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useVault } from "@/components/providers/vault-provider";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/controls";
import { Select } from "@/components/ui/select";
import { ConfirmDialog, useToast } from "@/components/ui/toast";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { describeSupabaseError } from "@/lib/errors";
import { profileFormSchema } from "@/lib/validations";
import type { ProfileFormValues } from "@/lib/validations";
import type { ViewMode, SortKey } from "@/types/database";
import { cn, initials } from "@/lib/utils";

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Settings" description="Tune WebVault to your workflow." />
      <div className="flex flex-col gap-4">
        <ProfileSection />
        <AppearanceSection />
        <PreferencesSection />
        <AccountSection />
        <DangerZone />
      </div>
    </div>
  );
}

function SettingsCard({
  title,
  icon,
  children,
  danger,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  danger?: boolean;
}) {
  return (
    <section
      aria-label={title}
      className={cn(
        "rounded-2xl border bg-surface p-5 shadow-card",
        danger ? "border-red-500/25" : "border-line"
      )}
    >
      <h2 className={cn("flex items-center gap-2 text-sm font-semibold", danger ? "text-red-400" : "text-fg")}>
        {icon}
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function ProfileSection() {
  const { supabase, user, profile, refreshProfile } = useVault();
  const { toast } = useToast();
  const [uploading, setUploading] = React.useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    values: {
      display_name: profile?.display_name ?? "",
      username: profile?.username ?? "",
      avatar_url: profile?.avatar_url ?? "",
    },
  });

  const avatarUrl = watch("avatar_url");

  async function onSubmit(values: ProfileFormValues) {
    if (!supabase) return;
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          display_name: values.display_name,
          username: values.username.toLowerCase(),
          avatar_url: values.avatar_url || null,
        })
        .eq("id", user!.id);
      if (error) throw error;
      await refreshProfile();
      toast({ title: "Profile updated", variant: "success" });
    } catch (error) {
      const message = describeSupabaseError(error);
      toast({ ...message, variant: "error" });
    }
  }

  async function handleUpload(file: File) {
    if (!supabase || !user) return;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "png";
      const path = `${user.id}/avatar-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage.from("avatars").upload(path, file, {
        upsert: true,
        contentType: file.type,
      });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from("avatars").getPublicUrl(path);
      setValue("avatar_url", data.publicUrl);
    } catch (error) {
      const message = describeSupabaseError(error);
      toast({ title: "Upload failed", description: message.description ?? "Check that the avatars bucket exists.", variant: "error" });
    } finally {
      setUploading(false);
    }
  }

  return (
    <SettingsCard title="Profile" icon={<UserRound className="size-4" />}>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-elevated text-sm font-semibold text-muted">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
            ) : (
              initials(profile?.display_name ?? "U")
            )}
          </span>
          <label className="cursor-pointer">
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleUpload(file);
              }}
            />
            <span className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-fg transition-colors hover:bg-elevated">
              {uploading ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
              Upload avatar
            </span>
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="display_name">Display name</Label>
            <Input id="display_name" className="mt-1.5" {...register("display_name")} />
            {errors.display_name ? (
              <p role="alert" className="mt-1 text-xs text-red-400">{errors.display_name.message}</p>
            ) : null}
          </div>
          <div>
            <Label htmlFor="username">Username</Label>
            <Input id="username" className="mt-1.5" {...register("username")} />
            {errors.username ? (
              <p role="alert" className="mt-1 text-xs text-red-400">{errors.username.message}</p>
            ) : null}
          </div>
        </div>

        <div className="flex items-center justify-end">
          <Button type="submit" variant="primary" loading={isSubmitting}>
            Save profile
          </Button>
        </div>
      </form>
    </SettingsCard>
  );
}

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: MoonStar },
  { value: "system", label: "System", icon: Monitor },
] as const;

function AppearanceSection() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  return (
    <SettingsCard title="Appearance" icon={<MoonStar className="size-4" />}>
      <Label>Theme</Label>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {THEME_OPTIONS.map((option) => {
          const active = mounted && theme === option.value;
          return (
            <button
              key={option.value}
              onClick={() => setTheme(option.value)}
              aria-pressed={active}
              className={cn(
                "flex flex-col items-center gap-2 rounded-xl border p-4 text-xs font-medium transition-all",
                active
                  ? "border-accent/50 bg-accent/10 text-accent"
                  : "border-line bg-surface text-muted hover:border-line-strong hover:text-fg"
              )}
            >
              <option.icon className="size-5" />
              {option.label}
            </button>
          );
        })}
      </div>
    </SettingsCard>
  );
}

function PreferencesSection() {
  const [defaultView, setDefaultView] = useLocalStorage<ViewMode>("webvault-view-mode", "grid");
  const [defaultSort, setDefaultSort] = useLocalStorage<SortKey>("webvault-sort", "newest");
  const [sidebarCollapsed, setSidebarCollapsed] = useLocalStorage("webvault-sidebar-collapsed", false);

  return (
    <SettingsCard title="Preferences">
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="default-view">Default resource view</Label>
            <Select
              id="default-view"
              className="mt-1.5"
              value={defaultView}
              onChange={(e) => setDefaultView(e.target.value as ViewMode)}
              options={[
                { value: "grid", label: "Grid" },
                { value: "compact", label: "Compact grid" },
                { value: "list", label: "List" },
              ]}
            />
          </div>
          <div>
            <Label htmlFor="default-sort">Default sorting</Label>
            <Select
              id="default-sort"
              className="mt-1.5"
              value={defaultSort}
              onChange={(e) => setDefaultSort(e.target.value as SortKey)}
              options={[
                { value: "newest", label: "Newest first" },
                { value: "oldest", label: "Oldest first" },
                { value: "recently_opened", label: "Recently opened" },
                { value: "alphabetical", label: "Alphabetical" },
              ]}
            />
          </div>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-line bg-background/60 px-4 py-3">
          <div>
            <p className="text-sm font-medium text-fg">Collapse sidebar by default</p>
            <p className="text-xs text-muted">Start with a compact sidebar on large screens.</p>
          </div>
          <Switch checked={sidebarCollapsed} onCheckedChange={setSidebarCollapsed} aria-label="Toggle collapsed sidebar" />
        </div>
      </div>
    </SettingsCard>
  );
}

function AccountSection() {
  const { supabase, user, signOut } = useVault();
  const { toast } = useToast();
  const [newPassword, setNewPassword] = React.useState("");
  const [changing, setChanging] = React.useState(false);

  async function handleChangePassword() {
    if (!supabase) return;
    if (newPassword.length < 8) {
      toast({ title: "Password must be at least 8 characters", variant: "error" });
      return;
    }
    setChanging(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      toast({ title: "Password updated", variant: "success" });
      setNewPassword("");
    } catch (error) {
      const message = describeSupabaseError(error);
      toast({ ...message, variant: "error" });
    } finally {
      setChanging(false);
    }
  }

  return (
    <SettingsCard title="Account" icon={<KeyRound className="size-4" />}>
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted">
          Signed in as <span className="font-medium text-fg">{user?.email}</span>
        </p>
        <div className="flex items-center gap-2">
          <Input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 8 characters)"
            autoComplete="new-password"
            className="max-w-xs"
          />
          <Button
            variant="secondary"
            onClick={() => void handleChangePassword()}
            loading={changing}
            disabled={!newPassword}
          >
            Change password
          </Button>
        </div>
        <div className="border-t border-line pt-4">
          <Button variant="secondary" onClick={() => void signOut()}>
            <LogOut />
            Sign out
          </Button>
        </div>
      </div>
    </SettingsCard>
  );
}

function DangerZone() {
  const { toast } = useToast();
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  async function deleteAccount() {
    setDeleting(true);
    try {
      const response = await fetch("/api/account/delete", { method: "POST" });
      const payload = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        toast({
          title: "Could not delete account",
          description: payload.error ?? "Please contact support or try again later.",
          variant: "error",
        });
        return;
      }
      window.location.href = "/";
    } catch {
      toast({
        title: "Network error",
        description: "Could not reach the server. Try again.",
        variant: "error",
      });
    } finally {
      setDeleting(false);
      setConfirmOpen(false);
    }
  }

  return (
    <>
      <SettingsCard title="Danger Zone" icon={<AlertTriangle className="size-4" />} danger>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4">
          <div>
            <p className="text-sm font-medium text-fg">Delete account permanently</p>
            <p className="text-xs leading-relaxed text-muted">
              This removes your vault, all resources, collections and tags. There is no undo.
            </p>
          </div>
          <Button variant="danger" onClick={() => setConfirmOpen(true)}>
            Delete account
          </Button>
        </div>
      </SettingsCard>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete your account?"
        description="Everything in your vault will be permanently destroyed. This action cannot be undone."
        confirmLabel="Delete everything"
        loading={deleting}
        onConfirm={() => void deleteAccount()}
      />
    </>
  );
}
