import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth/get-user";
import { AuthNav } from "@/components/auth-nav";
import { CreatorDiscovery } from "@/components/creator-discovery/creator-discovery";

export const metadata = {
  title: "Discover Creators | Bridgr",
};

export default async function CreatorDiscoveryPage() {
  const auth = await getUser();
  if (!auth) redirect("/sign-in");
  if (auth.dbUser.role !== "brand" && auth.dbUser.role !== "manager") {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-bg-base">
      <AuthNav email={auth.dbUser.email} role={auth.dbUser.role} />
      <CreatorDiscovery />
    </div>
  );
}
