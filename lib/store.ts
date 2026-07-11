import { create } from 'zustand'
import { api, ApiMeeting, ApiParticipant } from './api'

export interface Participant {
  id: string
  name: string
  avatar: string
  joinedAt: number
  isMuted: boolean
  cameraEnabled: boolean
  isHost: boolean
  status: 'joined' | 'left' | 'removed'
  email?: string
  phone?: string
  location?: string
  bio?: string
}

export interface Meeting {
  id: string
  title: string
  type: 'instant' | 'scheduled'
  startTime: number
  duration: number
  participants: Participant[]
  roomId: string
  status: 'upcoming' | 'live' | 'completed' | 'cancelled'
}

const avatarFor = (name: string) => `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`

const mapParticipant = (participant: ApiParticipant): Participant => ({
  id: participant.id,
  name: participant.display_name,
  avatar: avatarFor(participant.display_name),
  joinedAt: new Date(participant.joined_at).getTime(),
  isMuted: participant.is_muted,
  cameraEnabled: participant.camera_enabled,
  isHost: participant.is_host,
  status: participant.status,
})

const mapMeeting = (meeting: ApiMeeting, participants: Participant[] = []): Meeting => ({
  id: meeting.meeting_uuid,
  title: meeting.title,
  type: meeting.status === 'upcoming' ? 'scheduled' : 'instant',
  startTime: new Date(meeting.scheduled_time).getTime(),
  duration: meeting.duration_minutes * 60_000,
  participants,
  roomId: meeting.meeting_code,
  status: meeting.status,
})

interface MeetingState {
  currentUser: Participant | null
  meetings: Meeting[]
  recentMeetings: Meeting[]
  upcomingMeetings: Meeting[]
  liveMeetings: Meeting[]
  currentMeetingId: string | null
  dashboardStats: { total: number; upcoming: number; live: number; completed: number }
  dashboardError: string | null
  setCurrentUser: (user: Participant) => void
  loadDashboard: () => Promise<void>
  loadMeeting: (id: string) => Promise<Meeting>
  createInstantMeeting: (title: string) => Promise<Meeting>
  scheduleMeeting: (title: string, startTime: number, duration: number) => Promise<Meeting>
  joinMeeting: (code: string, displayName?: string) => Promise<Meeting>
  endMeeting: (id: string) => Promise<void>
  setCurrentMeetingId: (id: string | null) => void
  toggleMute: (participantId: string, enabled: boolean) => Promise<void>
  toggleCamera: (participantId: string, enabled: boolean) => Promise<void>
  removeParticipant: (participantId: string) => Promise<void>
  muteAll: () => Promise<void>
}

const syncCurrentUser = (set: (partial: Partial<MeetingState>) => void, meeting: Meeting, name: string) => {
  const self = meeting.participants.find((participant) => participant.name === name)
  if (self) {
    set({ currentUser: self })
    if (typeof window !== 'undefined') {
      localStorage.setItem('zoom-current-user', JSON.stringify(self))
    }
  }
}

const getStoredUser = (): Participant | null => {
  if (typeof window === 'undefined') return null
  const stored = localStorage.getItem('zoom-current-user')
  return stored ? JSON.parse(stored) : null
}

