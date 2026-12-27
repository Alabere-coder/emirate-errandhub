import { requireRole } from "@/lib/auth/require-role";
import { getActiveServiceCategoryTree } from "@/lib/services/categories";
import CustomerExplore from "@/components/dashboard/customer/customer-explore";

export default async function CustomerExplorePage() {
  await requireRole(["customer"]);

  const categories = await getActiveServiceCategoryTree();

  return <CustomerExplore categories={categories} />;
}
