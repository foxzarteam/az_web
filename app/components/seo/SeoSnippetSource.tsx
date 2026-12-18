import type { ReactNode } from "react";

/** The only heading and summary Google should use. Page design stays inside data-nosnippet. */
export default function SeoSnippetSource({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <>
      <h1 className="sr-only">{title}</h1>
      <p className="sr-only">{description}</p>
      <div data-nosnippet="">{children}</div>
    </>
  );
}
