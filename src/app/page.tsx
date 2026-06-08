import { redirect } from "next/navigation";

// Everything lives at /dashboard — single consistent URL
export default function RootPage() {
  redirect("/dashboard");
}
