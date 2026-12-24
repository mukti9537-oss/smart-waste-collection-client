"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, LogOut, Menu, Recycle, User, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Container } from "@/components/shared/container";
import { SafeImage } from "@/components/shared/safe-image";
import { authClient } from "@/lib/auth-client";
import { useLiveRefetch } from "@/lib/use-live-refetch";
import { cn } from "@/lib/utils";

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Categories" },
];

const API = process.env.NEXT_PUBLIC_API_URL;

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileImage, setProfileImage] = useState("");

  const loadProfileImage = useCallback(async () => {
    try {
      const { data } = await authClient.token();
      const res = await fetch(`${API}/users/me`, {
        headers: { Authorization: `Bearer ${data?.token ?? ""}` },
        cache: "no-store",
      });
      const json = await res.json();
      if (json.data?.image) setProfileImage(json.data.image);
    } catch {
      // Keep the current avatar on background refetch failure.
    }
  }, []);

  useEffect(() => {
    if (session) void loadProfileImage();
  }, [session, pathname, loadProfileImage]);

  useLiveRefetch(loadProfileImage, Boolean(session));

  const role = (session?.user as { role?: string } | undefined)?.role;
  const dashboardHref =
    role === "ADMIN"
      ? "/admin/dashboard"
      : role === "OPERATOR"
        ? "/operator/dashboard"
        : "/dashboard";
  const profileHref =
    role === "ADMIN"
      ? "/admin/dashboard/profile"
      : role === "OPERATOR"
        ? "/operator/dashboard/profile"
        : "/dashboard/profile";
  const avatarImage = profileImage || session?.user.image || "";

  async function handleLogout() {
    await authClient.signOut();
    setProfileOpen(false);
    setOpen(false);
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="absolute inset-x-0 top-0 z-50">
      <Container className="flex h-24 items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-3 text-white">
          <span className="flex size-10 items-center justify-center rounded-full border border-white/20 bg-white/[0.04]">
            <Recycle className="size-5 text-[#e7c9ad]" />
          </span>
          <span className="text-[1.7rem] font-semibold tracking-tight">EcoCollect</span>
        </Link>

        <nav className="hidden items-center gap-10 md:flex">
          {publicLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-[15px] transition-colors hover:text-white",
                  active ? "text-white" : "text-white/80",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {!isPending && session ? (
            <>
              <Link
                href={dashboardHref}
                className="inline-flex items-center rounded-full border border-white/35 bg-transparent px-7 py-3 text-sm font-medium text-white transition hover:bg-white/10"
              >
                Dashboard
              </Link>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-transparent py-2 pr-4 pl-2 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  {avatarImage ? (
                    <SafeImage src={avatarImage} alt={session.user.name ?? "Profile"} className="size-8 rounded-full object-cover" />
                  ) : (
                    <span className="flex size-8 items-center justify-center rounded-full bg-[#c86a42] text-sm font-semibold text-white">
                      {session.user.name?.charAt(0).toUpperCase() ?? "U"}
                    </span>
                  )}
                  {session.user.name}
                  <ChevronDown className="size-4" />
                </button>
                {profileOpen ? (
                  <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-white/10 bg-[#1a1a22] shadow-2xl">
                    <div className="border-b border-white/10 px-4 py-3">
                      <p className="text-sm font-medium text-white">{session.user.name}</p>
                      <p className="truncate text-xs text-white/55">{session.user.email}</p>
                    </div>
                    <Link
                      href={profileHref}
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-white/80 transition hover:bg-white/5 hover:text-white"
                    >
                      <User className="size-4" />
                      Profile
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-white/80 transition hover:bg-white/5 hover:text-white"
                    >
                      <LogOut className="size-4" />
                      Logout
                    </button>
                  </div>
                ) : null}
              </div>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center rounded-full border border-white/35 bg-transparent px-7 py-3 text-sm font-medium text-white transition hover:bg-white/10"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center rounded-full bg-[#c86a42] px-7 py-3 text-sm font-medium text-white transition hover:bg-[#b85d39]"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex size-10 items-center justify-center rounded-full border border-white/25 text-white md:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </Container>

      {open ? (
        <div className="border-t border-white/10 bg-[#1a1a22]/92 backdrop-blur-md md:hidden">
          <Container className="flex flex-col gap-1 py-4">
            {publicLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-sm transition-colors",
                    active ? "bg-white/5 text-white" : "text-white/75 hover:bg-white/5 hover:text-white",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="mt-3 flex flex-wrap items-center gap-3 px-3">
              {!isPending && session ? (
                <>
                  <Link
                    href={dashboardHref}
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center rounded-full border border-white/35 bg-transparent px-6 py-2.5 text-sm font-medium text-white"
                  >
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-2 rounded-full bg-[#c86a42] px-6 py-2.5 text-sm font-medium text-white"
                  >
                    <LogOut className="size-4" />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center rounded-full border border-white/35 bg-transparent px-6 py-2.5 text-sm font-medium text-white"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center rounded-full bg-[#c86a42] px-6 py-2.5 text-sm font-medium text-white"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  );
}