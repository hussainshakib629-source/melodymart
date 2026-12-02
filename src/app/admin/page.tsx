import React, { Suspense } from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

async function AdminGuard() {
  const session = await getSession();

  if (!session || session.role !== "ADMIN") {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-amber-500 mx-auto" />
        <h1 className="text-2xl font-extrabold text-[#101827]">Administrator Access Required</h1>
        <p className="text-sm text-slate-600">
          This area is protected. Please sign in with an authorized administrator account to manage inventory, orders, and promotions.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            href="/login"
            className="px-6 py-2.5 rounded-xl bg-[#101827] hover:bg-[#3867FF] text-white text-sm font-bold"
          >
            Sign In
          </Link>
          <Link
            href="/"
            className="px-6 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold"
          >
            Back Home
          </Link>
        </div>
      </div>
    );
  }

  const [categories, brands] = await Promise.all([
    prisma.category.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.brand.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);

  return <AdminDashboardClient categories={categories} brands={brands} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
          Verifying administrator session...
        </div>
      }
    >
      <AdminGuard />
    </Suspense>
  );
}
