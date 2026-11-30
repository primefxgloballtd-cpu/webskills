import { Input, Label } from "@/components/ui/form-controls";
import { ActionForm } from "@/components/dashboard/action-form";
import { DashCard, DashHeader } from "@/components/dashboard/shell";
import { getSession } from "@/lib/auth";
import { site } from "@/lib/site";
import { updatePassword, updateProfile } from "../actions";

export default async function SettingsPage(props: PageProps<"/dashboard/settings">) {
  const [session, sp] = await Promise.all([getSession(), props.searchParams]);
  return (
    <div className="space-y-8">
      <DashHeader title="Settings" description="Manage your profile and sign-in details." />
      {sp.reset === "1" && (
        <p role="status" className="rounded-[8px] border border-brand-300/30 bg-brand-950/50 p-3 text-[13.5px] text-brand-100">
          You&apos;re signed in from a password reset link — choose a new password below.
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <DashCard title="Profile">
          <ActionForm action={updateProfile} submitLabel="Save profile">
            <div>
              <Label htmlFor="fullName">Full name</Label>
              <Input id="fullName" name="fullName" defaultValue={session?.profile.full_name ?? ""} required className="mt-2" />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" value={session?.user.email ?? ""} disabled className="mt-2" />
              <p className="mt-1.5 text-[12px] text-fg-faint">To change your email, contact {site.contact.email}.</p>
            </div>
          </ActionForm>
        </DashCard>
        <DashCard title="Password">
          <ActionForm action={updatePassword} submitLabel="Update password" resetOnSuccess>
            <div>
              <Label htmlFor="password">New password</Label>
              <Input id="password" name="password" type="password" autoComplete="new-password" minLength={10} required className="mt-2" />
            </div>
            <div>
              <Label htmlFor="confirm">Confirm new password</Label>
              <Input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={10} required className="mt-2" />
            </div>
          </ActionForm>
        </DashCard>
      </div>
      <DashCard title="Sign out">
        <form action="/auth/signout" method="post" className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-[13.5px] text-fg-subtle">Sign out of the client portal on this device.</p>
          <button type="submit" className="rounded-[8px] border border-line-strong px-4 py-2 text-[13.5px] text-fg hover:bg-white/5">
            Sign out
          </button>
        </form>
      </DashCard>
    </div>
  );
}
