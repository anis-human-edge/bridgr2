import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth/get-user";
import { createSupabaseServer } from "@/lib/db/supabase-server";
import { ProductEditor } from "@/components/product-editor/product-editor";

export default async function ProductEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const auth = await getUser();
  if (!auth) redirect("/sign-in");
  if (auth.dbUser.role !== "brand" && auth.dbUser.role !== "manager") {
    redirect("/");
  }

  const supabase = await createSupabaseServer();

  const { data: product } = await supabase
    .from("products")
    .select("*, brands!inner(id, user_id, company_name, founder_name, founder_bio, category, website, location)")
    .eq("id", id)
    .single();

  if (!product) redirect("/brand/dashboard");

  const brand = Array.isArray(product.brands) ? product.brands[0] : product.brands;
  if (brand.user_id !== auth.user.id && auth.dbUser.role !== "manager") {
    redirect("/brand/dashboard");
  }

  return (
    <ProductEditor
      product={product}
      brand={brand}
      brandId={brand.id}
    />
  );
}
