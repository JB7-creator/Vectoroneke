"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileSpreadsheet,
  FolderKanban,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Lightbulb,
  ListTodo,
  LogOut,
  Menu,
  Send,
  Settings,
  Users,
  Video,
  X,
} from "lucide-react";
import { signOutAdmin } from "@/features/leads/admin-actions";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  exact?: boolean;
}

interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
  defaultOpen?: boolean;
}

const TOP_ITEMS: NavItem[] = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard, exact: true },
];

const NAV_GROUPS: NavGroup[] = [
  {
    id: "crm",
    label: "CRM",
    defaultOpen: true,
    items: [
      { label: "Leads", href: "/admin/leads", icon: Inbox },
      { label: "Companies", href: "/admin/crm/companies", icon: Building2 },
      { label: "Contacts", href: "/admin/crm/contacts", icon: Users },
      { label: "Opportunities", href: "/admin/crm/opportunities", icon: Briefcase },
      { label: "Activities & Tasks", href: "/admin/crm/activities", icon: ListTodo },
    ],
  },
  {
    id: "commercial",
    label: "Delivery & Commercial",
    defaultOpen: true,
    items: [
      { label: "Projects & Solutions", href: "/admin/projects", icon: FolderKanban },
      { label: "Quotations & Proposals", href: "/admin/quotations", icon: FileSpreadsheet },
      { label: "Knowledge & Insights", href: "/admin/insights", icon: BookOpen },
    ],
  },
  {
    id: "studio",
    label: "Content Studio",
    defaultOpen: false,
    items: [
      { label: "Ideas & Research", href: "/admin/content/ideas", icon: Lightbulb },
      { label: "Production Board", href: "/admin/content/board", icon: Video },
      { label: "Content Calendar", href: "/admin/content/calendar", icon: Calendar },
      { label: "Distribution", href: "/admin/content/distribution", icon: Send },
      { label: "Performance", href: "/admin/content/performance", icon: BarChart3 },
    ],
  },
];

