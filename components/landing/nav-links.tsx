import Link from "next/link";

const links = [
  { href: "/#features", label: "Features" },
  { href: "/#stories", label: "Stories" },
  { href: "/#engineering", label: "Under the hood" },
  { href: "/#faq", label: "FAQ" },
] as const;

export function NavLinks() {
  return (
    <nav aria-label="Primary" className="max-md:hidden">
      <ul className="flex items-center gap-1">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="relative rounded-full px-3 py-2 text-base font-medium text-muted transition-colors duration-200 after:absolute after:inset-x-3 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-fg after:transition-transform after:duration-300 after:ease-smooth hover:text-fg hover:after:scale-x-100"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
