import { redirect } from "next/navigation";
import { canViewAnalysis, getAuthContext } from "@/lib/auth-role";
import AnalysisClient from "@/components/analysis/AnalysisClient";

export default async function AnalysisPage() {
  const auth = await getAuthContext();

  if (!auth) {
    redirect("/login");
  }

  if (!canViewAnalysis(auth)) {
    redirect("/dashboard");
  }

  return (
    <AnalysisClient
      organizationId={auth.organization?.id ?? null}
      isSuperadmin={auth.isSuperadmin}
    />
  );
}