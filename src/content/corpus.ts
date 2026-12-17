import { getOpenSource } from "./github";
import { getProjects, type Project } from "./projects";
import {
  DOMAINS,
  MCP_URL,
  PROJECTS_NOTE,
  SITE_URL,
  anchors,
  booking,
  bookingUrl,
  formatPrice,
  links,
  profile,
  projectBookingUrl,
  projectOffers,
  thisSite,
  waysIn,
  type Library,
  type Offer,
  type ProjectMeta,
} from "./site";

const elsewhere = [
  `- [GitHub](${links.github})`,
  `- [LinkedIn](${links.linkedin})`,
  `- [X (Twitter)](${links.x})`,
  `- [YouTube](${links.youtube})`,
  `- [Contact form](${anchors.contact})`,
];

const absolute = (url: string) => (url.startsWith("/") ? `${SITE_URL}${url}` : url);

const howToBook = (offer: Offer) => {
  const url = bookingUrl(offer);
  if (!url) return `Request a slot through the contact form at ${anchors.contact}.`;
  return [
    `Price: ${formatPrice(offer.price)}.`,
    `Book at ${url}, which shows the available times.`,
    offer.confirmed ? "Francis confirms each booking personally." : "Booking is instant.",
  ].join(" ");
};

const projectSessions = (project: ProjectMeta) =>
  projectOffers.map((offer) => ({
    slug: offer.slug,
    name: offer.name,
    duration: offer.duration,
    price: offer.price,
    priceLabel: formatPrice(offer.price),
    deliverable: offer.deliverable ?? null,
    ifDeciding: project.session.decide ?? null,
    ifReviewing: project.session.review ?? null,
    covers: project.session.decide || project.session.review ? null : offer.outcome,
    bookingUrl: projectBookingUrl(offer, project) ?? null,
  }));

const sessionLine = (s: ReturnType<typeof projectSessions>[number]) =>
  [
    `${s.name} on this (${s.duration}, ${s.priceLabel})${s.deliverable ? `, ending with a ${s.deliverable.toLowerCase()}` : ""}.`,
    s.ifDeciding && `If you're still deciding: ${s.ifDeciding}`,
    s.ifReviewing && `If you have a design: ${s.ifReviewing}`,
    s.covers,
    s.bookingUrl && `Book at ${s.bookingUrl}`,
  ]
    .filter(Boolean)
    .join(" ");

const libraryLine = (projects: Project[], l: Library) => {
  const project = projects.find((p) => p.slug === l.project);
  const status = l.url ? `published: ${l.url}` : "not published yet";
  return `- ${l.name} (${status}${project ? `; part of ${project.title}` : ""}): ${l.summary}`;
};

const machineReadable = [
  `- Full text: ${SITE_URL}/llms-full.txt`,
  `- Structured data: ${SITE_URL}/site.json`,
  ...(MCP_URL ? [`- MCP server (Streamable HTTP): ${MCP_URL}`] : []),
];

export async function buildLlmsTxt(): Promise<string> {
  const projects = getProjects();
  const libraries = await getOpenSource();
  return [
    `# ${profile.name}`,
    "",
    `> ${profile.bio}`,
    "",
    "## Projects",
    PROJECTS_NOTE,
    ...projects.map(
      (p) => `- [${p.headline}](${anchors.project(p.slug)}) (${p.title}; ${p.domains.join(", ")}): ${p.summary}`,
    ),
    "",
    "## Open source",
    ...libraries.map((l) => libraryLine(projects, l)),
    "",
    "## Book a session",
    `${booking.pitch} Areas: ${DOMAINS.join(", ")}. ${booking.availability}`,
    ...booking.offers.map(
      (o) => `- [${o.name}](${bookingUrl(o) ?? anchors.consult}) (${o.duration}, ${formatPrice(o.price)}): ${o.summary}`,
    ),
    "",
    "## This site",
    thisSite.summary,
    ...machineReadable,
    "",
    "## Elsewhere",
    ...elsewhere,
    "",
  ].join("\n");
}

