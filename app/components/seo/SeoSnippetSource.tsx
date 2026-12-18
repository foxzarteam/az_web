import type { ReactNode } from "react";
import RelatedFinancialServices from "@/app/components/seo/RelatedFinancialServices";

/** The only heading and summary Google should use. Page design stays inside data-nosnippet. */
export default function SeoSnippetSource({
  title,
  description,
  path,
  children,
  showRelated = true,
}: {
  title: string;
  description: string;
  /** Indexable path — enables Related Financial Services + internal linking. */
  path?: string;
  children: ReactNode;
  /** Set false for noindex / ads landings that should not surface the related block. */
  showRelated?: boolean;
}) {
  return (
    <>
      <h1 className="sr-only">{title}</h1>
      <p className="sr-only">{description}</p>
      <div data-nosnippet="">{children}</div>
      {showRelated && path ? <RelatedFinancialServices path={path} /> : null}
    </>
  );
}
