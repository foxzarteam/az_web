import Link from "next/link";

type GuideLink = { href: string; label: string };

export default function PageGuide({
  heading,
  paragraphs,
  links,
}: {
  heading: string;
  paragraphs: string[];
  links?: GuideLink[];
}) {
  return (
    <section className="bg-[#F7F8FC] px-4 py-10 dark:bg-semidark sm:px-6 sm:py-12">
      <div className="container mx-auto max-w-3xl">
        <h2 className="text-xl font-bold text-midnight_text dark:text-white sm:text-2xl">
          {heading}
        </h2>
        <div className="mt-4 space-y-3 text-sm leading-relaxed text-gray dark:text-gray-300 sm:text-base">
          {paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        {links?.length ? (
          <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-primary hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