export async function buildLlmsFullTxt(): Promise<string> {
  const projects = getProjects();
  const libraries = await getOpenSource();
  return [
    `# ${profile.name}`,
    "",
    `Source: ${anchors.about}`,
    "",
    profile.bio,
    "",
    `Roles: ${profile.roles.join("; ")}.`,
    `Based in: ${profile.location}.`,
    `Describes himself as: ${profile.traits.join(", ")}.`,
    `Motto, from the site: ${profile.motto.join(" / ")}`,
    "",
    "## Projects",
    `Source: ${anchors.projects}`,
    "",
    PROJECTS_NOTE,
    "",
    ...projects.flatMap((p) => {
      return [
        `### ${p.headline} (${p.title})`,
        `Source: ${anchors.project(p.slug)}`,
        p.summary,
        `Areas: ${p.domains.join(", ")}.`,
        `Open to: ${waysIn(p).join(", ")}.`,
        ...projectSessions(p).map(sessionLine),
        ...(p.lookingFor ? [`Looking for collaborators: ${p.lookingFor}`] : []),
        ...(p.measuredBy ? [`How it will be measured: ${p.measuredBy}`] : []),
        `Stack: ${p.stack.join(", ")}.`,
        ...p.links.map((l) => `${l.label}: ${absolute(l.url)}`),
        "",
        p.body.replace(/^## /gm, "#### "),
        "",
      ];
    }),
    "To build a project with Francis, use the contact form.",
    "",
    "## Open source libraries",
    `Source: ${anchors.code}`,
    "",
    ...libraries.map((l) => libraryLine(projects, l)),
    "",
    "## Book a session",
    `Source: ${anchors.consult}`,
    "",
    booking.pitch,
    `Areas: ${DOMAINS.join(", ")}.`,
    booking.availability,
    "",
    ...booking.offers.flatMap((o) => [
      `### ${o.name} (${o.duration}, ${formatPrice(o.price)})`,
      o.summary,
      `Outcome: ${o.outcome}`,
      howToBook(o),
      "",
    ]),
    "## Contact and links",
    "",
    `The best way to reach Francis is the contact form at ${anchors.contact}.`,
    ...elsewhere,
    "",
    "## About this site",
    `Source: ${anchors.thisSite}`,
    "",
    thisSite.summary,
    `The assistant answers only from this file (${SITE_URL}/llms-full.txt), using an OpenAI model behind a Cloudflare Worker. Questions are sent to OpenAI to generate answers; the site itself does not store them.`,
    ...machineReadable,
    "",
  ].join("\n");
}

export async function buildSiteJson() {
  const projects = getProjects();
  const libraries = await getOpenSource();
  return {
    name: profile.name,
    url: `${SITE_URL}/`,
    bio: profile.bio,
    roles: profile.roles,
    location: profile.location,
    summary: profile.summary,
    links: { ...links, contact: anchors.contact },
    domains: DOMAINS,
    projectsNote: PROJECTS_NOTE,
    projects: projects.map((p) => ({
      slug: p.slug,
      title: p.title,
      headline: p.headline,
      summary: p.summary,
      domains: p.domains,
      openTo: waysIn(p),
      lookingFor: p.lookingFor ?? null,
      sessions: projectSessions(p),
      stack: p.stack,
      measuredBy: p.measuredBy ?? null,
      links: p.links.map((l) => ({ ...l, url: absolute(l.url) })),
      url: anchors.project(p.slug),
      body: p.body,
    })),
    code: libraries.map((l) => ({
      ...l,
      published: Boolean(l.url),
      projectTitle: projects.find((p) => p.slug === l.project)?.title ?? null,
    })),
    booking: {
      pitch: booking.pitch,
      areas: DOMAINS,
      availability: booking.availability,
      note: booking.note,
      url: anchors.consult,
      offers: booking.offers.map((o) => ({
        ...o,
        currency: "GBP",
        priceLabel: formatPrice(o.price),
        bookingUrl: bookingUrl(o) ?? null,
        howToBook: howToBook(o),
      })),
    },
    thisSite: { ...thisSite, url: anchors.thisSite, llmsTxt: `${SITE_URL}/llms.txt` },
    mcp: MCP_URL ?? null,
  };
}
