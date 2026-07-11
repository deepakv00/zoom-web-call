'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/components/navbar'
import { Sidebar } from '@/components/sidebar'
import { Button } from '@/components/ui/button'
import { useMeetingStore } from '@/lib/store'
import { motion } from 'framer-motion'
import { Play, Loader2 } from 'lucide-react'

export default function InstantMeetingPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [title, setTitle] = useState('Quick Meeting')
  const [isCreating, setIsCreating] = useState(false)
  const router = useRouter()
  const createInstantMeeting = useMeetingStore(
    (state) => state.createInstantMeeting
  )

  const handleCreateMeeting = async () => {
    setIsCreating(true)
    try {
      const meeting = await createInstantMeeting(title)
      router.push(`/meeting/${meeting.id}`)
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <div className="flex h-screen flex-col lg:flex-row">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <main className="flex-1 flex items-center justify-center bg-background p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-md"
          >
            <div className="rounded-lg border border-border bg-card p-8 shadow-lg">
              <div className="mb-6 flex justify-center">
                <div className="rounded-full bg-primary/10 p-4">
                  <Play className="h-8 w-8 text-primary" />
                </div>
              </div>

              <h1 className="text-3xl font-bold text-foreground mb-2 text-center">
                Start a Meeting
              </h1>
              <p className="text-muted-foreground text-center mb-6">
                Create an instant meeting to collaborate with others
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Meeting Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter meeting title"
                    className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <Button
                  onClick={handleCreateMeeting}
                  disabled={isCreating || !title.trim()}
                  size="lg"
                  className="w-full"
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Starting...
                    </>
                  ) : (
                    <>
                      <Play className="mr-2 h-4 w-4" />
                      Start Meeting
                    </>
                  )}
                </Button>
              </div>

              <div className="mt-8 pt-8 border-t border-border">
                <div className="space-y-3 text-sm text-muted-foreground">
                  <div className="flex gap-3">
                    <div className="rounded-full bg-primary/20 p-2 flex-shrink-0 h-fit">
                      <span className="text-primary font-bold text-xs">1</span>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">
                        Set your meeting title
                      </p>
                      <p>Choose a name that describes your meeting topic</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="rounded-full bg-primary/20 p-2 flex-shrink-0 h-fit">
                      <span className="text-primary font-bold text-xs">2</span>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">
                        Start immediately
                      </p>
                      <p>Your meeting room will be ready in seconds</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="rounded-full bg-primary/20 p-2 flex-shrink-0 h-fit">
                      <span className="text-primary font-bold text-xs">3</span>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">
                        Share the room ID
                      </p>
                      <p>Invite others to join using the room code</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </main>
      </div>
    </div>
  )
}
