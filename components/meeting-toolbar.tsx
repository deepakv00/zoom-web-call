'use client'

import { Button } from '@/components/ui/button'
import { Mic, MicOff, Video, VideoOff, Phone, Share2, Settings, Users } from 'lucide-react'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { useMeetingStore } from '@/lib/store'

interface MeetingToolbarProps {
  onEndCall?: () => void
  onShowParticipants?: () => void
  participantCount?: number
}

export function MeetingToolbar({
  onEndCall,
  onShowParticipants,
  participantCount = 0,
}: MeetingToolbarProps) {
  const currentUser = useMeetingStore((state) => state.currentUser)
  const toggleMute = useMeetingStore((state) => state.toggleMute)
  const toggleCamera = useMeetingStore((state) => state.toggleCamera)

  const micOn = currentUser ? !currentUser.isMuted : true
  const videoOn = currentUser ? currentUser.cameraEnabled : true

  const handleToggleMic = () => {
    if (currentUser) {
      toggleMute(currentUser.id, !currentUser.isMuted)
    }
  }

  const handleToggleVideo = () => {
    if (currentUser) {
      toggleCamera(currentUser.id, !currentUser.cameraEnabled)
    }
  }

  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.3 }}
      className="border-t border-border bg-card p-4"
    >
      <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-center gap-3 sm:justify-between">
        {/* Left section - Meeting info (hidden on mobile) */}
        <div className="hidden sm:block text-sm text-muted-foreground">
          <p>
            {participantCount} participant{participantCount !== 1 ? 's' : ''} in
            call
          </p>
        </div>

        {/* Center section - Main controls */}
        <div className="flex gap-2 order-3 sm:order-none w-full sm:w-auto justify-center">
          <Button
            variant={micOn ? 'default' : 'destructive'}
            size="icon"
            onClick={handleToggleMic}
            className="rounded-full"
            title={micOn ? 'Mute Mic' : 'Unmute Mic'}
          >
            {micOn ? (
              <Mic className="h-5 w-5" />
            ) : (
              <MicOff className="h-5 w-5" />
            )}
          </Button>

          <Button
            variant={videoOn ? 'default' : 'destructive'}
            size="icon"
            onClick={handleToggleVideo}
            className="rounded-full"
            title={videoOn ? 'Turn Camera Off' : 'Turn Camera On'}
          >
            {videoOn ? (
              <Video className="h-5 w-5" />
            ) : (
              <VideoOff className="h-5 w-5" />
            )}
          </Button>

          <Button
            variant="secondary"
            size="icon"
            className="rounded-full"
          >
            <Share2 className="h-5 w-5" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={onShowParticipants}
            className="rounded-full"
          >
            <Users className="h-5 w-5" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
          >
            <Settings className="h-5 w-5" />
          </Button>

          <Button
            variant="destructive"
            size="icon"
            onClick={onEndCall}
            className="rounded-full"
          >
            <Phone className="h-5 w-5 rotate-[135deg]" />
          </Button>
        </div>

        {/* Right section - End call text (hidden on mobile) */}
        <div className="hidden sm:block">
          <Button
            variant="destructive"
            onClick={onEndCall}
          >
            End Call
          </Button>
        </div>
      </div>
    </motion.div>
  )
}
