import type { Metadata } from "next";

import { Dashboard } from "@/components/dashboard/dashboard";
import { IS_LOCAL } from "@/lib/config";

export const metadata: Metadata = {
  title: IS_LOCAL ? "Claude Rainbow" : "Claude Rainbow · Demo",
};

export default function DashboardPage() {
  return <Dashboard live={IS_LOCAL} />;
}
