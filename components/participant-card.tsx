'use client'

import { Participant, useMeetingStore } from '@/lib/store'
import { motion } from 'framer-motion'
import { Mic, MicOff, Video, VideoOff } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface ParticipantCardProps {
  participant: Participant
  isMainSpeaker?: boolean
}

export function ParticipantCard({
  participant,
  isMainSpeaker = false,
}: ParticipantCardProps) {
  const currentUser = useMeetingStore((state) => state.currentUser)
  const toggleMute = useMeetingStore((state) => state.toggleMute)
  const toggleCamera = useMeetingStore((state) => state.toggleCamera)

  const isSelf = participant.id === currentUser?.id
  const isHost = currentUser?.isHost
  const canControl = isSelf || isHost

  const audioOn = !participant.isMuted
  const videoOn = participant.cameraEnabled

  const videoRef = useRef<HTMLVideoElement>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)

  useEffect(() => {
    let active = true

    if (isSelf && videoOn) {
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: false })
        .then((mediaStream) => {
          if (!active) {
            mediaStream.getTracks().forEach((track) => track.stop())
            return
          }
          setStream(mediaStream)
          if (videoRef.current) {
            videoRef.current.srcObject = mediaStream
          }
        })
        .catch((err) => {
          console.warn('Failed to access camera:', err)
        })
    } else {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop())
        setStream(null)
      }
    }

    return () => {
      active = false
      if (stream) {
        stream.getTracks().forEach((track) => track.stop())
      }
    }
  }, [isSelf, videoOn])

  return (
    <motion.div
      layout
      className={`relative overflow-hidden rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 ${
        isMainSpeaker ? 'col-span-2 row-span-2' : ''
      }`}
    >
      <div className="relative w-full" style={{ aspectRatio: isMainSpeaker ? '16/9' : '1' }}>
        {isSelf && videoOn && stream ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="h-full w-full object-cover scale-x-[-1] bg-black"
          />
        ) : (
          <img
            src={participant.avatar}
            alt={participant.name}
            className="h-full w-full object-cover"
          />
        )}

        {/* Video status overlay - only interactive if user has permission */}
        {canControl && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 hover:opacity-100 transition-opacity">
            <div className="flex gap-2">
              <button
                onClick={() => toggleCamera(participant.id, !participant.cameraEnabled)}
                className="rounded-full bg-foreground/20 p-3 hover:bg-foreground/30 transition-colors"
                title={videoOn ? 'Turn Camera Off' : 'Turn Camera On'}
              >
                {videoOn ? (
                  <Video className="h-5 w-5 text-foreground" />
                ) : (
                  <VideoOff className="h-5 w-5 text-destructive" />
                )}
              </button>
              <button
                onClick={() => toggleMute(participant.id, !participant.isMuted)}
                className="rounded-full bg-foreground/20 p-3 hover:bg-foreground/30 transition-colors"
                title={audioOn ? 'Mute' : 'Unmute'}
              >
                {audioOn ? (
                  <Mic className="h-5 w-5 text-foreground" />
                ) : (
                  <MicOff className="h-5 w-5 text-destructive" />
                )}
              </button>
            </div>
          </div>
        )}

        {/* Participant name */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
          <p className="text-sm font-semibold text-white">
            {participant.name}
            {isSelf && <span className="text-xs text-gray-300 ml-1">(You)</span>}
            {participant.isHost && <span className="text-xs text-primary font-semibold ml-1">(Host)</span>}
          </p>
          {!videoOn && (
            <p className="text-xs text-gray-300 flex items-center gap-1 mt-1">
              <VideoOff className="h-3 w-3" /> Video off
            </p>
          )}
        </div>

        {/* Status indicators */}
        <div className="absolute top-3 right-3 flex gap-2">
          {audioOn ? (
            <div className="rounded-full bg-green-500/20 p-2">
              <Mic className="h-4 w-4 text-green-500" />
            </div>
          ) : (
            <div className="rounded-full bg-destructive/20 p-2">
              <MicOff className="h-4 w-4 text-destructive" />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
