import { redirect } from "next/navigation";

export default function SuspendedRedirectPage() {
  redirect("/unauthorized");
}
