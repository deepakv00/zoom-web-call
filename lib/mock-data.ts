import { Participant, Meeting } from './store'

export const mockParticipants: Participant[] = [
  {
    id: '1',
    name: 'You',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=You',
    joinedAt: Date.now(),
  },
  {
    id: '2',
    name: 'Sarah Johnson',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah',
    joinedAt: Date.now() - 60000,
  },
  {
    id: '3',
    name: 'Mike Chen',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mike',
    joinedAt: Date.now() - 120000,
  },
  {
    id: '4',
    name: 'Emma Davis',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=emma',
    joinedAt: Date.now() - 180000,
  },
]

export const mockMeetings: Meeting[] = [
  {
    id: 'inst-1',
    title: 'Team Standup',
    type: 'instant',
    startTime: Date.now() - 3600000,
    duration: 1800000,
    participants: mockParticipants.slice(0, 3),
    roomId: 'room-1',
  },
  {
    id: 'sch-1',
    title: 'Product Planning Session',
    type: 'scheduled',
    startTime: Date.now() + 3600000,
    duration: 5400000,
    participants: [mockParticipants[0]],
    roomId: 'room-2',
  },
  {
    id: 'sch-2',
    title: 'Client Presentation',
    type: 'scheduled',
    startTime: Date.now() + 86400000,
    duration: 3600000,
    participants: [mockParticipants[0]],
    roomId: 'room-3',
  },
  {
    id: 'inst-2',
    title: 'Quick Sync',
    type: 'instant',
    startTime: Date.now() - 7200000,
    duration: 900000,
    participants: mockParticipants.slice(0, 2),
    roomId: 'room-4',
  },
]

export function getInitialUser(): Participant {
  return mockParticipants[0]
}
