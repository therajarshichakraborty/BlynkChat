import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";
import { PrismaClient, type Prisma, type Tone } from "./generated/client";

try {
  process.loadEnvFile();
} catch {}

const rawConnectionString = process.env.DATABASE_URL;
if (!rawConnectionString) throw new Error("DATABASE_URL is not set.");
const connectionUrl = new URL(rawConnectionString);
if (
  ["prefer", "require", "verify-ca"].includes(
    connectionUrl.searchParams.get("sslmode") ?? "",
  )
)
  connectionUrl.searchParams.set("sslmode", "verify-full");
const connectionString = connectionUrl.toString();

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

const demoPassword = "password123";

const emailDomain = "relay.dev";

const people: {
  username: string;
  name: string;
  tone: Tone;
  title: string;
  location: string;
  bio: string;
}[] = [
  {
    username: "arjun",
    name: "Arjun Dey",
    tone: "BLUE",
    title: "Product Engineer",
    location: "Kolkata",
    bio: "Product engineer in Kolkata. Building calm software.",
  },
  {
    username: "ananya",
    name: "Ananya Sharma",
    tone: "BLUE",
    title: "Product Designer",
    location: "Bengaluru",
    bio: "Designing onboarding flows and empty states that feel kind.",
  },
  {
    username: "kabir",
    name: "Kabir Malhotra",
    tone: "VIOLET",
    title: "Design Engineer",
    location: "Delhi",
    bio: "Motion tokens, springs and choreography.",
  },
  {
    username: "meera",
    name: "Meera Iyer",
    tone: "TEAL",
    title: "Frontend Lead",
    location: "Chennai",
    bio: "Web platform nerd. Container queries enjoyer.",
  },
  {
    username: "rohan",
    name: "Rohan Mehta",
    tone: "CYAN",
    title: "iOS Engineer",
    location: "Pune",
    bio: "Shipping TestFlight builds at odd hours.",
  },
  {
    username: "isha",
    name: "Isha Verma",
    tone: "PINK",
    title: "Motion Designer",
    location: "Mumbai",
    bio: "240ms with a soft overshoot.",
  },
  {
    username: "dev",
    name: "Dev Kapoor",
    tone: "PURPLE",
    title: "Backend Engineer",
    location: "Hyderabad",
    bio: "Queues, migrations and boring infrastructure.",
  },
  {
    username: "aarav",
    name: "Aarav Singh",
    tone: "ORANGE",
    title: "Community Manager",
    location: "Jaipur",
    bio: "Bringing builders together, one hackathon at a time.",
  },
  {
    username: "nikhil",
    name: "Nikhil Rao",
    tone: "SLATE",
    title: "Platform Engineer",
    location: "Bengaluru",
    bio: "Caches all the way down.",
  },
  {
    username: "sara",
    name: "Sara Thomas",
    tone: "AMBER",
    title: "Content Designer",
    location: "Kochi",
    bio: "Words that help people get things done.",
  },
];

type Seeded = Record<string, string>;

function minutesAgo(minutes: number) {
  return new Date(Date.now() - minutes * 60_000);
}

async function createUsers(): Promise<Seeded> {
  const password = await hashPassword(demoPassword);
  const ids: Seeded = {};
  for (const person of people) {
    const user = await db.user.create({
      data: {
        name: person.name,
        email: `${person.username}@${emailDomain}`,
        emailVerified: true,
        username: person.username,
        displayUsername: person.username,
        bio: person.bio,
        title: person.title,
        location: person.location,
        tone: person.tone,
        settings: { create: {} },
        accounts: {
          create: {
            providerId: "credential",
            accountId: person.username,
            password,
          },
        },
      },
      select: { id: true },
    });
    await db.account.updateMany({
      where: { userId: user.id },
      data: { accountId: user.id },
    });
    ids[person.username] = user.id;
  }
  return ids;
}

function idOf(ids: Seeded, username: string) {
  const id = ids[username];
  if (!id) throw new Error(`Missing seeded user ${username}.`);
  return id;
}

type Line = { from: string; body: string; at: number };

async function addMessages(conversationId: string, ids: Seeded, lines: Line[]) {
  const data: Prisma.MessageCreateManyInput[] = lines.map((line, index) => ({
    conversationId,
    senderId: idOf(ids, line.from),
    clientId: `seed-${conversationId}-${index}`,
    body: line.body,
    createdAt: minutesAgo(line.at),
  }));
  await db.message.createMany({ data });
  const last = lines.at(-1);
  if (last)
    await db.conversation.update({
      where: { id: conversationId },
      data: { lastMessageAt: minutesAgo(last.at) },
    });
}

async function createDirect(ids: Seeded, a: string, b: string, lines: Line[]) {
  const [first, second] = [idOf(ids, a), idOf(ids, b)];
  const conversation = await db.conversation.create({
    data: {
      type: "DIRECT",
      directKey: [first, second].sort().join(":"),
      createdById: first,
      members: {
        create: [{ userId: first, lastReadAt: new Date() }, { userId: second }],
      },
    },
    select: { id: true },
  });
  await addMessages(conversation.id, ids, lines);
}

