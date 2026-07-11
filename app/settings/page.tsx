'use client'

import { useState, useEffect } from 'react'
import { Navbar } from '@/components/navbar'
import { Sidebar } from '@/components/sidebar'
import { Button } from '@/components/ui/button'
import { useMeetingStore } from '@/lib/store'
import { motion } from 'framer-motion'
import { Settings, Bell, Lock, Monitor } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function SettingsPage() {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('general')
  
  const currentUser = useMeetingStore((state) => state.currentUser)

  // Initialize and persist state to localStorage
  const [notificationSettings, setNotificationSettings] = useState({
    reminders: true,
    chatMessages: true,
    recordingUpdates: true,
  })

  const [privacySettings, setPrivacySettings] = useState({
    allowRecording: true,
    showOnlineStatus: true,
    enableChat: true,
  })

  const [deviceSettings, setDeviceSettings] = useState({
    microphone: 'Default Microphone',
    camera: 'Default Camera',
    speaker: 'Default Speaker',
  })

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedNotifications = localStorage.getItem('zoom-settings-notifications')
      const storedPrivacy = localStorage.getItem('zoom-settings-privacy')
      const storedDevices = localStorage.getItem('zoom-settings-devices')

      if (storedNotifications) setNotificationSettings(JSON.parse(storedNotifications))
      if (storedPrivacy) setPrivacySettings(JSON.parse(storedPrivacy))
      if (storedDevices) setDeviceSettings(JSON.parse(storedDevices))
    }
  }, [])

  const handleNotificationChange = (key: keyof typeof notificationSettings) => {
    const updated = { ...notificationSettings, [key]: !notificationSettings[key] }
    setNotificationSettings(updated)
    localStorage.setItem('zoom-settings-notifications', JSON.stringify(updated))
  }

  const handlePrivacyChange = (key: keyof typeof privacySettings) => {
    const updated = { ...privacySettings, [key]: !privacySettings[key] }
    setPrivacySettings(updated)
    localStorage.setItem('zoom-settings-privacy', JSON.stringify(updated))
  }

  const handleDeviceChange = (key: keyof typeof deviceSettings, value: string) => {
    const updated = { ...deviceSettings, [key]: value }
    setDeviceSettings(updated)
    localStorage.setItem('zoom-settings-devices', JSON.stringify(updated))
  }

  const tabs = [
    { id: 'general', label: 'General', icon: Settings },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy', icon: Lock },
    { id: 'audio', label: 'Audio & Video', icon: Monitor },
  ]

  return (
    <div className="flex h-screen flex-col lg:flex-row">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />

        <main className="flex-1 overflow-y-auto bg-background">
          <div className="mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Settings
              </h1>
              <p className="text-muted-foreground">
                Customize your Zoom experience
              </p>
            </div>

            {/* Tabs */}
            <div className="mb-8 flex gap-2 border-b border-border overflow-x-auto">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-3 font-medium border-b-2 whitespace-nowrap transition-colors ${
                      activeTab === tab.id
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                )
              })}
            </div>

            {/* General Settings */}
            {activeTab === 'general' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
                  <h2 className="text-lg font-semibold text-foreground mb-4">
                    Profile Information
                  </h2>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={currentUser?.avatar}
                        alt={currentUser?.name}
                        className="h-16 w-16 rounded-full bg-background border border-border"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-foreground">
                          {currentUser?.name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {currentUser?.email || 'you@example.com'}
                        </p>
                      </div>
                      <Button variant="outline" onClick={() => router.push('/profile')}>
                        Edit
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
                  <h2 className="text-lg font-semibold text-foreground mb-4">
                    Display
                  </h2>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-foreground">Theme Mode</p>
                        <p className="text-sm text-muted-foreground">
                          Toggle between light and dark modes in the top navbar
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Notifications */}
            {activeTab === 'notifications' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-lg border border-border bg-card p-6 shadow-sm"
              >
                <h2 className="text-lg font-semibold text-foreground mb-6">
                  Notification Preferences
                </h2>
                <div className="space-y-4">
                  {[
                    { key: 'reminders', label: 'Meeting reminders' },
                    { key: 'chatMessages', label: 'Chat messages' },
                    { key: 'recordingUpdates', label: 'Recording updates' },
                  ].map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between p-4 hover:bg-muted rounded-lg transition-colors"
                    >
                      <label className="font-medium text-foreground cursor-pointer select-none">
                        {item.label}
                      </label>
                      <input
                        type="checkbox"
                        checked={notificationSettings[item.key as keyof typeof notificationSettings]}
                        onChange={() => handleNotificationChange(item.key as keyof typeof notificationSettings)}
                        className="h-5 w-5 rounded border-border text-primary focus:ring-primary"
                      />
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Privacy */}
            {activeTab === 'privacy' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-lg border border-border bg-card p-6 shadow-sm"
              >
                <h2 className="text-lg font-semibold text-foreground mb-6">
                  Privacy Settings
                </h2>
                <div className="space-y-4">
                  {[
                    { key: 'allowRecording', label: 'Allow recording' },
                    { key: 'showOnlineStatus', label: 'Show online status' },
                    { key: 'enableChat', label: 'Enable chat' },
                  ].map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center justify-between p-4 hover:bg-muted rounded-lg transition-colors"
                    >
                      <label className="font-medium text-foreground cursor-pointer select-none">
                        {item.label}
                      </label>
                      <input
                        type="checkbox"
                        checked={privacySettings[item.key as keyof typeof privacySettings]}
                        onChange={() => handlePrivacyChange(item.key as keyof typeof privacySettings)}
                        className="h-5 w-5 rounded border-border text-primary focus:ring-primary"
                      />
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Audio & Video */}
            {activeTab === 'audio' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="rounded-lg border border-border bg-card p-6 shadow-sm"
              >
                <h2 className="text-lg font-semibold text-foreground mb-6">
                  Audio & Video Devices
                </h2>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Microphone
                    </label>
                    <select
                      value={deviceSettings.microphone}
                      onChange={(e) => handleDeviceChange('microphone', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground"
                    >
                      <option>Default Microphone</option>
                      <option>USB Microphone</option>
                      <option>Built-in Mic Array</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Camera
                    </label>
                    <select
                      value={deviceSettings.camera}
                      onChange={(e) => handleDeviceChange('camera', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground"
                    >
                      <option>Default Camera</option>
                      <option>External Webcam</option>
                      <option>Integrated Webcam</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Speaker
                    </label>
                    <select
                      value={deviceSettings.speaker}
                      onChange={(e) => handleDeviceChange('speaker', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground"
                    >
                      <option>Default Speaker</option>
                      <option>Headphones (Stereo)</option>
                      <option>Realtek Speaker Array</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
