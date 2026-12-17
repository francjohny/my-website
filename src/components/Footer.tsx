import { links } from "@/content/site";

export default function Footer() {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

  return (
    <footer className="border-t-8 border-brutalist-black py-12 px-6">
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-brutalist-black font-mono">
            © {new Date().getFullYear()} FRANCIS JOHNY
          </div>
          <ul className="flex flex-wrap justify-center gap-6 font-mono text-sm uppercase tracking-widest">
            <li>
              <a
                href={links.coffee}
                target="_blank"
                rel="noopener noreferrer"
                className="border-b-2 border-current hover:text-brutalist-accent"
              >
                Buy me a coffee
              </a>
            </li>
            <li>
              <a
                href={`${basePath}/llms.txt`}
                className="border-b-2 border-current hover:text-brutalist-accent"
              >
                llms.txt
              </a>
            </li>
          </ul>
          <div className="font-bold text-brutalist-accent">
            RAW. UNFILTERED. DIGITAL.
          </div>
        </div>
      </div>
    </footer>
  );
}