type GroupSeed = {
  title: string;
  description: string;
  tone: Tone;
  owner: string;
  admins: string[];
  members: string[];
  lines: Line[];
};

async function createGroup(
  ids: Seeded,
  { title, description, tone, owner, admins, members, lines }: GroupSeed,
) {
  const ownerId = idOf(ids, owner);
  const created = minutesAgo(Math.max(...lines.map((line) => line.at)) + 5);
  const conversation = await db.conversation.create({
    data: {
      type: "GROUP",
      title,
      description,
      tone,
      createdById: ownerId,
      createdAt: created,
      members: {
        create: [
          {
            userId: ownerId,
            role: "OWNER",
            joinedAt: created,
            lastReadAt: new Date(),
          },
          ...admins.map((username) => ({
            userId: idOf(ids, username),
            role: "ADMIN" as const,
            joinedAt: created,
          })),
          ...members.map((username) => ({
            userId: idOf(ids, username),
            joinedAt: created,
          })),
        ],
      },
    },
    select: { id: true },
  });
  const ownerName =
    people.find((person) => person.username === owner)?.name.split(" ")[0] ??
    "Someone";
  await db.message.create({
    data: {
      conversationId: conversation.id,
      senderId: ownerId,
      clientId: `seed-${conversation.id}-created`,
      kind: "SYSTEM",
      body: `${ownerName} created the group “${title}”`,
      systemData: { type: "group.created" },
      createdAt: created,
    },
  });
  await addMessages(conversation.id, ids, lines);
}

async function main() {
  const existing = await db.user.count({
    where: { email: { endsWith: `@${emailDomain}` } },
  });
  if (existing > 0) {
    console.log("Demo accounts already exist. Nothing to seed.");
    return;
  }
  const ids = await createUsers();

  await createDirect(ids, "arjun", "ananya", [
    {
      from: "ananya",
      body: "Did you get a chance to look at the new onboarding flow?",
      at: 95,
    },
    {
      from: "arjun",
      body: "Just did. The second step feels a bit long.",
      at: 90,
    },
    {
      from: "ananya",
      body: "Agreed. I can split it into two screens.",
      at: 88,
    },
    { from: "arjun", body: "Perfect, send it over when it's ready", at: 12 },
  ]);
  await createDirect(ids, "arjun", "dev", [
    {
      from: "dev",
      body: "Migration is done, everything looks green.",
      at: 240,
    },
    { from: "arjun", body: "Nice work. Thanks for staying late.", at: 235 },
  ]);
  await createDirect(ids, "arjun", "rohan", [
    { from: "rohan", body: "New TestFlight build is up.", at: 150 },
    { from: "arjun", body: "Installing it now.", at: 145 },
  ]);
  await createDirect(ids, "arjun", "isha", [
    { from: "isha", body: "Sent you the new transition timings.", at: 400 },
    { from: "arjun", body: "They feel great, thank you!", at: 390 },
  ]);
  await createDirect(ids, "arjun", "nikhil", [
    { from: "nikhil", body: "Cache hit rate is up to 97% now", at: 600 },
  ]);
  await createDirect(ids, "kabir", "ananya", [
    {
      from: "kabir",
      body: "Can we pair on the motion tokens tomorrow?",
      at: 60,
    },
    { from: "ananya", body: "Sure, 11 works for me.", at: 55 },
  ]);

  await createGroup(ids, {
    title: "Weekend Hikers",
    description: "Trails, snacks and sunrise photos.",
    tone: "ORANGE",
    owner: "aarav",
    admins: [],
    members: ["arjun", "isha", "sara"],
    lines: [
      { from: "aarav", body: "Anyone up for a hike on Saturday?", at: 180 },
      { from: "isha", body: "Count me in!", at: 170 },
      { from: "arjun", body: "I'll bring snacks.", at: 30 },
    ],
  });
  await createGroup(ids, {
    title: "Product Launch",
    description: "Everything for the launch week.",
    tone: "CYAN",
    owner: "arjun",
    admins: ["dev"],
    members: ["ananya", "rohan", "sara"],
    lines: [
      {
        from: "arjun",
        body: "Launch checklist is pinned in the doc.",
        at: 300,
      },
      { from: "sara", body: "Release notes are ready for review.", at: 280 },
      { from: "dev", body: "Servers are scaled up for tomorrow.", at: 45 },
    ],
  });
  await createGroup(ids, {
    title: "Design Engineers",
    description: "Where design meets code.",
    tone: "VIOLET",
    owner: "kabir",
    admins: ["ananya"],
    members: ["arjun", "meera", "rohan", "isha", "dev"],
    lines: [
      {
        from: "meera",
        body: "Container queries landed in the component library.",
        at: 500,
      },
      { from: "kabir", body: "Finally! Updating the cards now.", at: 495 },
    ],
  });

  console.log(
    `Seeded ${people.length} demo accounts. Log in as any of: ${people.map((person) => person.username).join(", ")} (password: ${demoPassword}).`,
  );
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
