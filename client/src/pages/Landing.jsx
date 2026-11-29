
import { Link } from "react-router-dom";
import { Sparkles, Compass, PenSquare, Wand2 } from "lucide-react";

const mockCards = [
  { title: "The quiet grid: minimalist UI patterns", tag: "Technology", rotate: "-rotate-3" },
  { title: "Goa on a weekday: a slow travel diary", tag: "Travel", rotate: "rotate-2" },
  { title: "Five plating tricks from home cooks", tag: "Food", rotate: "-rotate-1" },
];

export default function Landing() {
  return (
    <div className="max-w-6xl mx-auto px-5">
      {/* Hero */}
      <section className="grid md:grid-cols-2 gap-10 items-center pt-16 pb-24">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-700 dark:text-primary-200 bg-primary-50 dark:bg-primary-900/40 px-3 py-1.5 rounded-full">
            <Sparkles size={13} /> AI-assisted writing, built in
          </span>

          <h1 className="mt-5 font-display font-extrabold text-4xl md:text-5xl leading-tight">
            Write it once.
            <br />
            Let the right people find it.
          </h1>

          <p className="mt-5 text-ink-muted dark:text-ink-muted-dark text-lg max-w-md">
            BlogSphere is where creators publish articles, images and video —
            and a simple recommendation feed makes sure the right readers
            actually see it.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register" className="btn-primary text-base px-6 py-3">
              Get started free
            </Link>

            <Link to="/login" className="btn-secondary text-base px-6 py-3">
              Explore content
            </Link>
          </div>
        </div>

        {/* Floating card collage */}
        <div className="relative h-80 hidden md:block">
          {mockCards.map((c, i) => (
            <div
              key={c.title}
              className={`card absolute w-64 p-4 ${c.rotate}`}
              style={{
                top: `${i * 70}px`,
                left: `${i * 60}px`,
                zIndex: i,
              }}
            >
              <span
                className="text-[11px] font-medium px-2 py-0.5 rounded-full"
                style={{
                  background: "rgba(88,80,236,0.1)",
                  color: "#5850EC",
                }}
              >
                {c.tag}
              </span>

              <p className="mt-2 font-display font-semibold text-sm leading-snug">
                {c.title}
              </p>

              <div className="mt-3 h-24 rounded-control bg-gradient-to-br from-primary-100 to-accent-100 dark:from-primary-900 dark:to-accent-900" />
            </div>
          ))}
        </div>
      </section>

      {/* Feature highlights */}
      <section className="grid sm:grid-cols-3 gap-5 pb-20">
        <FeatureCard
          icon={<PenSquare size={18} />}
          title="Create anything"
          body="Articles, images, video posts and polls — one editor, one flow."
        />

        <FeatureCard
          icon={<Wand2 size={18} />}
          title="AI writing assistant"
          body="Fix grammar, polish a draft, or generate a title and tags in one click. You stay in control before anything publishes."
        />

        <FeatureCard
          icon={<Compass size={18} />}
          title="Personalized discovery"
          body="A For You feed built from what you follow, like and read — not a black box."
        />
      </section>
    </div>
  );
}

function FeatureCard({ icon, title, body }) {
  return (
    <Link
      to="/login"
      className="card p-6 block cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary"
    >
      <span className="h-9 w-9 rounded-control bg-accent-50 dark:bg-accent-900/40 text-accent-600 dark:text-accent-300 flex items-center justify-center">
        {icon}
      </span>

      <h3 className="mt-4 font-display font-semibold text-base">
        {title}
      </h3>

      <p className="mt-1.5 text-sm text-ink-muted dark:text-ink-muted-dark">
        {body}
      </p>
    </Link>
  );
}
