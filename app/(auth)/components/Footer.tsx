import Link from "next/link";
import { BrandMark } from "@/app/components/Brand";

const footerLinks = [
  { href: "/about", label: "About" },
  { href: "/signup", label: "Sign up" },
  { href: "/login", label: "Log in" },
];

export default function Footer() {
  return (
    <footer className="relative z-10 mt-auto w-full px-4 pb-6 pt-10 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 border-t border-line pt-6 text-sm text-muted sm:flex-row">
        <div className="flex items-center gap-2.5">
          <BrandMark className="h-7 w-7" />
          <p>
            &copy; 2026 <span className="font-semibold text-ink">Amin Messenger</span>
          </p>
        </div>

        <div className="flex items-center gap-5">
          {footerLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-muted transition-colors hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <p className="text-xs text-faint sm:text-sm">
          Developed by <span className="font-semibold text-ink-soft">Amin Shahi</span>
        </p>
      </div>
    </footer>
  );
}
