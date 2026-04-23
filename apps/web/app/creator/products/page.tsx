import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth/get-user";
import { AuthNav } from "@/components/auth-nav";
import { ProductPool } from "@/components/product-pool/product-pool";

export const metadata = {
  title: "Product Pool | Bridgr",
};

export default async function ProductPoolPage() {
  const auth = await getUser();
  if (!auth) redirect("/sign-in");
  if (auth.dbUser.role !== "creator" && auth.dbUser.role !== "manager") {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-bg-base">
      <AuthNav email={auth.dbUser.email} role={auth.dbUser.role} />
      <ProductPool userId={auth.user.id} />
    </div>
  );
}
