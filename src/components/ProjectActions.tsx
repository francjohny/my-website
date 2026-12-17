"use client";

import { useRouter } from "next/navigation";
import { FiArrowUpRight } from "react-icons/fi";
import { formatPrice, projectBookingUrl, projectOffers, type ProjectMeta } from "@/content/site";
import { requestContact } from "@/utils/contact";

type Props = { project: Pick<ProjectMeta, "title" | "headline" | "lookingFor" | "session"> };

export default function ProjectActions({ project }: Props) {
  const router = useRouter();
  const { decide, review } = project.session;
  const uses = [
    ...(decide ? [{ label: "Still deciding?", text: decide }] : []),
    ...(review ? [{ label: "Have a design?", text: review }] : []),
  ];

  const contact = (message: string) => {
    if (!requestContact(message)) router.push("/#contact");
  };

  return (
    <section aria-labelledby="work-on-this" className="mt-16 border-t-4 border-brutalist-black pt-10">
      <h2 id="work-on-this" className="text-3xl font-black uppercase mb-3">
        Work on this with me
      </h2>
      <p className="font-mono text-sm mb-8 max-w-[62ch]">
        Bring the problem, or send me your design first. Either way, you get a written memo.
      </p>

      {projectOffers.map((offer) => {
        const url = projectBookingUrl(offer, project);
        return (
          <article key={offer.slug} className="border-4 border-brutalist-black p-6 flex flex-col max-w-4xl">
            <p className="font-mono text-xs uppercase tracking-widest text-brutalist-accent mb-2">
              {offer.duration} · {formatPrice(offer.price)}
            </p>
            <h3 className="text-2xl font-black uppercase leading-tight mb-6">{offer.name}</h3>
            {uses.length > 0 ? (
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                {uses.map((use) => (
                  <div key={use.label}>
                    <dt className="font-mono text-xs font-bold uppercase tracking-widest mb-2">{use.label}</dt>
                    <dd className="font-mono text-sm leading-relaxed">{use.text}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="font-mono text-sm leading-relaxed mb-8">{offer.outcome}</p>
            )}
            {url ? (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="brutalist-button self-start inline-flex items-center justify-center gap-2"
              >
                Book
                <span className="sr-only"> {offer.name} on this (Cal.com, opens in a new tab)</span>
                <FiArrowUpRight aria-hidden="true" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => contact(`Booking request: ${offer.name}, ${project.title}\n\n${offer.projectPrompt ?? ""}`)}
                className="brutalist-button self-start"
              >
                Request a slot
              </button>
            )}
          </article>
        );
      })}

      {project.lookingFor && (
        <p className="font-mono text-sm mt-8">
          Want to build it with me?{" "}
          <button
            type="button"
            onClick={() => contact(`Collaboration: ${project.title}\n\nWhat I'd bring: `)}
            className="font-bold underline hover:text-brutalist-accent"
          >
            Get in touch
          </button>
        </p>
      )}
    </section>
  );
}
