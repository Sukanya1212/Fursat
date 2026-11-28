import { redirect } from "next/navigation";
import { DSA_PROBLEMS } from "@/data/dsa-problems";
import { getAuthenticatedUser } from "@/lib/auth";
import { readDatabase } from "@/lib/storage";
import { TrackerWorkspace } from "@/components/TrackerWorkspace";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login");
  }

  const db = await readDatabase();

  return (
    <TrackerWorkspace
      initialData={{
        user,
        planConfig: db.planConfig,
        sprints: db.sprints,
        progress: db.progress,
        problemBankCount: DSA_PROBLEMS.length,
      }}
    />
  );
}
