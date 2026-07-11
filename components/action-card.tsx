'use client'

import { ReactNode } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface ActionCardProps {
  href: string
  icon: ReactNode
  title: string
  description: string
  color?: 'primary' | 'secondary' | 'accent'
}

export function ActionCard({
  href,
  icon,
  title,
  description,
  color = 'primary',
}: ActionCardProps) {
  const colorClasses = {
    primary: 'border-primary/40 bg-gradient-to-br from-primary/10 to-primary/5 hover:from-primary/15 hover:to-primary/10 text-foreground',
    secondary: 'border-secondary/40 bg-gradient-to-br from-secondary/10 to-secondary/5 hover:from-secondary/15 hover:to-secondary/10 text-foreground',
    accent: 'border-accent/40 bg-gradient-to-br from-accent/10 to-accent/5 hover:from-accent/15 hover:to-accent/10 text-foreground',
  }

  const iconBgClasses = {
    primary: 'bg-gradient-to-br from-primary/30 to-primary/10',
    secondary: 'bg-gradient-to-br from-secondary/30 to-secondary/10',
    accent: 'bg-gradient-to-br from-accent/30 to-accent/10',
  }

  const iconColorClasses = {
    primary: 'text-primary',
    secondary: 'text-secondary',
    accent: 'text-accent',
  }

  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2, type: 'spring', stiffness: 300 }}
    >
      <Link href={href}>
        <div className={cn('rounded-xl p-6 cursor-pointer border-2 transition-all duration-300 shadow-sm hover:shadow-md', colorClasses[color])}>
          <div className={cn('inline-flex rounded-xl p-4 mb-4', iconBgClasses[color])}>
            <div className={cn('transition-transform', iconColorClasses[color])}>
              {icon}
            </div>
          </div>
          <h3 className="text-lg font-bold mb-2">{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </Link>
    </motion.div>
  )
}
