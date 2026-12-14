import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/core/auth";
import { canManageEmployee } from "@/core/org";
import { APPRAISAL_TONE, getAppraisal, RATINGS, ScoreForm } from "@/features/performance";
import { Badge, ButtonLink, Card, CardBody, CardHeader, Notice, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: "Appraisal" };

function Score({ score, comment, who }: { score: number | null; comment: string | null; who: string }) {
  if (!score) return <p className="text-sm text-muted">{who} hasn&apos;t submitted a rating yet.</p>;
  return (
    <div className="flex gap-4">
      <span className="grid size-14 shrink-0 place-items-center rounded-panel bg-teal-50 font-display text-2xl font-semibold text-teal-800">{score}</span>
      <div><p className="font-semibold text-ink">{RATINGS[score - 1].label}</p><p className="mt-1 whitespace-pre-line text-sm text-muted">{comment}</p></div>
    </div>
  );
}

export default async function AppraisalPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ notice?: string }> }) {
  const user = await requireUser();
  const a = getAppraisal(Number((await params).id));
  const isOwner = a?.employee_id === user.employeeId;
  if (!a || !(isOwner || canManageEmployee(user, a.employee_id))) notFound();
  const { notice } = await searchParams;
  const open = a.cycle_status === "Open";
  const canSelf = isOwner && open && a.status !== "Completed";
  const canReview = !isOwner && open && a.status !== "Not started" && user.role !== "employee";
  const first = a.name.split(" ")[0];
  return (
    <>
      <ButtonLink href="/performance" variant="ghost" className="self-start"><ArrowLeft className="size-4" aria-hidden /> Performance</ButtonLink>
      <PageHeader eyebrow={a.cycle_name} title={isOwner ? "Your appraisal" : `${a.name}'s appraisal`} description={<span className="inline-flex flex-wrap items-center gap-2">{a.job_title} · {a.branch} <Badge tone={APPRAISAL_TONE[a.status]}>{a.status}</Badge></span>} />
      {notice === "self" && <Notice tone="success">Self-assessment submitted. Your manager will now review it.</Notice>}
      {notice === "reviewed" && <Notice tone="success">Review completed. {first} can now see your rating and feedback.</Notice>}
      <Card>
        <CardHeader title="Goals for this period" as="h2" />
        <CardBody><ol className="list-inside space-y-1.5 text-sm text-ink">{a.goals.split(/\s*\d\.\s+/).filter(Boolean).map((g) => <li key={g} className="list-decimal">{g}</li>)}</ol></CardBody>
      </Card>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Self-assessment" description={isOwner ? "How you think you did." : `How ${first} rated themself.`} />
          <CardBody>{canSelf ? <ScoreForm appraisalId={a.id} mode="self" initialScore={a.self_score} initialComment={a.self_comment} employeeFirstName={first} /> : <Score score={a.self_score} comment={a.self_comment} who={first} />}</CardBody>
        </Card>
        <Card>
          <CardHeader title="Manager review" description={a.reviewer_name && a.status === "Completed" ? `By ${a.reviewer_name}` : "The final rating."} />
          <CardBody>
            {canReview ? <ScoreForm appraisalId={a.id} mode="review" initialScore={a.manager_score} initialComment={a.manager_comment} employeeFirstName={first} />
              : !isOwner && a.status === "Not started" ? <p className="text-sm text-muted">You can review once {first} has submitted their self-assessment.</p>
              : <Score score={a.manager_score} comment={a.manager_comment} who="The manager" />}
          </CardBody>
        </Card>
      </div>
    </>
  );
}
