import "dotenv/config";
import bcrypt from "bcryptjs";
import prisma from "../src/prisma.js";

// ---------- Data ----------
const profileData = {
  name: "Maurya Khushi Ramjeet",
  role: "Full Stack Developer",
  tagline:
    "I build fast, scalable web products — from polished React interfaces to payments, real-time systems and LLM-powered features.",
  about: [
    "I'm a full stack developer with 1.3 years of experience shipping complete features — responsive interfaces in React and Next.js, APIs, SQL and NoSQL databases, and the integrations that make products real.",
    "I focus on payment gateways, real-time communication with Socket.IO, and AI features using LLMs and retrieval-augmented generation (RAG).",
  ],
  experienceYears: 1.3,
  email: "mauryakhushiramjeet@gmail.com",
  phone: "9265842202",
  github: "https://github.com/mauryakhushiramjeet",
  linkedin: "",
  available: true,
};

const skillsData = [
  { group: "Frontend", items: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"] },
  { group: "Backend & Data", items: ["Node.js", "SQL", "NoSQL", "PostgreSQL", "MongoDB", "Prisma", "Mongoose", "pgvector"] },
  { group: "Real-time & Payments", items: ["Socket.IO", "Stripe", "Razorpay", "Webhooks", "Subscriptions"] },
  { group: "AI", items: ["AI Integration", "OpenAI", "LLM", "RAG", "Speech-to-Text", "Vector Search"] },
];

const servicesData = [
  { title: "Full Stack Web Apps", text: "End-to-end products with Next.js, Prisma and PostgreSQL or MongoDB.", icon: "layers" },
  { title: "Payment Integration", text: "Secure checkout, subscriptions, renewals and webhook handling with Stripe and other gateways.", icon: "card" },
  { title: "Real-time Features", text: "Chat, live agent–customer communication and notifications powered by Socket.IO.", icon: "radio" },
  { title: "RAG & LLM Apps", text: "Document Q&A, chatbots and AI assistants grounded in your own data.", icon: "cpu" },
];

const projectsData = [
  {
    title: "Engage AI",
    text: "AI customer-engagement platform with Stripe subscriptions (purchase, auto-renewal, cancellation), webhook-driven billing, and role-based access. Includes RAG with OpenAI models, speech-to-text via LLM, and real-time communication between agents and humans.",
    tags: ["Stripe", "PostgreSQL", "Prisma", "Webhooks", "RAG", "OpenAI", "Speech-to-Text", "Socket.IO", "RBAC"],
  },
  {
    title: "Gir Organic",
    text: "Full CRM with a sales management team module. Global search lets users find answers with AI; unanswered questions are logged as unanswered queries and answered later by the sales support team. Admin-managed user permission module.",
    tags: ["React", "TypeScript", "Tailwind CSS", "Prisma", "PostgreSQL", "pgvector", "RAG", "LLM"],
  },
];

const experienceData = [
  {
    role: "Full Stack Developer",
    org: "Tecocraft Infusion",
    period: "2025 — Present",
    text: "Building Engage AI and Gir Organic end to end: React/TypeScript UIs, Prisma + PostgreSQL data layers, Stripe billing, real-time features and RAG/LLM integrations.",
  },
];

// ---------- Helpers ----------
const withOrder = (rows) => rows.map((row, i) => ({ ...row, order: i + 1 }));

async function seedIfEmpty(model, rows) {
  if ((await prisma[model].count()) > 0) return console.log(`- ${model}: skipped (already has data)`);
  await prisma[model].createMany({ data: withOrder(rows) });
  console.log(`- ${model}: seeded ${rows.length}`);
}

// ---------- Seeders ----------
async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required");

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.admin.upsert({
    where: { email: email.toLowerCase() },
    create: { email: email.toLowerCase(), passwordHash },
    update: { passwordHash },
  });
  console.log("- admin: upserted");
}

async function seedProfile() {
  await prisma.profile.upsert({ where: { id: 1 }, create: { id: 1, ...profileData }, update: {} });
  console.log("- profile: ready");
}

const seedSkills = () => seedIfEmpty("skill", skillsData);
const seedServices = () => seedIfEmpty("service", servicesData);
const seedProjects = () => seedIfEmpty("project", projectsData);
const seedExperience = () => seedIfEmpty("experience", experienceData);

// ---------- Main ----------
async function main() {
  await seedAdmin();
  await seedProfile();
  await seedSkills();
  await seedServices();
  await seedProjects();
  await seedExperience();
  console.log("Seeding done");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
