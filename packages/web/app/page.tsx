import Link from "next/link";
import { Wand2, Search, Download, ArrowRight } from "lucide-react";

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div
      className="rounded-xl border p-6 transition-all duration-200 hover:shadow-lg"
      style={{
        backgroundColor: "var(--color-card)",
        borderColor: "var(--color-border)",
      }}
    >
      <div
        className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg"
        style={{ backgroundColor: "var(--color-primary-light)" }}
      >
        {icon}
      </div>
      <h3 className="mb-2 text-lg font-semibold">{title}</h3>
      <p style={{ color: "var(--color-text-secondary)" }} className="text-sm leading-relaxed">
        {description}
      </p>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      {/* Hero Section */}
      <section className="text-center">
        <div
          className="mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium"
          style={{
            borderColor: "var(--color-border)",
            color: "var(--color-primary)",
            backgroundColor: "var(--color-primary-light)",
          }}
        >
          <Wand2 className="h-4 w-4" />
          Open Source Generator
        </div>
        <h1 className="mb-4 text-5xl font-bold tracking-tight sm:text-6xl">
          CLAUDE.md{" "}
          <span style={{ color: "var(--color-primary)" }}>Generator</span>
        </h1>
        <p
          className="mx-auto mb-8 max-w-2xl text-lg leading-relaxed"
          style={{ color: "var(--color-text-secondary)" }}
        >
          Generate structured, customizable instruction files for AI coding
          assistants. Tailored to your stack, your team, your workflow.
        </p>
        <Link
          href="/generate"
          className="inline-flex items-center gap-2 rounded-lg px-6 py-3 text-base font-semibold text-white transition-colors"
          style={{ backgroundColor: "var(--color-primary)" }}
        >
          Start Generating
          <ArrowRight className="h-5 w-5" />
        </Link>
      </section>

      {/* Feature Cards */}
      <section className="mt-20 grid gap-6 sm:grid-cols-3">
        <FeatureCard
          icon={<Wand2 className="h-6 w-6" style={{ color: "var(--color-primary)" }} />}
          title="Smart Templates"
          description="Handlebars templates adapt to your stack. Choose from 14 modules covering git workflow, testing, security, API design, and more."
        />
        <FeatureCard
          icon={<Search className="h-6 w-6" style={{ color: "var(--color-primary)" }} />}
          title="Auto-Detection"
          description="Point it at a project directory and it detects language, framework, database, and infrastructure automatically."
        />
        <FeatureCard
          icon={<Download className="h-6 w-6" style={{ color: "var(--color-primary)" }} />}
          title="Multi-Format Export"
          description="Export to CLAUDE.md, .cursorrules, AGENTS.md, or .windsurfrules. One config, every AI assistant format."
        />
      </section>

      {/* How It Works */}
      <section className="mt-24">
        <h2 className="mb-10 text-center text-3xl font-bold">How It Works</h2>
        <div className="grid gap-8 sm:grid-cols-3">
          {[
            {
              step: "1",
              title: "Configure",
              desc: "Choose your domain, project type, tech stack, and team size.",
            },
            {
              step: "2",
              title: "Select Modules",
              desc: "Pick the modules you need: git, testing, security, CI/CD, and more.",
            },
            {
              step: "3",
              title: "Generate & Export",
              desc: "Generate your markdown and export to any AI assistant format.",
            },
          ].map((item) => (
            <div key={item.step} className="text-center">
              <div
                className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-full text-lg font-bold text-white"
                style={{ backgroundColor: "var(--color-primary)" }}
              >
                {item.step}
              </div>
              <h3 className="mb-2 font-semibold text-lg">{item.title}</h3>
              <p
                className="text-sm"
                style={{ color: "var(--color-text-secondary)" }}
              >
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
