import type { Metadata } from "next";
import { can, requireUser } from "@/core/auth";
import { listTrainings, TrainingCards, TrainingForm, trainingStatus } from "@/features/training";
import { Card, CardBody, CardHeader, PageHeader, TabLinks } from "@/shared/ui";
import { todayISO } from "@/shared/lib/dates";

export const metadata: Metadata = { title: "Training" };

export default async function TrainingPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const user = await requireUser();
  const { show } = await searchParams;
  const today = todayISO();
  const all = listTrainings();
  const upcoming = all.filter((t) => trainingStatus(t, today) !== "Completed").reverse();
  const past = all.filter((t) => trainingStatus(t, today) === "Completed");
  const showPast = show === "past";
  return (
    <>
      <PageHeader eyebrow="People" title="Training" description="Courses and workshops for Tumaini staff. Open a course to enrol or see who's attending." />
      <TabLinks label="Training views" tabs={[
        { href: "/training", label: "Upcoming", count: upcoming.length, active: !showPast },
        { href: "/training?show=past", label: "Completed", count: past.length, active: showPast },
      ]} />
      <TrainingCards rows={showPast ? past : upcoming} />
      {can(user.role, "training.manage") && (
        <Card><CardHeader title="Add a training programme" /><CardBody><TrainingForm /></CardBody></Card>
      )}
    </>
  );
}
