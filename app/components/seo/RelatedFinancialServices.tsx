import Link from "next/link";
import { relatedLinksForPath } from "@/app/lib/seo-related-links";

/** Crawlable related-services block — keep outside data-nosnippet for link discovery. */
export default function RelatedFinancialServices({ path }: { path: string }) {
  const links = relatedLinksForPath(path);
  if (!links.length) return null;

  return (
    <section
      aria-labelledby="related-financial-services-heading"
      className="border-t border-slate-200/80 bg-[#F7F8FC] py-8 dark:border-white/10 dark:bg-semidark sm:py-10"
    >
      <div className="container mx-auto max-w-full px-4 sm:px-6 md:max-w-screen-md lg:max-w-screen-xl lg:px-8">
        <h2
          id="related-financial-services-heading"
          className="text-lg font-semibold text-midnight_text dark:text-white sm:text-xl"
        >
          Related Financial Services
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
          Explore related loans, cards, insurance and tools on Apni Zaroorat.
        </p>
        <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {links.map((link) => (
            <li key={link.path}>
              <Link
                href={link.path}
                className="inline-flex min-h-[44px] items-center text-sm font-medium text-primary underline-offset-2 hover:underline dark:text-sky-300"
              >
                {link.anchor}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
