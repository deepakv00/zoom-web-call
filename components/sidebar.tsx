'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Video, Calendar, Phone, X, User, Settings as SettingsIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SidebarProps {
  isOpen?: boolean
  onClose?: () => void
}

export function Sidebar({ isOpen = true, onClose }: SidebarProps) {
  const pathname = usePathname()

  const links = [
    { href: '/', label: 'Dashboard', icon: Video },
    { href: '/instant-meeting', label: 'Instant Meeting', icon: Phone },
    { href: '/schedule', label: 'Schedule', icon: Calendar },
    { href: '/profile', label: 'Profile', icon: User },
    { href: '/settings', label: 'Settings', icon: SettingsIcon },
  ]

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 border-r border-border/50 bg-card/95 backdrop-blur-sm transition-transform duration-300 lg:relative lg:translate-x-0 supports-[backdrop-filter]:bg-card/60',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-border/50 p-4 lg:hidden">
            <span className="font-bold text-lg text-foreground">Menu</span>
            <button
              onClick={onClose}
              className="p-1 hover:bg-muted rounded-lg transition-colors"
            >
              <X className="h-5 w-5 text-foreground" />
            </button>
          </div>

          <nav className="flex-1 space-y-1 px-3 py-4">
            {links.map((link) => {
              const Icon = link.icon
              const isActive = pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={onClose}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-200',
                    isActive
                      ? 'bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg'
                      : 'text-foreground hover:bg-muted/80'
                  )}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  <span>{link.label}</span>
                </Link>
              )
            })}
          </nav>

          <div className="border-t border-border/50 bg-gradient-to-t from-muted/50 to-transparent p-4">
            <p className="text-xs text-muted-foreground text-center">
              Zoom Clone © 2024
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}
