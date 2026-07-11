'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMeetingStore } from '@/lib/store'
import { useTheme } from '@/lib/theme-context'
import { Button } from '@/components/ui/button'
import { Menu, Settings, LogOut, Moon, Sun } from 'lucide-react'

interface NavbarProps {
  onMenuClick?: () => void
}

export function Navbar({ onMenuClick }: NavbarProps) {
  const router = useRouter()
  const currentUser = useMeetingStore((state) => state.currentUser)
  const { isDark, toggleTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <nav className="sticky top-0 z-40 border-b border-border/50 bg-background/95 backdrop-blur-sm supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          {onMenuClick && (
            <button
              onClick={onMenuClick}
              className="p-2 hover:bg-muted rounded-lg lg:hidden transition-colors"
            >
              <Menu className="h-5 w-5 text-foreground" />
            </button>
          )}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-primary to-accent text-primary-foreground flex items-center justify-center font-bold text-sm group-hover:shadow-lg transition-shadow">
              Z
            </div>
            <span className="hidden font-bold text-lg text-foreground sm:inline">Zoom</span>
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          {mounted && currentUser && (
            <div className="hidden items-center gap-3 sm:flex px-4 py-2 rounded-lg bg-muted/50">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="h-8 w-8 rounded-full"
              />
              <div className="flex flex-col">
                <span className="text-sm font-medium text-foreground">
                  {currentUser.name}
                </span>
                <span className="text-xs text-muted-foreground">
                  Active
                </span>
              </div>
            </div>
          )}
          <div className="flex items-center gap-1 border-l border-border pl-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="text-foreground hover:bg-primary/10 hover:text-primary transition-colors"
              title={isDark ? 'Light mode' : 'Dark mode'}
            >
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push('/settings')}
              className="text-foreground hover:bg-primary/10 hover:text-primary transition-colors"
              title="Settings"
            >
              <Settings className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                localStorage.clear()
                router.push('/')
              }}
              className="text-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </nav>
  )
}
