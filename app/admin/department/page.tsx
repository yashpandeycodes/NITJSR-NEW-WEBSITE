import type { Metadata } from "next";
import { DepartmentsDirectoryClient } from "@/components/department/DepartmentsDirectoryClient";

export const metadata: Metadata = {
  title: "Departments Directory | NIT Jamshedpur Admin Portal",
  description:
    "Super Admin console to manage NIT Jamshedpur departments, assigned HODs and admins, and access individual department portals.",
};

export default function DepartmentsDirectoryPage() {
  return <DepartmentsDirectoryClient />;
}
