'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/components/navbar'
import { Sidebar } from '@/components/sidebar'
import { Button } from '@/components/ui/button'
import { useMeetingStore } from '@/lib/store'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

export default function JoinPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [roomId, setRoomId] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [error, setError] = useState('')
  const router = useRouter()
  const joinMeeting = useMeetingStore((state) => state.joinMeeting)
  const currentUser = useMeetingStore((state) => state.currentUser)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const code = params.get('code')
      if (code) setRoomId(code)
    }
    if (currentUser?.name) {
      setDisplayName(currentUser.name)
    }
  }, [currentUser])

  const handleJoin = async () => {
    setError('')

    if (!roomId.trim()) {
      setError('Please enter a meeting room ID')
      return
    }
    if (!displayName.trim()) {
      setError('Please enter your display name')
      return
    }

    try {
      const meeting = await joinMeeting(roomId.trim(), displayName.trim())
      router.push(`/meeting/${meeting.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to join meeting')
    }
  }

  return (
    <div className="flex h-screen flex-col lg:flex-row">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <main className="flex-1 flex items-center justify-center bg-background p-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-md"
          >
            <div className="rounded-lg border border-border bg-card p-8 shadow-lg">
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Join a Meeting
              </h1>
              <p className="text-muted-foreground mb-6">
                Enter details to join the meeting room
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Room ID
                  </label>
                  <input
                    type="text"
                    value={roomId}
                    onChange={(e) => {
                      setRoomId(e.target.value)
                      if (error) setError('')
                    }}
                    placeholder="Enter room ID (e.g. 100-200-300)"
                    className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => {
                      setDisplayName(e.target.value)
                      if (error) setError('')
                    }}
                    placeholder="Enter your name"
                    className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm"
                  >
                    {error}
                  </motion.div>
                )}

                <Button
                  onClick={handleJoin}
                  className="w-full"
                  size="lg"
                >
                  Join Meeting
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>

            </div>
          </motion.div>
        </main>
      </div>
    </div>
  )
}
