import type { ReactNode } from "react";

/**
 * Page body stays crawlable. Titles and descriptions live in metadata;
 * visible H1s belong in the page layout.
 */
export default function SeoSnippetSource({
  children,
}: {
  title?: string;
  description?: string;
  children: ReactNode;
}) {
  return <>{children}</>;
}
