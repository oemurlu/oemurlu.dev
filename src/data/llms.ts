import { EDUCATION, LINKS, PROJECTS, SITE, STACK, VOLUNTEERING, WORK } from "./site";

/* plain Markdown summaries of the site for AI assistants (https://llmstxt.org) */

const links = LINKS.map((l) => `- [${l.label}](${l.href})`).join("\n");
const background = [
  ...WORK.map((e) => `- **${e.role}**, ${e.org} (${e.date}). ${e.note}`),
  ...EDUCATION.map((e) => `- **${e.role}**, ${e.org} (${e.date}). ${e.note}`),
  `- **${VOLUNTEERING.role}**, [${VOLUNTEERING.name}](${VOLUNTEERING.href}), ${VOLUNTEERING.org} (${VOLUNTEERING.date}). ${VOLUNTEERING.note}`,
].join("\n");
const where = (p: (typeof PROJECTS)[number]) => (p.store ? "App Store" : "GitHub");

export function llmsTxt() {
  return `# ${SITE.name}

> ${SITE.name} (${SITE.handle}) is an iOS developer and computer engineer. ${SITE.bio}

Site: ${SITE.url}/ · Full details for every project: ${SITE.url}/llms-full.txt

## Projects

${PROJECTS.map((p) => `- [${p.name}](${p.link}) (${p.year}, ${where(p)}): ${p.sub}`).join("\n")}

## Background

${background}

## Tech stack

${STACK.map(([k, v]) => `- ${k}: ${v.join(", ")}`).join("\n")}

## Contact

${links}
`;
}

export function llmsFullTxt() {
  const projects = PROJECTS.map((p) => {
    const did = p.did.length ? `\nWhat I did:\n${p.did.map(([k, v]) => `- ${k}: ${v}`).join("\n")}\n` : "";
    return `### ${p.name}

- ${where(p)}: ${p.link}
- Year: ${p.year}${p.tag ? `\n- Note: ${p.tag}` : ""}
- Platform: iOS

${p.sub}
${did}
Stack: ${p.stack.join(", ")}
`;
  }).join("\n");
  return `${llmsTxt().replace(/\n## Projects[\s\S]*?\n## Background/, "\n## Background")}
## Projects in detail

${projects}`;
}
