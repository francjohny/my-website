import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import { paths, type Library } from "@/content/site";

type Props = { libraries: Library[]; projectTitles: Record<string, string> };

export default function OpenSource({ libraries, projectTitles }: Props) {
  return (
    <section id="code" className="scroll-mt-28 mt-24">
      <h2 className="text-3xl font-black uppercase mb-2">Open source</h2>
      <p className="font-mono text-sm mb-6 max-w-[62ch]">
        Libraries I want to pull out of the projects above. The ones with a repo link are published; repos appear here
        automatically once they are.
      </p>
      <ul className="border-t-4 border-brutalist-black">
        {libraries.map((lib) => (
          <li
            key={lib.name}
            className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6 py-4 border-b-4 border-brutalist-black"
          >
            <span className="sm:w-56 shrink-0">
              {lib.url ? (
                <a
                  href={lib.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono font-bold border-b-2 border-current hover:text-brutalist-accent"
                >
                  {lib.name}
                  <FiArrowUpRight aria-hidden="true" />
                </a>
              ) : (
                <span className="font-mono font-bold">{lib.name}</span>
              )}
            </span>
            <span className="font-mono text-sm leading-relaxed">
              {lib.summary}{" "}
              {lib.project && projectTitles[lib.project] && (
                <Link href={paths.project(lib.project)} className="underline hover:text-brutalist-accent">
                  Part of {projectTitles[lib.project]}
                </Link>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
