import { EDUCATION, LINKS, PROJECTS, SITE, STACK, VOLUNTEERING, WORK } from "./site";

/** schema.org graph for search engines and AI answer engines */
export function schemaGraph(portraitUrl: string) {
  const person = `${SITE.url}/#person`;
  const sameAs = LINKS.filter((l) => !l.href.startsWith("mailto:")).map((l) => l.href);
  const knowsAbout = [...new Set(STACK.filter(([k]) => k !== "languages").flatMap(([, v]) => v))];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": person,
        name: SITE.name,
        alternateName: SITE.handle,
        jobTitle: "iOS Developer",
        description: SITE.bio,
        url: `${SITE.url}/`,
        image: portraitUrl,
        email: `mailto:${SITE.email}`,
        sameAs,
        knowsAbout,
        knowsLanguage: ["tr", "en"],
        worksFor: { "@type": "Organization", name: WORK[0].org.split(" · ")[0] },
        hasOccupation: { "@type": "Occupation", name: "iOS Developer", skills: knowsAbout.slice(0, 12).join(", ") },
        alumniOf: {
          "@type": "CollegeOrUniversity",
          name: EDUCATION[0].org.split(" · ")[0],
          sameAs: "https://www.pau.edu.tr",
        },
        memberOf: { "@type": "Organization", name: VOLUNTEERING.name, url: VOLUNTEERING.href },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE.url}/#website`,
        url: `${SITE.url}/`,
        name: "oemurlu.dev",
        inLanguage: "en",
        author: { "@id": person },
      },
      {
        "@type": "ProfilePage",
        "@id": `${SITE.url}/#profile`,
        url: `${SITE.url}/`,
        name: SITE.title,
        description: SITE.description,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE.url}/#website` },
        mainEntity: { "@id": person },
        dateModified: new Date().toISOString().split(".")[0] + "Z",
        hasPart: PROJECTS.map((p) => ({ "@id": `${SITE.url}/#${p.id}` })),
      },
      ...PROJECTS.map((p) =>
        p.store || p.platform === "macOS"
          ? {
              "@type": p.store ? "MobileApplication" : "SoftwareApplication",
              "@id": `${SITE.url}/#${p.id}`,
              name: p.name,
              description: p.sub,
              operatingSystem: p.platform ?? "iOS",
              installUrl: p.link,
              url: p.link,
              author: { "@id": person },
              keywords: p.stack.join(", "),
            }
          : {
              "@type": "SoftwareSourceCode",
              "@id": `${SITE.url}/#${p.id}`,
              name: p.name,
              description: p.sub,
              codeRepository: p.link,
              programmingLanguage: "Swift",
              runtimePlatform: "iOS",
              author: { "@id": person },
              keywords: p.stack.join(", "),
            },
      ),
    ],
  };
}
