'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useMeetingStore } from '@/lib/store'
import { ParticipantCard } from '@/components/participant-card'
import { MeetingToolbar } from '@/components/meeting-toolbar'
import { Button } from '@/components/ui/button'
import { motion, AnimatePresence } from 'framer-motion'
import { Copy, X, Users, Mic, MicOff, Video, VideoOff } from 'lucide-react'

export default function MeetingPage() {
  const params = useParams()
  const router = useRouter()
  const meetingId = params.id as string

  const currentUser = useMeetingStore((state) => state.currentUser)
  const setCurrentMeetingId = useMeetingStore((state) => state.setCurrentMeetingId)
  const endMeeting = useMeetingStore((state) => state.endMeeting)
  const loadMeeting = useMeetingStore((state) => state.loadMeeting)
  const toggleMute = useMeetingStore((state) => state.toggleMute)
  const toggleCamera = useMeetingStore((state) => state.toggleCamera)
  const removeParticipant = useMeetingStore((state) => state.removeParticipant)
  const muteAll = useMeetingStore((state) => state.muteAll)

  const [meeting, setMeeting] = useState<any>(null)
  const [showParticipants, setShowParticipants] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let active = true

    const fetchMeeting = () => {
      loadMeeting(meetingId)
        .then((foundMeeting) => {
          if (!active) return
          setMeeting(foundMeeting)
          setCurrentMeetingId(meetingId)

          if (!currentUser) {
            // Redirect to join page with pre-filled room code
            router.push(`/join?code=${foundMeeting.roomId}`)
            return
          }

          // Check if the current user has been removed by the host
          const self = foundMeeting.participants.find((p) => p.name === currentUser.name)
          if (!self || self.status === 'removed') {
            alert('You have been removed from the meeting by the host.')
            router.push('/')
          }
        })
        .catch(() => {
          if (active) router.push('/')
        })
    }

    fetchMeeting()

    // Poll every 3 seconds to keep meeting state synced
    const interval = setInterval(fetchMeeting, 3000)

    return () => {
      active = false
      clearInterval(interval)
    }
  }, [meetingId, loadMeeting, router, setCurrentMeetingId, currentUser])

  const handleEndMeeting = async () => {
    if (meeting) {
      await endMeeting(meeting.id)
      router.push('/')
    }
  }

  const handleCopyRoomId = () => {
    if (meeting) {
      navigator.clipboard.writeText(meeting.roomId)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (!meeting || !currentUser) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading meeting...</p>
        </div>
      </div>
    )
  }

  // Determine if the current user is the host
  const selfRecord = meeting.participants.find((p: any) => p.id === currentUser.id)
  const isHost = selfRecord?.isHost || false

  // Filter only active participants (those who have status === 'joined')
  const activeParticipants = meeting.participants.filter((p: any) => p.status === 'joined')
  const mainSpeaker = activeParticipants[0]
  const otherParticipants = activeParticipants.slice(1)

  return (
    <div className="flex h-screen flex-col bg-black">
      {/* Meeting Header */}
      <div className="border-b border-border/20 bg-card/50 backdrop-blur px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3 flex-1">
          <div className="hidden sm:block">
            <h1 className="text-lg font-semibold text-foreground">
              {meeting.title}
            </h1>
          </div>
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-primary/20 text-primary text-xs font-medium">
            <span className="h-2 w-2 rounded-full bg-primary animate-pulse"></span>
            Live
          </span>
        </div>

        <button
          onClick={() => router.push('/')}
          className="p-2 hover:bg-muted rounded-lg transition-colors"
        >
          <X className="h-5 w-5 text-foreground" />
        </button>
      </div>

      {/* Main Meeting Area */}
      <div className="flex-1 overflow-hidden bg-black flex flex-col md:flex-row">
        {/* Video Grid */}
        <div className="flex-1 flex flex-col items-center justify-center gap-4 p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-4xl h-full flex items-center justify-center"
          >
            {mainSpeaker && (
              <div className="w-full h-full max-h-[80vh]">
                <ParticipantCard participant={mainSpeaker} isMainSpeaker={true} />
              </div>
            )}
          </motion.div>

          {/* Additional Participants Grid */}
          {otherParticipants.length > 0 && (
            <div className="grid grid-cols-3 gap-2 w-full max-w-4xl">
              {otherParticipants.slice(0, 6).map((participant) => (
                <ParticipantCard
                  key={participant.id}
                  participant={participant}
                />
              ))}
            </div>
          )}
        </div>

        {/* Side Panel - Participants & Chat */}
        <AnimatePresence>
          {showParticipants && (
            <motion.div
              initial={{ x: 400 }}
              animate={{ x: 0 }}
              exit={{ x: 400 }}
              transition={{ duration: 0.3 }}
              className="w-full md:w-80 border-l border-border/20 bg-card flex flex-col"
            >
              <div className="flex items-center justify-between border-b border-border/20 p-4">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  <h2 className="font-semibold text-foreground">
                    Participants
                  </h2>
                </div>
                <button
                  onClick={() => setShowParticipants(false)}
                  className="p-1 hover:bg-muted rounded"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {activeParticipants.map((participant: any, idx: number) => {
                  const isSelf = participant.id === currentUser.id
                  return (
                    <motion.div
                      key={participant.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors"
                    >
                      <img
                        src={participant.avatar}
                        alt={participant.name}
                        className="h-8 w-8 rounded-full"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {participant.name}
                          {isSelf && (
                            <span className="text-xs text-muted-foreground ml-2">
                              (You)
                            </span>
                          )}
                          {participant.isHost && (
                            <span className="text-xs text-primary font-semibold ml-2">
                              (Host)
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Joined{' '}
                          {new Date(participant.joinedAt).toLocaleTimeString()}
                        </p>
                      </div>

                      {/* Host controls for other participants */}
                      {isHost && !isSelf && (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => toggleMute(participant.id, !participant.isMuted)}
                            className={`p-1.5 rounded-full hover:bg-background transition-colors ${
                              participant.isMuted ? 'text-destructive' : 'text-muted-foreground'
                            }`}
                            title={participant.isMuted ? 'Unmute' : 'Mute'}
                          >
                            {participant.isMuted ? (
                              <MicOff className="h-4 w-4" />
                            ) : (
                              <Mic className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            onClick={() => toggleCamera(participant.id, !participant.cameraEnabled)}
                            className={`p-1.5 rounded-full hover:bg-background transition-colors ${
                              !participant.cameraEnabled ? 'text-destructive' : 'text-muted-foreground'
                            }`}
                            title={participant.cameraEnabled ? 'Turn Camera Off' : 'Turn Camera On'}
                          >
                            {participant.cameraEnabled ? (
                              <Video className="h-4 w-4" />
                            ) : (
                              <VideoOff className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            onClick={() => removeParticipant(participant.id)}
                            className="p-1.5 rounded-full hover:bg-destructive/10 text-destructive transition-colors"
                            title="Remove from meeting"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )
                })}
              </div>

              {isHost && activeParticipants.length > 1 && (
                <div className="border-t border-border/20 p-4">
                  <Button
                    onClick={muteAll}
                    variant="outline"
                    className="w-full text-destructive border-destructive hover:bg-destructive/10"
                  >
                    Mute All
                  </Button>
                </div>
              )}

              <div className="border-t border-border/20 p-4 space-y-2">
                <p className="text-xs text-muted-foreground">Room ID:</p>
                <button
                  onClick={handleCopyRoomId}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors text-sm font-mono text-foreground"
                >
                  <span className="truncate">{meeting.roomId}</span>
                  <Copy className="h-4 w-4 flex-shrink-0 ml-2" />
                </button>
                {copied && (
                  <p className="text-xs text-green-500">Copied to clipboard!</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Meeting Toolbar */}
      <MeetingToolbar
        onEndCall={handleEndMeeting}
        onShowParticipants={() => setShowParticipants(!showParticipants)}
        participantCount={activeParticipants.length}
      />
    </div>
  )
}
