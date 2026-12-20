import Link from "next/link";
import { Recycle } from "lucide-react";
import { Container } from "@/components/shared/container";

const footerLinks = [
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Categories" },
  { href: "/login", label: "Login" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#10182e] text-white">
      <Container className="grid gap-10 py-12 md:grid-cols-[1.2fr_0.8fr] md:items-end">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full border border-white/20 bg-white/[0.04]">
              <Recycle className="size-5 text-[#e7c9ad]" />
            </span>
            <span className="text-2xl font-semibold tracking-tight">EcoCollect</span>
          </div>
          <p className="max-w-md text-sm leading-7 text-white/60">
            Smart waste collection and recycling for cleaner, more sustainable communities.
          </p>
        </div>

        <div className="flex flex-col gap-4 md:items-end">
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/65">
            {footerLinks.map((link) => (
              <Link key={link.href} href={link.href} className="transition-colors hover:text-white">
                {link.label}
              </Link>
            ))}
          </nav>
          <p className="text-sm text-white/40">
            © {new Date().getFullYear()} EcoCollect. All rights reserved.
          </p>
        </div>
      </Container>
    </footer>
  );
}
