import type { Metadata } from "next";
import { Suspense } from "react";
import { DepartmentPortalClient } from "@/components/department/DepartmentPortalClient";

export const metadata: Metadata = {
  title: "Department Editor | NIT Jamshedpur",
  description:
    "Manage department content, vision & NBA, academics, labs, people, notices, research, and alumni records.",
};

async function DepartmentPortalLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <DepartmentPortalClient slug={slug} />;
}

export default function DepartmentSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white text-[13px] text-[#333333]">
          Loading department portal...
        </div>
      }
    >
      <DepartmentPortalLoader params={params} />
    </Suspense>
  );
}
