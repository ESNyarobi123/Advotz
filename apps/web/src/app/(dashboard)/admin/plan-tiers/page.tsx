import { redirect } from "next/navigation";

/** Capacity tiers now live on the plans page, next to the plans they re-cap. */
export default function Page() {
  redirect("/admin/plans#capacity-tiers");
}
