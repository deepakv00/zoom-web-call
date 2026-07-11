const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:8000/api/v1'

export interface ApiParticipant {
  id: string
  meeting_uuid: string
  display_name: string
  is_host: boolean
  is_muted: boolean
  camera_enabled: boolean
  status: 'joined' | 'left' | 'removed'
  joined_at: string
  left_at: string | null
}

export interface ApiMeeting {
  meeting_uuid: string
  meeting_code: string
  title: string
  scheduled_time: string
  duration_minutes: number
  status: 'upcoming' | 'live' | 'completed' | 'cancelled'
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  })
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new Error(body.detail ?? 'Request failed')
  }
  return response.status === 204 ? (undefined as T) : response.json()
}

export const api = {
  dashboard: () => request<{ upcoming: ApiMeeting[]; recent: ApiMeeting[]; live: ApiMeeting[]; total_meetings: number; upcoming_count: number; live_count: number; completed_count: number }>('/dashboard'),
  meeting: (id: string) => request<ApiMeeting>(`/meetings/${id}`),
  participants: (id: string) => request<ApiParticipant[]>(`/meetings/${id}/participants`),
  createInstant: (payload: { title: string; duration_minutes: number; host_name: string }) => request<ApiMeeting>('/meetings/create', { method: 'POST', body: JSON.stringify(payload) }),
  schedule: (payload: { title: string; duration_minutes: number; host_name: string; scheduled_time: string }) => request<ApiMeeting>('/meetings/schedule', { method: 'POST', body: JSON.stringify(payload) }),
  join: (payload: { meeting_code: string; display_name: string }) => request<ApiParticipant>('/meetings/join', { method: 'POST', body: JSON.stringify(payload) }),
  end: (id: string) => request<ApiMeeting>(`/meetings/${id}/end`, { method: 'PATCH' }),
  muteParticipant: (id: string, enabled: boolean) => request<ApiParticipant>(`/participants/${id}/mute`, { method: 'PATCH', body: JSON.stringify({ enabled }) }),
  cameraParticipant: (id: string, enabled: boolean) => request<ApiParticipant>(`/participants/${id}/camera`, { method: 'PATCH', body: JSON.stringify({ enabled }) }),
  removeParticipant: (id: string) => request<void>(`/participants/${id}`, { method: 'DELETE' }),
}