const BOTTOM_ITEMS: NavItem[] = [
  { label: "Media Library", href: "/admin/media", icon: ImageIcon },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

function isRouteActive(pathname: string, item: NavItem): boolean {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function getBreadcrumbs(pathname: string): Array<{ label: string; href: string }> {
  const segments = pathname.split("/").filter(Boolean);
  const crumbs: Array<{ label: string; href: string }> = [{ label: "Admin", href: "/admin" }];
  if (segments.length <= 1) return crumbs;

  const LABELS: Record<string, string> = {
    leads: "Leads",
    crm: "CRM",
    companies: "Companies",
    contacts: "Contacts",
    opportunities: "Opportunities",
    activities: "Activities & Tasks",
    projects: "Projects & Solutions",
    quotations: "Quotations",
    insights: "Insights CMS",
    content: "Content Studio",
    ideas: "Ideas & Research",
    board: "Production Board",
    calendar: "Calendar",
    distribution: "Distribution",
    performance: "Performance",
    media: "Media Library",
    settings: "Settings",
    new: "New",
    preview: "Preview",
  };

  let acc = "/admin";
  for (let i = 1; i < segments.length; i += 1) {
    const seg = segments[i]!;
    acc += `/${seg}`;
    const isUuid = /^[0-9a-f-]{20,}$/i.test(seg);
    crumbs.push({
      label: isUuid ? "Detail" : (LABELS[seg] ?? seg),
      href: acc,
    });
  }
  return crumbs;
}

function SidebarNavContent({
  pathname,
  operatorName,
  operatorEmail,
  onNavigate,
}: {
  pathname: string;
  operatorName: string;
  operatorEmail: string;
  onNavigate?: () => void;
}) {
  const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const group of NAV_GROUPS) {
      initial[group.id] = Boolean(group.defaultOpen);
    }
    return initial;
  });

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="flex h-full flex-col justify-between bg-burgundy text-cream">
      <div className="flex flex-col overflow-y-auto px-3.5 py-4">
        <Link
          href="/admin"
          onClick={onNavigate}
          className="mb-5 flex items-center gap-2.5 rounded-[8px] px-2 py-1.5 focus-visible:outline-2 focus-visible:outline-pine"
        >
          <Image
            src="/brand/vector-one-mark-light.png"
            alt="Vector One"
            width={274}
            height={286}
            unoptimized
            className="h-7 w-auto shrink-0"
          />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-semibold tracking-[-0.01em] text-cream">
              Vector One
            </p>
            <p className="truncate text-[10px] font-medium tracking-[0.1em] text-pine uppercase">
              Operating Platform
            </p>
          </div>
        </Link>

        <nav aria-label="Admin primary navigation" className="space-y-4">
          <div className="space-y-0.5">
            {TOP_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(pathname, item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2.5 rounded-[7px] px-3 py-2 text-[13px] font-medium transition-colors",
                    active
                      ? "bg-cream text-burgundy shadow-sm"
                      : "text-cream/85 hover:bg-white/[0.08] hover:text-cream",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>

          {NAV_GROUPS.map((group) => {
            const hasActive = group.items.some((item) => isRouteActive(pathname, item));
            const isOpen = (openGroups[group.id] ?? false) || hasActive;
            return (
              <div key={group.id} className="space-y-0.5 border-t border-cream/12 pt-3">
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between rounded-[6px] px-3 py-1.5 text-[10.5px] font-semibold tracking-[0.12em] text-pine uppercase transition-colors hover:bg-white/[0.05] cursor-pointer"
                >
                  <span>{group.label}</span>
                  {isOpen ? (
                    <ChevronDown className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
                  )}
                </button>
                {isOpen ? (
                  <div className="mt-1 space-y-0.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = isRouteActive(pathname, item);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={onNavigate}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center gap-2.5 rounded-[7px] px-3 py-2 text-[13px] font-medium transition-colors",
                            active
                              ? "bg-cream text-burgundy shadow-sm"
                              : "text-cream/82 hover:bg-white/[0.08] hover:text-cream",
                          )}
                        >
                          <Icon className="h-4 w-4 shrink-0" strokeWidth={1.7} />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}

          <div className="space-y-0.5 border-t border-cream/12 pt-3">
            {BOTTOM_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(pathname, item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2.5 rounded-[7px] px-3 py-2 text-[13px] font-medium transition-colors",
                    active
                      ? "bg-cream text-burgundy shadow-sm"
                      : "text-cream/82 hover:bg-white/[0.08] hover:text-cream",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.7} />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>

      <div className="border-t border-cream/14 px-3.5 py-3.5">
        <div className="mb-2.5 rounded-[8px] bg-burgundy-deep/65 px-3 py-2.5">
          <p className="truncate text-xs font-semibold text-cream">{operatorName}</p>
          <p className="truncate text-[11px] text-cream/65">{operatorEmail}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-[6px] border border-cream/22 text-[11.5px] font-medium text-cream/85 transition-colors hover:bg-white/[0.08] hover:text-cream"
          >
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
            <span>Public site</span>
          </Link>
          <form action={signOutAdmin}>
            <button
              type="submit"
              aria-label="Sign out"
              title="Sign out"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-cream/22 text-cream/85 transition-colors hover:bg-white/[0.12] hover:text-cream cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function AdminShell({
  operatorName,
  operatorEmail,
  children,
}: {
  operatorName: string;
  operatorEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const crumbs = getBreadcrumbs(pathname);

  // Print preview pages render cleanly without sidebar chrome
  if (pathname.endsWith("/preview")) {
    return <div className="min-h-screen bg-white text-foreground">{children}</div>;
  }

  return (
    <div className="flex min-h-screen bg-[#f5f0e6] text-foreground">
      {/* Desktop persistent sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[256px] shrink-0 border-r border-burgundy-deep lg:block">
        <SidebarNavContent
          pathname={pathname}
          operatorName={operatorName}
          operatorEmail={operatorEmail}
        />
      </aside>

      {/* Main workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between gap-4 border-b border-border bg-[#fbf8f1]/95 px-4 backdrop-blur-md md:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
              <Dialog.Trigger asChild>
                <button
                  type="button"
                  aria-label="Open admin menu"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] border border-border-strong bg-surface text-burgundy hover:bg-cream-deep/50 lg:hidden cursor-pointer"
                >
                  <Menu className="h-4 w-4" aria-hidden="true" />
                </button>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs" />
                <Dialog.Content className="fixed inset-y-0 left-0 z-50 flex w-[272px] max-w-[85vw] flex-col bg-burgundy shadow-2xl focus:outline-none">
                  <Dialog.Title className="sr-only">Admin navigation</Dialog.Title>
                  <Dialog.Description className="sr-only">
                    Vector One operating platform navigation links
                  </Dialog.Description>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close admin menu"
                      className="absolute top-3.5 right-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-cream/25 text-cream hover:bg-white/10"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                  <SidebarNavContent
                    pathname={pathname}
                    operatorName={operatorName}
                    operatorEmail={operatorEmail}
                    onNavigate={() => setMobileOpen(false)}
                  />
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-xs">
              {crumbs.map((crumb, idx) => {
                const isLast = idx === crumbs.length - 1;
                return (
                  <React.Fragment key={crumb.href}>
                    {idx > 0 ? (
                      <span aria-hidden="true" className="text-muted-foreground/60">
                        /
                      </span>
                    ) : null}
                    {isLast ? (
                      <span className="truncate font-semibold text-burgundy">{crumb.label}</span>
                    ) : (
                      <Link
                        href={crumb.href}
                        className="truncate text-muted-foreground hover:text-burgundy"
                      >
                        {crumb.label}
                      </Link>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden items-center gap-1.5 rounded-full border border-pine-ink/20 bg-pine-tint px-2.5 py-1 text-[11px] font-medium text-pine-ink sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-pine-ink" aria-hidden="true" />
              Admin session
            </span>
          </div>
        </header>

        <main id="main-content" className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 md:px-7 md:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
