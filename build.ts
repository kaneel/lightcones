import { Environment } from "binja";

const RING_URL = "https://lightcones.mynameiskaneel.com/";

type Member = {
  id: string;
  name: string;
  url: string;
  description?: string;
  logo?: string;
  feed?: string;
};

export async function buildSite(ringUrl = RING_URL) {
  const membersJson: unknown = await getMembers();
  const members = new Map<Member>();

  if (!Array.isArray(membersJson)) {
    throw new Error("Members data is not an array");
  }

  if (!membersJson.every(isValidMember)) {
    throw new Error("Members data contains invalid entries");
  }

  membersJson.forEach((member) => {
    if (members.has(member.url)) {
      throw new Error(`Duplicate member URL found: ${member.url}`);
    }
    members.set(member.url, member);
  });

  const binja = new Environment({
    templates: './src', autoescape: true,
  });

  const html = await binja.render('template.html', {
    ringUrl: RING_URL,
    members: membersJson,
  });

  await Bun.write("dist/index.html", html);
  await Bun.write("dist/members.json", JSON.stringify(membersJson, null, 2));

  const logo = Bun.file("src/logo.webp");
  await Bun.write("dist/logo.webp", logo);

  // Bundle & minify the Web Component
  const build = await Bun.build({
    entrypoints: ["./src/webring.ts"],
    outdir: "./dist",
    minify: true,
  });

  if (!build.success) {
    console.error(build.logs);
    process.exit(1);
  }

  console.log(`Built dist/ (${members.length} members)`);
}

if (import.meta.main) {
  await buildSite().catch((err) => {
    console.error("Build error:", err);
    process.exit(1);
  })
}

function isValidMember(data: unknown): data is Member {
  if (typeof data !== 'object' || data === null) {
    return false;
  }

  const member = data as Member;
  return typeof member.id === 'string' &&
    typeof member.name === 'string' &&
    typeof member.url === 'string' &&
    isValidMemberUrl(member) &&
    (member.description === undefined || typeof member.description === 'string') &&
    (member.logo === undefined || typeof member.logo === 'string');
}

function isValidMemberUrl(candidate: { url: string }): boolean {
  if (!candidate.url) {
    return false;
  }

  try {
    const parsed = new URL(candidate.url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

async function getMembers(): Promise<unknown> {
  const file = Bun.file("./src/members.json");
  return await file.json();
}
