import Image from "next/image";
import { FiGithub, FiLinkedin, FiYoutube } from "react-icons/fi";
import { FaXTwitter } from "react-icons/fa6";
import { links, profile } from "@/content/site";
import { tilt } from "@/utils/styles";

const SOCIALS = [
  { label: "GitHub", url: links.github, Icon: FiGithub },
  { label: "LinkedIn", url: links.linkedin, Icon: FiLinkedin },
  { label: "X (Twitter)", url: links.x, Icon: FaXTwitter },
  { label: "YouTube", url: links.youtube, Icon: FiYoutube },
];

export default function About() {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const [first, last] = profile.name.toUpperCase().split(" ");

  return (
    <section id="about" className="pt-4 pb-24 scroll-mt-28">
      <div className="brutalist-container" style={{ padding: "clamp(1.5rem, 4vw, 3rem)" }}>
        <div className="brutalist-grid items-start">
          <div className="col-span-12 lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:row-span-2">
            <h1 className="massive-headline hero-name mb-8">
              <span className="block">{first}</span>
              <span className="block">{last}</span>
            </h1>

            <p className="uppercase font-bold tracking-wider sm:tracking-widest text-sm sm:text-lg mb-6">
              {[...profile.roles, profile.location].map((role, i) => (
                <span key={role} className="block sm:inline">
                  {i > 0 && (
                    <>
                      <span className="sr-only">, </span>
                      <span className="hidden sm:inline text-brutalist-accent" aria-hidden="true">
                        {" / "}
                      </span>
                    </>
                  )}
                  <span className="whitespace-nowrap">{role}</span>
                </span>
              ))}
            </p>

            <p className="font-mono text-lg sm:text-xl leading-snug mb-10 max-w-[40ch]">{profile.summary}</p>

            <ul className="flex flex-wrap gap-6 mb-10" aria-label="How Francis describes himself">
              {profile.traits.map((trait, i) => (
                <li key={trait} className="rotate-random" style={tilt(i)}>
                  <span className="bitmap-text text-2xl sm:text-3xl uppercase font-bold">{trait}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-6">
              <a href="#consult" className="brutalist-button">
                Book a session
              </a>
              <ul className="flex flex-wrap gap-4" aria-label="Elsewhere">
                {SOCIALS.map(({ label, url, Icon }) => (
                  <li key={label}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      title={label}
                      className="inline-flex border-4 border-brutalist-black p-3 hover:bg-brutalist-black hover:text-brutalist-white transition-colors"
                    >
                      <Icon size={22} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="col-span-12 order-first lg:order-none lg:col-span-5 lg:col-start-8 lg:row-start-1 mb-8 lg:mb-0">
            <div className="relative mx-auto max-w-[18rem] sm:max-w-[22rem] lg:max-w-none">
              <Image
                src={`${basePath}/me-without-glasses.svg`}
                alt="Hand-drawn caricature of Francis Johny"
                width={800}
                height={800}
                className="w-full h-auto"
                priority
              />
              <Image
                src={`${basePath}/me.svg`}
                alt=""
                aria-hidden="true"
                width={800}
                height={800}
                className="w-full h-auto absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-300"
                priority
              />
            </div>
          </div>

          <div className="col-span-12 lg:col-span-5 lg:col-start-8 lg:row-start-2 mt-10 lg:mt-6">
            <div className="brutalist-container" style={{ transform: "rotate(3deg)" }}>
              <div
                className="glitch-text text-2xl sm:text-3xl mb-2 font-bold uppercase"
                data-text="—Warning—"
                style={{ color: "#ff0000" }}
              >
                —Warning—
              </div>
              <div className="terminal-text p-4 bg-brutalist-black">
                <p className="text-lg">
                  {profile.motto.map((line) => (
                    <span key={line} className="block mb-4">
                      &gt; {line}
                    </span>
                  ))}
                  <span className="block">
                    &gt; <span className="cursor-blink" aria-hidden="true">_</span>
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
