import type { Metadata } from "next";
import { can, requireCapability } from "@/core/auth";
import { branches, departments } from "@/core/org";
import { listVacancies, VacancyCards, VacancyForm } from "@/features/recruitment";
import { Card, CardBody, CardHeader, PageHeader } from "@/shared/ui";

export const metadata: Metadata = { title: "Recruitment" };

export default async function RecruitmentPage() {
  const user = await requireCapability("recruitment.view");
  const vacancies = listVacancies();
  return (
    <>
      <PageHeader eyebrow="People" title="Recruitment" description="Post vacancies and move applicants from application to hire." />
      <VacancyCards vacancies={vacancies} />
      {can(user.role, "recruitment.manage") && (
        <Card>
          <CardHeader title="Post a new vacancy" />
          <CardBody><VacancyForm branches={branches()} departments={departments()} /></CardBody>
        </Card>
      )}
    </>
  );
}
