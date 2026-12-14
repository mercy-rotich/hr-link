import type { Metadata } from "next";
import { can, requireUser } from "@/core/auth";
import { branches, teamIds } from "@/core/org";
import {
  AllLeaveTable, allRequests, ApplyLeaveForm, ApprovalQueue, approvalQueue, AwayList, awayToday, balances, LeaveBalances, leaveTypes, MyLeaveTable, myRequests,
} from "@/features/leave";
import { Card, CardBody, CardHeader, Notice, PageHeader, TabLinks } from "@/shared/ui";

export const metadata: Metadata = { title: "Leave" };

type Search = { tab?: string; status?: string; branch?: string; type?: string; decided?: string; who?: string };

export default async function LeavePage({ searchParams }: { searchParams: Promise<Search> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const approver = can(user.role, "leave.approve");
  const scope = user.role === "hr" ? null : teamIds(user.employeeId);
  const queue = approver ? approvalQueue(user.employeeId, scope) : [];
  const tab = sp.tab === "approvals" && approver ? "approvals" : sp.tab === "all" && can(user.role, "leave.viewAll") ? "all" : "mine";
  const myBalances = balances(user.employeeId);

  const tabs = [
    { href: "/leave", label: "My leave", active: tab === "mine" },
    ...(approver ? [{ href: "/leave?tab=approvals", label: "Approvals", count: queue.length, active: tab === "approvals" }] : []),
    ...(can(user.role, "leave.viewAll") ? [{ href: "/leave?tab=all", label: "All requests", active: tab === "all" }] : []),
  ];

  return (
    <>
      <PageHeader eyebrow="People" title="Leave" description="Apply for leave, see your balance, and (for managers) approve your team's requests." />
      {tabs.length > 1 && <TabLinks tabs={tabs} label="Leave views" />}

      {tab === "mine" && (
        <>
          <LeaveBalances balances={myBalances} />
          <div className="grid gap-6 xl:grid-cols-[24rem_1fr]">
            <Card className="self-start">
              <CardHeader title="Apply for leave" />
              <CardBody><ApplyLeaveForm balances={myBalances} /></CardBody>
            </Card>
            <Card>
              <CardHeader title="My requests" />
              <MyLeaveTable rows={myRequests(user.employeeId)} />
            </Card>
          </div>
        </>
      )}

      {tab === "approvals" && sp.decided && sp.who && (
        <Notice tone={sp.decided === "Approved" ? "success" : "info"}>{sp.decided === "Approved" ? `Approved ${sp.who}'s leave.` : `Declined ${sp.who}'s leave.`} They can see your decision in their leave history.</Notice>
      )}
      {tab === "approvals" && (
        <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
          <Card>
            <CardHeader title="Waiting for your decision" description={user.role === "hr" ? "All pending requests across Tumaini." : "Requests from your team."} />
            <ApprovalQueue
              rows={queue}
              linkToProfile
              remaining={Object.fromEntries(queue.map((r) => [r.id, balances(r.employee_id).find((b) => b.name === "Annual")?.remaining ?? 0]))}
            />
          </Card>
          <Card className="self-start">
            <CardHeader title="Away today" as="h3" />
            <AwayList rows={awayToday(scope)} />
          </Card>
        </div>
      )}

      {tab === "all" && (
        <Card>
          <CardHeader title="All leave requests" description="The latest 200 requests that match your filters." />
          <AllLeaveTable rows={allRequests(sp)} filters={sp} branches={branches()} types={leaveTypes()} />
        </Card>
      )}
    </>
  );
}
