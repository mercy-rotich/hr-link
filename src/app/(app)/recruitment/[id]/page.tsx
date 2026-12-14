import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { can, requireCapability } from "@/core/auth";
import { AddApplicantForm, getVacancy, Pipeline, toggleVacancy, vacancyApplicants } from "@/features/recruitment";
import { Badge, Button, ButtonLink, Card, CardBody, CardHeader, Notice, PageHeader } from "@/shared/ui";
import { formatDate } from "@/shared/lib/dates";

export const metadata: Metadata = { title: "Vacancy" };

export default async function VacancyPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ notice?: string }> }) {
  const user = await requireCapability("recruitment.view");
  const v = getVacancy(Number((await params).id));
  if (!v) notFound();
  const { notice } = await searchParams;
  const manage = can(user.role, "recruitment.manage");
  return (
    <>
      <ButtonLink href="/recruitment" variant="ghost" className="self-start"><ArrowLeft className="size-4" aria-hidden /> All vacancies</ButtonLink>
      <PageHeader
        eyebrow={`${v.department} · ${v.branch}`}
        title={v.title}
        description={<span className="inline-flex flex-wrap items-center gap-2"><Badge tone={v.status === "Open" ? "success" : "neutral"}>{v.status}</Badge> {v.openings} opening{v.openings > 1 ? "s" : ""} · closes {formatDate(v.closing_date)}</span>}
        actions={manage && <form action={toggleVacancy.bind(null, v.id)}><Button type="submit" variant="secondary">{v.status === "Open" ? "Close vacancy" : "Reopen vacancy"}</Button></form>}
      />
      {notice === "created" && <Notice tone="success">Vacancy posted. Add applicants as applications come in.</Notice>}
      <div className={manage ? "grid gap-6 xl:grid-cols-[1fr_18rem]" : ""}>
        <Card className="min-w-0">
          <CardHeader title="Applicant pipeline" description={`${v.applicants} applicants`} />
          <CardBody><Pipeline applicants={vacancyApplicants(v.id)} vacancy={v} canManage={manage} /></CardBody>
        </Card>
        {manage && (
          <div className="flex flex-col gap-6">
            <Card><CardHeader title="Add applicant" as="h3" /><CardBody><AddApplicantForm vacancyId={v.id} /></CardBody></Card>
            <Card><CardHeader title="About the role" as="h3" /><CardBody><p className="text-sm text-muted">{v.description}</p></CardBody></Card>
          </div>
        )}
      </div>
    </>
  );
}
