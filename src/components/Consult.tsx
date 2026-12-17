"use client";

import { FiArrowUpRight } from "react-icons/fi";
import { DOMAINS, booking, bookingUrl, formatPrice } from "@/content/site";
import { requestContact } from "@/utils/contact";

export default function Consult() {
  const calendarLive = Boolean(booking.calUsername);

  return (
    <section id="consult" className="py-24 scroll-mt-28">
      <div className="brutalist-container" style={{ padding: "clamp(1.5rem, 4vw, 3rem)" }}>
        <h2 className="massive-headline mb-8" aria-label="Consult">
          <span aria-hidden="true">
            CONS<span className="text-brutalist-accent">ULT</span>
          </span>
        </h2>
        <p className="font-mono text-lg mb-6 max-w-[60ch]">{booking.pitch}</p>
        <ul className="flex flex-wrap gap-2 mb-6" aria-label="Areas sessions can cover">
          {DOMAINS.map((domain) => (
            <li key={domain} className="px-2 py-1 text-xs border-2 border-brutalist-black">
              {domain}
            </li>
          ))}
        </ul>
        <p className="font-mono text-sm mb-12 max-w-[60ch]">{booking.availability}</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {booking.offers.map((offer) => {
            const url = bookingUrl(offer);
            return (
              <article
                key={offer.slug}
                id={`offer-${offer.slug}`}
                className="border-4 border-brutalist-black p-6 flex flex-col scroll-mt-28"
              >
                <p className="font-mono text-xs uppercase tracking-widest text-brutalist-accent mb-2">
                  {offer.duration}
                </p>
                <h3 className="text-2xl font-black uppercase leading-tight mb-2 md:min-h-[2.5em]">{offer.name}</h3>
                <p className="text-4xl font-black uppercase mb-4">{formatPrice(offer.price)}</p>
                <p className="font-mono text-sm leading-relaxed mb-3">{offer.summary}</p>
                <p className="font-mono text-sm leading-relaxed mb-8">
                  <span className="font-bold">You leave with:</span> {offer.outcome}
                </p>
                {url ? (
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="brutalist-button mt-auto inline-flex items-center justify-center gap-2"
                  >
                    Book
                    <span className="sr-only"> {offer.name} on Cal.com (opens in a new tab)</span>
                    <FiArrowUpRight aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      requestContact(`Booking request: ${offer.name} (${offer.duration})\n\nWhat I'd like help with: `)
                    }
                    className="brutalist-button mt-auto"
                  >
                    Request a slot
                  </button>
                )}
              </article>
            );
          })}
        </div>

        <p className="font-mono text-xs mt-8">
          {calendarLive ? booking.note : "I'll reply with available times and rates."}
        </p>
      </div>
    </section>
  );
}
