'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/components/navbar'
import { Sidebar } from '@/components/sidebar'
import { Button } from '@/components/ui/button'
import { useMeetingStore } from '@/lib/store'
import { motion } from 'framer-motion'
import { Calendar, Clock, Loader2 } from 'lucide-react'

export default function SchedulePage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('10:00')
  const [duration, setDuration] = useState('60')
  const [isScheduling, setIsScheduling] = useState(false)
  const [error, setError] = useState('')
  
  const router = useRouter()
  const scheduleMeeting = useMeetingStore((state) => state.scheduleMeeting)

  const handleSchedule = async () => {
    setError('')

    if (!title.trim() || !date || !time) {
      setError('Please fill in all fields')
      return
    }

    setIsScheduling(true)
    try {
      const [year, month, day] = date.split('-').map(Number)
      const [hours, minutes] = time.split(':').map(Number)
      const startTime = new Date(year, month - 1, day, hours, minutes).getTime()
      const durationMs = parseInt(duration) * 60 * 1000

      if (startTime < Date.now()) {
        setError('Please select a future date and time')
        setIsScheduling(false)
        return
      }

      const meeting = await scheduleMeeting(title, startTime, durationMs)
      router.push(`/?meeting=${meeting.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to schedule meeting')
      setIsScheduling(false)
    }
  }

  const minDate = new Date().toISOString().split('T')[0]

  return (
    <div className="flex h-screen flex-col lg:flex-row">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <main className="flex-1 overflow-y-auto bg-background">
          <div className="mx-auto max-w-2xl p-4 sm:p-6 lg:p-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="rounded-full bg-secondary/20 p-3">
                    <Calendar className="h-6 w-6 text-secondary" />
                  </div>
                  <h1 className="text-3xl font-bold text-foreground">
                    Schedule a Meeting
                  </h1>
                </div>
                <p className="text-muted-foreground">
                  Plan ahead and schedule a meeting for your team
                </p>
              </div>

              <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
                <form className="space-y-6" onSubmit={(e) => {
                  e.preventDefault()
                  handleSchedule()
                }}>
                  {/* Title */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Meeting Title
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Quarterly Review"
                      className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  {/* Date and Time */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Date
                      </label>
                      <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        min={minDate}
                        className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Time
                      </label>
                      <input
                        type="time"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Duration (minutes)
                      </label>
                      <select
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                      >
                        <option value="30">30 min</option>
                        <option value="60">1 hour</option>
                        <option value="90">1.5 hours</option>
                        <option value="120">2 hours</option>
                        <option value="180">3 hours</option>
                      </select>
                    </div>
                  </div>

                  {error && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm"
                    >
                      {error}
                    </motion.div>
                  )}

                  <Button
                    disabled={isScheduling || !title.trim() || !date || !time}
                    size="lg"
                    className="w-full"
                    type="submit"
                  >
                    {isScheduling ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Scheduling...
                      </>
                    ) : (
                      <>
                        <Calendar className="mr-2 h-4 w-4" />
                        Schedule Meeting
                      </>
                    )}
                  </Button>
                </form>

                <div className="mt-8 pt-8 border-t border-border">
                  <p className="text-sm font-medium text-foreground mb-4">
                    Meeting Details
                  </p>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      {date
                        ? new Date(date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })
                        : 'Select a date'}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      {time || 'Select a time'} - {duration} minutes
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  )
}
