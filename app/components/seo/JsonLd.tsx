import { jsonLdScript } from "@/app/lib/seo";

/** JSON-LD for App Router pages. Payload comes from sealed schema helpers only. */
export default function JsonLd({ data }: { data: unknown }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(data) }} />
  );
}
