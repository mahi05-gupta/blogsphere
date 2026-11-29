import { Link } from "react-router-dom";
import {
  Cpu,
  UtensilsCrossed,
  Plane,
  Trophy,
  Sparkles,
  GraduationCap,
  Clapperboard,
  HeartPulse,
  Briefcase,
  LayoutGrid,
} from "lucide-react";
import { CATEGORIES, CATEGORY_COLORS } from "../utils/categories";

const CATEGORY_ICONS = {
  Technology: Cpu,
  Food: UtensilsCrossed,
  Travel: Plane,
  Sports: Trophy,
  Lifestyle: Sparkles,
  Education: GraduationCap,
  Entertainment: Clapperboard,
  "Health & Fitness": HeartPulse,
  Business: Briefcase,
  Other: LayoutGrid,
};

export default function Categories() {
  return (
    <div className="max-w-6xl mx-auto px-5 py-10">
      <h1 className="font-display font-bold text-2xl">Browse by category</h1>
      <p className="text-ink-muted dark:text-ink-muted-dark mt-1.5">
        Pick a category to see everything published under it.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mt-8">
        {CATEGORIES.map((category) => {
          const Icon = CATEGORY_ICONS[category] || LayoutGrid;
          const color = CATEGORY_COLORS[category];
          return (
            <Link
              key={category}
              to={`/explore?category=${encodeURIComponent(category)}`}
              className="card flex flex-col items-center gap-3 py-8 px-4 text-center hover:border-primary-200 dark:hover:border-primary-800 transition-colors"
            >
              <span
                className="h-12 w-12 rounded-full flex items-center justify-center"
                style={{ background: `${color}1A`, color }}
              >
                <Icon size={22} />
              </span>
              <span className="text-sm font-medium">{category}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}