export const useMeetingStore = create<MeetingState>((set, get) => ({
  currentUser: getStoredUser(),
  meetings: [],
  recentMeetings: [],
  upcomingMeetings: [],
  liveMeetings: [],
  currentMeetingId: null,
  dashboardStats: { total: 0, upcoming: 0, live: 0, completed: 0 },
  dashboardError: null,
  setCurrentUser: (currentUser) => {
    set({ currentUser })
    if (typeof window !== 'undefined') {
      localStorage.setItem('zoom-current-user', JSON.stringify(currentUser))
    }
  },
  loadDashboard: async () => {
    try {
      const dashboard = await api.dashboard()
      const upcoming = dashboard.upcoming.map((m) => mapMeeting(m))
      const live = dashboard.live.map((m) => mapMeeting(m))
      const recent = dashboard.recent.map((m) => mapMeeting(m))
      set({
        meetings: [...upcoming, ...live, ...recent],
        upcomingMeetings: upcoming,
        liveMeetings: live,
        recentMeetings: recent,
        dashboardStats: {
          total: dashboard.total_meetings,
          upcoming: dashboard.upcoming_count,
          live: dashboard.live_count,
          completed: dashboard.completed_count,
        },
        dashboardError: null,
      })
    } catch (err) {
      set({
        dashboardError: err instanceof Error ? err.message : 'Failed to load dashboard',
      })
    }
  },
  loadMeeting: async (id) => {
    const [data, participants] = await Promise.all([api.meeting(id), api.participants(id)])
    const mappedParticipants = participants.map(mapParticipant)
    const meeting = mapMeeting(data, mappedParticipants)
    const meetings = [...get().meetings.filter((item) => item.id !== id), meeting]
    set({ meetings, currentMeetingId: id })
    return meeting
  },
  createInstantMeeting: async (title) => {
    const user = get().currentUser
    if (!user?.name) throw new Error('A display name is required')
    const data = await api.createInstant({ title, duration_minutes: 60, host_name: user.name })
    const meeting = await get().loadMeeting(data.meeting_uuid)
    syncCurrentUser(set, meeting, user.name)
    return meeting
  },
  scheduleMeeting: async (title, startTime, duration) => {
    const user = get().currentUser
    if (!user?.name) throw new Error('A display name is required')
    const data = await api.schedule({
      title,
      duration_minutes: Math.round(duration / 60_000),
      host_name: user.name,
      scheduled_time: new Date(startTime).toISOString(),
    })
    await get().loadDashboard()
    const meeting = await get().loadMeeting(data.meeting_uuid)
    syncCurrentUser(set, meeting, user.name)
    return meeting
  },
  joinMeeting: async (code, displayName) => {
    const name = displayName?.trim() || get().currentUser?.name
    if (!name) throw new Error('A display name is required')
    const participant = await api.join({ meeting_code: code, display_name: name })
    const mappedParticipant = mapParticipant(participant)
    get().setCurrentUser(mappedParticipant)
    return get().loadMeeting(participant.meeting_uuid)
  },
  endMeeting: async (id) => {
    await api.end(id)
    await get().loadDashboard()
    set({ currentMeetingId: null })
  },
  setCurrentMeetingId: (currentMeetingId) => set({ currentMeetingId }),
  toggleMute: async (participantId, enabled) => {
    const updated = await api.muteParticipant(participantId, enabled)
    const currentId = get().currentMeetingId
    if (currentId) {
      const meetings = get().meetings.map((m) => {
        if (m.id === currentId) {
          return {
            ...m,
            participants: m.participants.map((p) => (p.id === participantId ? mapParticipant(updated) : p)),
          }
        }
        return m
      })
      set({ meetings })
    }
    if (get().currentUser?.id === participantId) {
      get().setCurrentUser(mapParticipant(updated))
    }
  },
  toggleCamera: async (participantId, enabled) => {
    const updated = await api.cameraParticipant(participantId, enabled)
    const currentId = get().currentMeetingId
    if (currentId) {
      const meetings = get().meetings.map((m) => {
        if (m.id === currentId) {
          return {
            ...m,
            participants: m.participants.map((p) => (p.id === participantId ? mapParticipant(updated) : p)),
          }
        }
        return m
      })
      set({ meetings })
    }
    if (get().currentUser?.id === participantId) {
      get().setCurrentUser(mapParticipant(updated))
    }
  },
  removeParticipant: async (participantId) => {
    await api.removeParticipant(participantId)
    const currentId = get().currentMeetingId
    if (currentId) {
      const meetings = get().meetings.map((m) => {
        if (m.id === currentId) {
          return {
            ...m,
            participants: m.participants.filter((p) => p.id !== participantId),
          }
        }
        return m
      })
      set({ meetings })
    }
  },
  muteAll: async () => {
    const currentId = get().currentMeetingId
    if (!currentId) return
    const meeting = get().meetings.find((m) => m.id === currentId)
    if (!meeting) return
    await Promise.all(
      meeting.participants.map((p) => {
        if (!p.isMuted && !p.isHost) {
          return api.muteParticipant(p.id, true)
        }
        return Promise.resolve()
      })
    )
    await get().loadMeeting(currentId)
  },
}))
