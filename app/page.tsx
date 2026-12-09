import { redirect } from "next/navigation";

import { Landing } from "@/components/landing/landing";
import { IS_LOCAL } from "@/lib/config";

export default function Home() {
  // On your Mac the app is just the dashboard.
  if (IS_LOCAL) redirect("/dashboard");
  return <Landing />;
}
