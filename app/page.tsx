import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { DashboardLayout } from "@/components/dashboard-layout";
import { ProductManagement } from "@/components/product-management";

export default async function DashboardPage() {
  return (
    <DashboardLayout>
      <ProductManagement />
    </DashboardLayout>
  );
}
