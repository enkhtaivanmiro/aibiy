import { DashboardLayout } from "@/components/dashboard-layout";
import { ProductManagement } from "@/components/product-management";

export default function AdminDashboard() {
  return (
    <DashboardLayout>
      <ProductManagement />
    </DashboardLayout>
  );
}
