import { Space_Grotesk } from "next/font/google";
import "./globals.css";
import styles from "./styles.module.css";
import TitleChanger from "./components/TitleChanger";
import { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import { getProjects, toMeta } from "@/content/projects";
import { SITE_URL, links, profile } from "@/content/site";

const spaceGrotesk = Space_Grotesk({ subsets: ["latin"] });

const socialImage = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: `${profile.name}: ${[...profile.roles, profile.location].join(" · ")}`,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: profile.name,
  description: profile.bio,
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    url: "/",
    siteName: profile.name,
    title: profile.name,
    description: profile.bio,
    firstName: "Francis",
    lastName: "Johny",
    images: [socialImage],
  },
  twitter: {
    card: "summary_large_image",
    creator: "@francjohny_",
    title: profile.name,
    description: profile.bio,
    images: [socialImage],
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: `${SITE_URL}/`,
  description: profile.bio,
  jobTitle: "Engineering leader",
  address: { "@type": "PostalAddress", addressLocality: "London", addressCountry: "GB" },
  knowsAbout: ["Engineering leadership", "Systems design", "Cloud architecture", "Algorithms", "Machine learning"],
  sameAs: [links.github, links.linkedin, links.x, links.youtube],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="!scroll-smooth">
      <body
        className={`${spaceGrotesk.className} ${styles.main} bg-white text-gray-900 relative pt-24 sm:pt-28`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <TitleChanger />
        {/* Content wrapper */}
        <div className="relative max-w-[90vw] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative z-10">
            <SiteShell projects={getProjects().map(toMeta)}>{children}</SiteShell>
          </div>
        </div>
      </body>
    </html>
  );
}
