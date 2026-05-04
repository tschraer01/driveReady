"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  Calendar,
  FileText,
  ShieldCheck,
  Receipt,
  Package,
  Settings,
  UserCog,
  Palette,
  GraduationCap,
  Bell,
  LogOut,
} from "lucide-react"

type NavItem = {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  adminOnly?: boolean
}

type NavSection = {
  section: string
  items: NavItem[]
}

const nav: NavSection[] = [
  {
    section: "Overview",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    section: "Students",
    items: [
      { label: "All Students", href: "/students", icon: Users },
      { label: "BTW Session Log", href: "/sessions", icon: ClipboardList },
      { label: "Schedule", href: "/schedule", icon: Calendar },
    ],
  },
  {
    section: "Compliance",
    items: [
      { label: "DMV Certificates", href: "/certificates", icon: FileText },
      { label: "Licenses & Fleet", href: "/compliance", icon: ShieldCheck },
    ],
  },
  {
    section: "Billing",
    items: [
      { label: "Invoices", href: "/billing/invoices", icon: Receipt, adminOnly: true },
      { label: "Packages", href: "/billing/packages", icon: Package, adminOnly: true },
    ],
  },
  {
    section: "Settings",
    items: [
      { label: "School Settings", href: "/settings/school", icon: Settings, adminOnly: true },
      { label: "Users", href: "/settings/users", icon: UserCog, adminOnly: true },
      { label: "Branding", href: "/settings/branding", icon: Palette, adminOnly: true },
      { label: "Notifications", href: "/settings/notifications", icon: Bell, adminOnly: true },
    ],
  },
]

type SidebarProps = {
  schoolName: string
  schoolState: string
  logoUrl?: string | null
  role?: string
}

export function AdminSidebar({ schoolName, schoolState, logoUrl, role = "admin" }: SidebarProps) {
  const pathname = usePathname()
  const isAdmin = role === "admin"

  return (
    <aside className="flex h-screen w-60 flex-col border-r border-sidebar-border bg-sidebar">
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-sidebar-border px-4">
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt={schoolName} className="h-8 w-8 rounded object-contain" />
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded bg-sidebar-primary text-sidebar-primary-foreground">
            <GraduationCap className="h-4 w-4" />
          </div>
        )}
        <span className="truncate text-sm font-semibold text-sidebar-foreground">{schoolName}</span>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-5">
        {nav.map(({ section, items }) => {
          const visibleItems = items.filter((item) => !item.adminOnly || isAdmin)
          if (visibleItems.length === 0) return null
          return (
            <div key={section}>
              <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                {section}
              </p>
              <ul className="space-y-0.5">
                {visibleItems.map(({ label, href, icon: Icon }) => {
                  const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href))
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        className={cn(
                          "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors",
                          active
                            ? "border-l-2 border-sidebar-primary bg-sidebar-accent pl-[6px] font-medium text-sidebar-primary"
                            : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {label}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </nav>

      <div className="shrink-0 border-t border-sidebar-border px-4 py-3">
        <p className="truncate text-xs font-medium text-sidebar-foreground">{schoolName}</p>
        <p className="text-[11px] text-muted-foreground">{schoolState} · {role}</p>
        <form action="/api/v1/auth/signout" method="POST" className="mt-2">
          <button
            type="submit"
            className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </form>
      </div>
    </aside>
  )
}
