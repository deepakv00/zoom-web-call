'use client'

import { useState, useEffect } from 'react'
import { Navbar } from '@/components/navbar'
import { Sidebar } from '@/components/sidebar'
import { Button } from '@/components/ui/button'
import { useMeetingStore } from '@/lib/store'
import { motion } from 'framer-motion'
import { Camera, Mail, Phone, MapPin, Edit2, Save, X } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function ProfilePage() {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)

  const currentUser = useMeetingStore((state) => state.currentUser)
  const setCurrentUser = useMeetingStore((state) => state.setCurrentUser)
  const meetings = useMeetingStore((state) => state.meetings)
  const dashboardStats = useMeetingStore((state) => state.dashboardStats)
  const loadDashboard = useMeetingStore((state) => state.loadDashboard)

  const [formData, setFormData] = useState({
    name: currentUser?.name || 'You',
    email: currentUser?.email || 'you@example.com',
    phone: currentUser?.phone || '+1 (555) 123-4567',
    location: currentUser?.location || 'San Francisco, CA',
    bio: currentUser?.bio || 'Video conferencing enthusiast and remote work advocate.',
  })

  useEffect(() => {
    loadDashboard().catch(console.error)
  }, [loadDashboard])

  useEffect(() => {
    if (currentUser) {
      setFormData({
        name: currentUser.name || 'You',
        email: currentUser.email || 'you@example.com',
        phone: currentUser.phone || '+1 (555) 123-4567',
        location: currentUser.location || 'San Francisco, CA',
        bio: currentUser.bio || 'Video conferencing enthusiast and remote work advocate.',
      })
    }
  }, [currentUser])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSave = () => {
    setIsEditing(false)
    if (currentUser) {
      setCurrentUser({
        ...currentUser,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        location: formData.location,
        bio: formData.bio,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(formData.name)}`,
      })
    }
    console.log('Profile saved:', formData)
  }

  // Calculate dynamic stats from live database meetings
  const totalMeetings = dashboardStats.total
  const completedMeetings = dashboardStats.completed
  // Estimate 45 minutes per completed meeting
  const hoursRecorded = ((completedMeetings * 45) / 60).toFixed(1)

  // Get list of unique participant names met across all meetings
  const participantsList = meetings.flatMap((m) => m.participants.map((p) => p.name))
  const uniqueParticipants = Array.from(new Set(participantsList)).filter(
    (name) => name !== currentUser?.name && name !== 'You'
  )
  const participantsMet = uniqueParticipants.length
  const activeContacts = Math.max(0, participantsMet)

  return (
    <div className="flex h-screen flex-col lg:flex-row">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <main className="flex-1 overflow-y-auto bg-background">
          <div className="mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-foreground mb-2">
                My Profile
              </h1>
              <p className="text-muted-foreground">
                Manage your profile information and preferences
              </p>
            </div>

            {/* Profile Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-lg border border-border bg-card p-8 mb-8 shadow-sm"
            >
              <div className="flex flex-col sm:flex-row gap-8 items-start">
                {/* Avatar Section */}
                <div className="relative mx-auto sm:mx-0">
                  <img
                    src={currentUser?.avatar}
                    alt={currentUser?.name}
                    className="h-32 w-32 rounded-full object-cover border-4 border-primary/20 bg-background"
                  />
                  <button className="absolute bottom-0 right-0 bg-primary text-primary-foreground rounded-full p-2.5 hover:bg-primary/90 transition-colors shadow-lg">
                    <Camera className="h-5 w-5" />
                  </button>
                </div>

                {/* Basic Info */}
                <div className="flex-1 text-center sm:text-left">
                  <h2 className="text-2xl font-bold text-foreground mb-1">
                    {currentUser?.name}
                  </h2>
                  <p className="text-muted-foreground text-sm mb-6">
                    Member since January 2024
                  </p>

                  <div className="space-y-3 flex flex-col items-center sm:items-start">
                    <div className="flex items-center gap-3 text-foreground text-sm">
                      <Mail className="h-4 w-4 text-primary" />
                      <span>{formData.email}</span>
                    </div>
                    <div className="flex items-center gap-3 text-foreground text-sm">
                      <Phone className="h-4 w-4 text-primary" />
                      <span>{formData.phone}</span>
                    </div>
                    <div className="flex items-center gap-3 text-foreground text-sm">
                      <MapPin className="h-4 w-4 text-primary" />
                      <span>{formData.location}</span>
                    </div>
                  </div>

                  <div className="mt-6 flex justify-center sm:justify-start">
                    <Button
                      onClick={() => setIsEditing(!isEditing)}
                      className="gap-2"
                    >
                      <Edit2 className="h-4 w-4" />
                      {isEditing ? 'Cancel' : 'Edit Profile'}
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Edit Form */}
            {isEditing && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-lg border border-border bg-card p-8 mb-8 shadow-sm"
              >
                <h3 className="text-xl font-bold text-foreground mb-6">
                  Edit Profile Information
                </h3>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Location
                    </label>
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Bio
                    </label>
                    <textarea
                      name="bio"
                      value={formData.bio}
                      onChange={handleInputChange}
                      rows={3}
                      className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                    />
                  </div>

                  <div className="flex gap-4 pt-4">
                    <Button
                      onClick={handleSave}
                      className="gap-2 flex-1"
                    >
                      <Save className="h-4 w-4" />
                      Save Changes
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setIsEditing(false)}
                      className="gap-2 flex-1"
                    >
                      <X className="h-4 w-4" />
                      Cancel
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Profile Statistics */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
              {[
                { label: 'Total Meetings', value: totalMeetings },
                { label: 'Hours Recorded', value: hoursRecorded },
                { label: 'Participants Met', value: participantsMet },
                { label: 'Active Contacts', value: activeContacts },
              ].map((stat, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="rounded-lg border border-border bg-card p-6 text-center shadow-sm"
                >
                  <p className="text-3xl font-bold text-primary mb-1">
                    {stat.value}
                  </p>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">{stat.label}</p>
                </motion.div>
              ))}
            </div>

            {/* Account Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="rounded-lg border border-border bg-card p-8 shadow-sm"
            >
              <h3 className="text-lg font-bold text-foreground mb-6">
                Account Actions
              </h3>

              <div className="space-y-4">
                <button className="w-full flex items-center justify-between p-4 hover:bg-muted rounded-lg transition-colors text-left">
                  <div>
                    <p className="font-medium text-foreground">Change Password</p>
                    <p className="text-sm text-muted-foreground">
                      Update your account security
                    </p>
                  </div>
                  <span className="text-primary">→</span>
                </button>

                <button className="w-full flex items-center justify-between p-4 hover:bg-muted rounded-lg transition-colors text-left">
                  <div>
                    <p className="font-medium text-foreground">Download Data</p>
                    <p className="text-sm text-muted-foreground">
                      Export your meeting data and recordings
                    </p>
                  </div>
                  <span className="text-primary">→</span>
                </button>

                <button className="w-full flex items-center justify-between p-4 hover:bg-destructive/10 rounded-lg transition-colors text-left">
                  <div>
                    <p className="font-medium text-destructive">Delete Account</p>
                    <p className="text-sm text-muted-foreground">
                      Permanently delete your account and data
                    </p>
                  </div>
                  <span className="text-destructive">→</span>
                </button>
              </div>
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  )
}
