'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Navbar } from '@/components/navbar'
import { Sidebar } from '@/components/sidebar'
import { ActionCard } from '@/components/action-card'
import { MeetingCard } from '@/components/meeting-card'
import { useMeetingStore } from '@/lib/store'
import { getInitialUser } from '@/lib/mock-data'
import { Phone, Calendar, Video, Clock, Users } from 'lucide-react'

export default function Page() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  
  const currentUser = useMeetingStore((state) => state.currentUser)
  const liveMeetings = useMeetingStore((state) => state.liveMeetings)
  const upcomingMeetings = useMeetingStore((state) => state.upcomingMeetings)
  const recentMeetings = useMeetingStore((state) => state.recentMeetings)
  const setCurrentUser = useMeetingStore((state) => state.setCurrentUser)
  const loadDashboard = useMeetingStore((state) => state.loadDashboard)
  const dashboardStats = useMeetingStore((state) => state.dashboardStats)

  useEffect(() => {
    setMounted(true)
    if (!currentUser) {
      setCurrentUser(getInitialUser())
    }
    loadDashboard().catch(console.error)
  }, [])

  if (!mounted) return null

  return (
    <div className="flex h-screen flex-col lg:flex-row">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        
        <main className="flex-1 overflow-y-auto bg-gradient-to-b from-background to-background/50">
          <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
            {/* Hero Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-12 rounded-2xl bg-gradient-to-br from-primary via-primary/80 to-accent p-8 sm:p-12 text-white shadow-lg"
            >
              <h1 className="text-4xl sm:text-5xl font-bold mb-3">
                Welcome back, {currentUser?.name.split(' ')[0]}!
              </h1>
              <p className="text-white/80 text-lg">
                Ready to collaborate? Start a meeting or schedule one for later.
              </p>
            </motion.div>

            {/* Stats Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mb-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              {[
                { icon: Video, label: 'Total Meetings', value: dashboardStats.total },
                { icon: Users, label: 'Live Meetings', value: dashboardStats.live },
                { icon: Clock, label: 'Completed Meetings', value: dashboardStats.completed },
                { icon: Calendar, label: 'Upcoming Meetings', value: dashboardStats.upcoming },
              ].map((stat, idx) => (
                <div key={idx} className="rounded-xl bg-card border border-border p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-muted-foreground text-sm">{stat.label}</span>
                    <stat.icon className="h-5 w-5 text-primary/60" />
                  </div>
                  <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                </div>
              ))}
            </motion.div>

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mb-12"
            >
              <h2 className="text-2xl font-bold text-foreground mb-6">Quick Actions</h2>
              <div className="grid gap-4 sm:grid-cols-3">
                <ActionCard
                  href="/instant-meeting"
                  icon={<Phone className="h-6 w-6" />}
                  title="Start Meeting"
                  description="Begin an instant meeting now"
                  color="primary"
                />
                <ActionCard
                  href="/schedule"
                  icon={<Calendar className="h-6 w-6" />}
                  title="Schedule"
                  description="Plan a meeting for later"
                  color="secondary"
                />
                <ActionCard
                  href="/join"
                  icon={<Video className="h-6 w-6" />}
                  title="Join Meeting"
                  description="Enter a meeting with code"
                  color="accent"
                />
              </div>
            </motion.div>

            {/* Live Active Meetings */}
            {liveMeetings.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.25 }}
                className="mb-12"
              >
                <div className="flex items-center gap-2 mb-6">
                  <h2 className="text-2xl font-bold text-foreground">Live Meetings Now</h2>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-primary/20 text-primary text-xs font-bold uppercase tracking-wider animate-pulse">
                    {liveMeetings.length} Active
                  </span>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {liveMeetings.map((meeting, idx) => (
                    <motion.div
                      key={meeting.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: idx * 0.05 }}
                    >
                      <MeetingCard meeting={meeting} />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Upcoming Meetings */}
            {upcomingMeetings.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="mb-12"
              >
                <h2 className="text-2xl font-bold text-foreground mb-6">Upcoming Meetings</h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {upcomingMeetings.map((meeting, idx) => (
                    <motion.div
                      key={meeting.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: idx * 0.05 }}
                    >
                      <MeetingCard meeting={meeting} />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Recent Meetings */}
            {recentMeetings.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                <h2 className="text-2xl font-bold text-foreground mb-6">Recent Meetings</h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {recentMeetings.slice(0, 3).map((meeting, idx) => (
                    <motion.div
                      key={meeting.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: idx * 0.05 }}
                    >
                      <MeetingCard meeting={meeting} />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
