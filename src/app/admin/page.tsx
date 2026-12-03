import React, { Suspense } from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { getSession, isAdminRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

async function AdminGuard() {
  const session = await getSession();

  if (!session || !isAdminRole(session.role)) {
    return (
      <div className="min-h-[70vh] bg-[#F7F4ED] flex items-center justify-center px-4 py-16">
        <div className="max-w-lg w-full bg-white rounded-2xl border border-[#E8E2D8] p-8 text-center space-y-4 shadow-sm">
          <ShieldAlert className="w-12 h-12 text-[#C6A15B] mx-auto" />
          <h1 className="text-2xl font-extrabold text-[#171717]">Administrator Access Required</h1>
          <p className="text-sm text-[#777777]">
            This area is protected. Please sign in with an authorized administrator or staff account to access the MelodyMart Admin Console.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              href="/login"
              className="px-6 py-2.5 rounded-xl bg-[#C6A15B] hover:bg-[#D6AE69] text-[#0B0B0B] text-sm font-bold transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/"
              className="px-6 py-2.5 rounded-xl border border-[#E8E2D8] bg-[#F7F4ED] hover:bg-[#E8E2D8] text-[#242424] text-sm font-semibold transition-colors"
            >
              Back Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const [categories, brands] = await Promise.all([
    prisma.category.findMany({ select: { id: true, name: true, slug: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
    prisma.brand.findMany({ select: { id: true, name: true, slug: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <AdminDashboardClient
      categories={categories}
      brands={brands}
      userRole={session.role}
      userName={session.name}
      userEmail={session.email}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] bg-[#F7F4ED] flex items-center justify-center px-4 py-16 text-sm text-[#777777]">
          Verifying administrator session...
        </div>
      }
    >
      <AdminGuard />
    </Suspense>
  );
}
