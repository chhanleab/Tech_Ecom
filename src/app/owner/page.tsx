import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function OwnerSignIn() {
  const session = await getServerSession(authOptions);
  if ((session?.user as { role?: string })?.role === "ADMIN") redirect("/admin");
  redirect(session ? "/account" : "/account?callbackUrl=/admin");
}
