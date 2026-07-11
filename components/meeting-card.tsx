'use client'

import Link from 'next/link'
import { Meeting } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Copy, Play, Calendar, Clock, Users } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'

interface MeetingCardProps {
  meeting: Meeting
}

export function MeetingCard({ meeting }: MeetingCardProps) {
  const isLive = meeting.status === 'live'
  const isUpcoming = meeting.status === 'upcoming'
  
  const startDate = new Date(meeting.startTime)
  const dateStr = startDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
  const timeStr = startDate.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "rounded-lg border bg-card p-4 hover:shadow-lg transition-all duration-300",
        isLive 
          ? "border-primary/50 shadow-[0_0_15px_rgba(0,87,255,0.15)] ring-1 ring-primary/20 bg-gradient-to-b from-card to-primary/5" 
          : "border-border"
      )}
    >
      <div className="mb-3 flex justify-between items-start gap-2">
        <div>
          <h3 className="font-semibold text-foreground line-clamp-2">
            {meeting.title}
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            {meeting.type === 'scheduled' ? 'Scheduled' : 'Recent'}
          </p>
        </div>
        {isLive && (
          <span className="flex-shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/20 text-primary text-[10px] font-bold uppercase tracking-wider">
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-ping"></span>
            Live
          </span>
        )}
      </div>

      <div className="space-y-2 mb-4">
        {meeting.type === 'scheduled' && (
          <>
            <div className="flex items-center gap-2 text-sm text-foreground">
              <Calendar className="h-4 w-4 text-primary" />
              {dateStr}
            </div>
            <div className="flex items-center gap-2 text-sm text-foreground">
              <Clock className="h-4 w-4 text-primary" />
              {timeStr}
            </div>
          </>
        )}
        <div className="flex items-center gap-2 text-sm text-foreground">
          <Users className="h-4 w-4 text-primary" />
          {meeting.participants.length} participant{meeting.participants.length !== 1 ? 's' : ''}
        </div>
      </div>

      <div className="flex gap-2">
        {isLive ? (
          <Link href={`/meeting/${meeting.id}`} className="flex-1">
            <Button className="w-full bg-gradient-to-r from-primary to-accent hover:from-primary/95 hover:to-accent/95 shadow-sm text-white" size="sm">
              <Play className="h-4 w-4 mr-2" />
              Join Live Room
            </Button>
          </Link>
        ) : meeting.type === 'instant' ? (
          <Link href={`/meeting/${meeting.id}`} className="flex-1">
            <Button className="w-full" size="sm">
              <Play className="h-4 w-4 mr-2" />
              Join
            </Button>
          </Link>
        ) : isUpcoming ? (
          <>
            <Link href={`/meeting/${meeting.id}`} className="flex-1">
              <Button variant="default" size="sm" className="w-full">
                Join
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                navigator.clipboard.writeText(meeting.roomId)
              }}
            >
              <Copy className="h-4 w-4" />
            </Button>
          </>
        ) : (
          <Button variant="outline" size="sm" className="w-full" disabled>
            Ended
          </Button>
        )}
      </div>
    </motion.div>
  )
}
