import { notFound, redirect } from "next/navigation";
import {
  cleanProductSlug,
  firstSearchParam,
  isPublicApplySlug,
  publicProductSharePath,
} from "@/app/lib/affiliate/links";
import { normalizeAffiliateCode } from "@/app/lib/affiliate/code";

export const dynamic = "force-dynamic";

/** Old partner apply URLs now live on `/products/:slug/?ref=`. */
export default async function PublicPartnerApplyRedirect({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ ref?: string | string[] }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const clean = cleanProductSlug(slug);
  if (!isPublicApplySlug(clean)) notFound();

  const ref = normalizeAffiliateCode(firstSearchParam(query.ref));
  redirect(publicProductSharePath(clean, ref || undefined));
}
