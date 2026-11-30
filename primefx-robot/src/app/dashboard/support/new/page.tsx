import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Input, Label, NativeSelect, Textarea } from "@/components/ui/form-controls";
import { ActionForm } from "@/components/dashboard/action-form";
import { DashCard, DashHeader } from "@/components/dashboard/shell";
import { createTicket } from "../../actions";

export default function NewTicketPage() {
  return (
    <div className="space-y-8">
      <Link href="/dashboard/support" className="inline-flex items-center gap-1.5 text-[13px] text-fg-subtle hover:text-fg">
        <ArrowLeft className="size-4" /> All tickets
      </Link>
      <DashHeader title="Open a support ticket" description="Include your MT5 account number and any error from the Experts or Journal tab if relevant." />
      <DashCard className="max-w-3xl">
        <ActionForm action={createTicket} submitLabel="Submit ticket" pendingLabel="Submitting…">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Label htmlFor="subject">Subject</Label>
              <Input id="subject" name="subject" required maxLength={160} className="mt-2" />
            </div>
            <div>
              <Label htmlFor="category">Category</Label>
              <div className="mt-2">
                <NativeSelect id="category" name="category" defaultValue="installation">
                  <option value="installation">Installation</option>
                  <option value="vps">VPS</option>
                  <option value="billing">Billing</option>
                  <option value="performance">Performance</option>
                  <option value="general">General</option>
                </NativeSelect>
              </div>
            </div>
          </div>
          <div>
            <Label htmlFor="body">Message</Label>
            <Textarea id="body" name="body" required rows={8} className="mt-2" />
            <p className="mt-1.5 text-[12px] text-fg-faint">Never include passwords — our team will arrange secure access separately.</p>
          </div>
        </ActionForm>
      </DashCard>
    </div>
  );
}
