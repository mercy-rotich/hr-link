import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { can, requireUser } from "@/core/auth";
import { EnrolForm, EnrolmentTable, enrolments, getTraining, isEnrolled, selfEnrol, trainingStatus, withdraw } from "@/features/training";
import { Badge, ButtonLink, Card, CardBody, CardHeader, DescriptionList, Notice, PageHeader, SubmitButton } from "@/shared/ui";
import { formatDate, todayISO } from "@/shared/lib/dates";
import { formatKES } from "@/shared/lib/money";

export const metadata: Metadata = { title: "Training" };

export default async function TrainingDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ notice?: string }> }) {
  const user = await requireUser();
  const t = getTraining(Number((await params).id));
  if (!t) notFound();
  const { notice } = await searchParams;
  const status = trainingStatus(t, todayISO());
  const manage = can(user.role, "training.manage");
  const enrolled = isEnrolled(t.id, user.employeeId);
  const full = t.enrolled >= t.capacity;
  return (
    <>
      <ButtonLink href="/training" variant="ghost" className="self-start"><ArrowLeft className="size-4" aria-hidden /> All training</ButtonLink>
      <PageHeader eyebrow={t.category} title={t.title} description={<span className="inline-flex items-center gap-2">{t.provider} <Badge tone={status === "Upcoming" ? "info" : status === "Ongoing" ? "accent" : "neutral"}>{status}</Badge></span>}
        actions={status === "Upcoming" && (enrolled
          ? <form action={withdraw.bind(null, t.id)}><SubmitButton variant="secondary" pendingLabel="Withdrawing…">Withdraw my place</SubmitButton></form>
          : <form action={selfEnrol.bind(null, t.id)}><SubmitButton disabled={full} pendingLabel="Enrolling…">{full ? "Training is full" : "Enrol me"}</SubmitButton></form>)}
      />
      {notice === "created" && <Notice tone="success">Training added. Enrol staff by staff number, or let them enrol themselves.</Notice>}
      {enrolled && status === "Upcoming" && <Notice tone="success">You have a place on this training.</Notice>}
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader title="Details" />
            <CardBody className="flex flex-col gap-4">
              <p className="text-sm text-ink">{t.description}</p>
              <DescriptionList items={[
                { label: "Dates", value: t.start_date === t.end_date ? formatDate(t.start_date) : `${formatDate(t.start_date)} – ${formatDate(t.end_date)}` },
                { label: "Venue", value: t.venue },
                { label: "Seats", value: `${t.enrolled} of ${t.capacity} taken` },
                ...(manage ? [{ label: "Cost", value: `${formatKES(t.cost_per_person_cents)} per person · ${formatKES(t.cost_per_person_cents * t.enrolled)} total` }] : []),
              ]} />
            </CardBody>
          </Card>
          {(manage || user.role === "manager") && (
            <Card>
              <CardHeader title="Participants" description={status === "Upcoming" ? "Attendance can be marked once the training starts." : `${t.attended} of ${t.enrolled} attended`} />
              <EnrolmentTable rows={enrolments(t.id)} canMark={manage && status !== "Upcoming"} />
            </Card>
          )}
        </div>
        {manage && status !== "Completed" && (
          <Card className="self-start"><CardHeader title="Enrol someone" as="h3" /><CardBody><EnrolForm trainingId={t.id} /></CardBody></Card>
        )}
      </div>
    </>
  );
}
