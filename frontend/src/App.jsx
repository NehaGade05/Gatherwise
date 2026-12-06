import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

const starterEvents = [
  { id: 'evt-01', title: 'Future of AI in Education', category: 'Conference', date: '2026-11-18', time: '09:30', venue: 'Innovation Hall', capacity: 240, attendees: 186, status: 'Published', color: 'violet', symbol: '✳' },
  { id: 'evt-02', title: 'Designing for Everyone', category: 'Workshop', date: '2026-11-20', time: '13:00', venue: 'Studio 204', capacity: 48, attendees: 36, status: 'Published', color: 'peach', symbol: '✳' },
  { id: 'evt-03', title: 'Campus Founders Meetup', category: 'Networking', date: '2026-11-22', time: '17:30', venue: 'The Commons', capacity: 120, attendees: 89, status: 'Published', color: 'mint', symbol: '◉' },
  { id: 'evt-04', title: 'Research & Innovation Week', category: 'Academic', date: '2026-11-25', time: '10:00', venue: 'North Auditorium', capacity: 500, attendees: 312, status: 'Draft', color: 'blue', symbol: '⌘' },
]

const attendees = [
  { name: 'Olivia Rhye', email: 'olivia.rhye@campus.edu', event: 'Future of AI in Education', status: 'Checked in', initials: 'OR', color: 'avatar-lilac' },
  { name: 'Phoenix Baker', email: 'phoenix.baker@campus.edu', event: 'Designing for Everyone', status: 'Registered', initials: 'PB', color: 'avatar-peach' },
  { name: 'Lana Steiner', email: 'lana.steiner@campus.edu', event: 'Future of AI in Education', status: 'Checked in', initials: 'LS', color: 'avatar-blue' },
  { name: 'Demi Wilkinson', email: 'demi.wilkinson@campus.edu', event: 'Campus Founders Meetup', status: 'Registered', initials: 'DW', color: 'avatar-mint' },
]

const navigation = [
  { label: 'Overview', icon: 'grid', group: 'Workspace' },
  { label: 'Events', icon: 'calendar' },
  { label: 'Schedule', icon: 'clock' },
  { label: 'Attendees', icon: 'users' },
  { label: 'Analytics', icon: 'chart' },
]

function Icon({ name, size = 18 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    chart: <><path d="M3 3v18h18" /><path d="m19 9-5 5-4-4-5 5" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    plus: <path d="M12 5v14m-7-7h14" />,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    down: <path d="m7 10 5 5 5-5" />,
    scan: <><path d="M4 8V5a1 1 0 0 1 1-1h3m8 0h3a1 1 0 0 1 1 1v3m0 8v3a1 1 0 0 1-1 1h-3m-8 0H5a1 1 0 0 1-1-1v-3M7 12h10M7 9h2m6 6h2" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
    chat: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" /></>,
    check: <path d="m5 12 4 4L19 6" />,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function formatDate(date) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function getChatReply(message, events) {
  const question = message.toLowerCase()
  const matchingEvent = events.find((event) => question.includes(event.title.toLowerCase()))

  if (matchingEvent) {
    return `${matchingEvent.title} is on ${formatDate(matchingEvent.date)} at ${matchingEvent.time} at ${matchingEvent.venue}. ${matchingEvent.attendees || 0} of ${matchingEvent.capacity} spots are registered.`
  }
  if (question.includes('create') || question.includes('new event') || question.includes('plan an event')) {
    return 'Select “Create event” near the top of the dashboard, fill in the event details, and submit the form. In demo mode, the event is saved for this session.'
  }
  if (question.includes('check in') || question.includes('check-in') || question.includes('qr')) {
    return 'Choose “QR check-in” in the sidebar, then enter the attendee’s ticket QR code. Checking tickets in requires the API and database to be connected.'
  }
  if (question.includes('attendee') || question.includes('registration') || question.includes('register')) {
    const registrations = events.reduce((total, event) => total + Number(event.attendees || 0), 0)
    return `There are ${registrations.toLocaleString()} registrations across ${events.length} events in the current dashboard data. Open “Attendees” to view the attendee list.`
  }
  if (question.includes('how many events') || question.includes('event count')) {
    return `There are ${events.length} events in the current dashboard data.`
  }
  if (question.includes('event') || question.includes('upcoming') || question.includes('schedule') || question.includes('calendar')) {
    if (!events.length) return 'There are no events to show yet. Create an event to add one to your workspace.'
    const eventList = events.slice(0, 5).map((event) => `${event.title} — ${formatDate(event.date)} at ${event.time}`).join('\n')
    return `Here are your events:\n${eventList}`
  }
  if (question.includes('analytics') || question.includes('report')) {
    return 'Open “Analytics” in the sidebar to see event totals, registrations, and attendance metrics.'
  }
  if (question.includes('hello') || question.includes('hi ') || question === 'hi' || question.includes('hey')) {
    return 'Hi! I can help you find event details or explain how to create events, manage attendees, and check in tickets.'
  }
  return 'I can help with event details, schedules, registrations, analytics, creating events, and QR check-in. Try asking “Show my events” or “How do I create an event?”'
}

function EventCard({ event, onSelect }) {
  const fill = Math.min(100, Math.round((event.attendees / Math.max(1, event.capacity)) * 100))
  return (
    <article className="event-card">
      <button className={`event-art art-${event.color || 'violet'}`} onClick={() => onSelect(event)} aria-label={`View ${event.title}`}>
        <span className="art-shape">{event.symbol || '✳'}</span>
        <span className="art-date">{formatDate(event.date)}</span>
        <span className="art-category">{event.category}</span>
      </button>
      <div className="event-card-body">
        <div className="event-card-title">
          <div><h3>{event.title}</h3><p><Icon name="clock" size={14} /> {event.time} <span>·</span> {event.venue}</p></div>
          <button className="icon-button subtle" onClick={() => onSelect(event)} aria-label={`More about ${event.title}`}><Icon name="arrow" size={16} /></button>
        </div>
        <div className="capacity-label"><span>{event.attendees} registered</span><span>{event.capacity} spots</span></div>
        <div className="progress-track"><span style={{ width: `${fill}%` }} /></div>
      </div>
    </article>
  )
}

function App() {
  const [activePage, setActivePage] = useState('Overview')
  const [events, setEvents] = useState([])
  const [apiStatus, setApiStatus] = useState('checking')
  const [analytics, setAnalytics] = useState(null)
  const [analyticsError, setAnalyticsError] = useState('')
  const [registrationRefresh, setRegistrationRefresh] = useState(0)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All events')
  const [modal, setModal] = useState('')
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [registrationEvent, setRegistrationEvent] = useState(null)
  const [noticeOpen, setNoticeOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [mobileNav, setMobileNav] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', text: 'Hi! I’m Gatherwise Help. Ask me about your events, attendees, or how to use the dashboard.' },
  ])
  const chatMessagesRef = useRef(null)

  useEffect(() => {
    let active = true
    Promise.all([fetch('/api/test'), fetch('/api/events')])
      .then(async ([healthResponse, eventsResponse]) => {
        if (!healthResponse.ok) throw new Error(`Database health check returned ${healthResponse.status}`)
        if (!eventsResponse.ok) throw new Error(`Events API returned ${eventsResponse.status}`)
        const data = await eventsResponse.json()
        if (!Array.isArray(data)) throw new Error('Events API returned an invalid response')
        return data
      })
      .then((data) => {
        if (!active) return
        setEvents(data.map((event) => ({ ...event, id: event.id || event._id })))
        setApiStatus('connected')
        fetch('/api/analytics')
          .then((response) => {
            if (!response.ok) throw new Error(`Analytics API returned ${response.status}`)
            return response.json()
          })
          .then((metrics) => {
            if (active) {
              setAnalytics(metrics)
              setAnalyticsError('')
            }
          })
          .catch((error) => {
            if (active) setAnalyticsError(error.message)
          })
      })
      .catch(() => {
        if (active) {
          setEvents(starterEvents)
          setApiStatus('demo')
        }
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 3500)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (chatOpen && chatMessagesRef.current) {
      chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight
    }
  }, [chatMessages, chatOpen])

  function sendChatMessage(message = chatInput) {
    const text = message.trim()
    if (!text) return
    setChatMessages((current) => [
      ...current,
      { role: 'user', text },
      { role: 'assistant', text: getChatReply(text, events) },
    ])
    setChatInput('')
  }

  const filteredEvents = useMemo(() => events.filter((event) => {
    const matchesText = `${event.title} ${event.venue} ${event.category}`.toLowerCase().includes(query.toLowerCase())
    return matchesText && (category === 'All events' || event.category === category)
  }), [events, query, category])

  function navigate(label) {
    setActivePage(label)
    setMobileNav(false)
  }

  async function refreshAnalytics() {
    const response = await fetch('/api/analytics')
    if (!response.ok) throw new Error(`Analytics API returned ${response.status}`)
    setAnalytics(await response.json())
    setAnalyticsError('')
  }

  async function createEvent(eventData) {
    const draftEvent = { ...eventData, id: `evt-${Date.now()}`, attendees: 0, status: 'Published', color: ['violet', 'peach', 'mint', 'blue'][events.length % 4], symbol: '✳' }
    let savedEvent = draftEvent
    if (apiStatus !== 'demo') {
      let response
      try {
        response = await fetch('/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(eventData) })
      } catch (error) {
        setToast(`Unable to reach the API: ${error.message}`)
        return false
      }
      const result = await response.json()
      if (!response.ok) {
        setToast(result.detail || `Event could not be saved (${response.status})`)
        return false
      }
      savedEvent = { ...draftEvent, ...result, id: result.id || result.event_id || draftEvent.id }
      refreshAnalytics().catch((error) => setAnalyticsError(error.message))
    }
    setEvents((current) => [savedEvent, ...current])
    setCategory('All events')
    setQuery('')
    setActivePage('Events')
    setModal('')
    setToast(apiStatus === 'demo' ? 'Event created in demo mode.' : 'Event created successfully.')
    return true
  }

  async function registerAttendee(name, email, event) {
    if (apiStatus === 'demo') {
      setToast('Connect the API and database to register attendees.')
      return false
    }
    if (!/^[a-f\d]{24}$/i.test(event.id)) {
      setToast('Sample events must be saved to the database before they can accept registrations.')
      return false
    }
    try {
      const response = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event_id: event.id, name, email }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.detail || 'Unable to register attendee')
      setEvents((current) => current.map((item) => item.id === event.id ? { ...item, attendees: Number(item.attendees || 0) + 1 } : item))
      setRegistrationRefresh((current) => current + 1)
      setToast(`Registered ${name}. Ticket code: ${result.qr_code}`)
      refreshAnalytics().catch((error) => setAnalyticsError(error.message))
      return true
    } catch (error) {
      setToast(error.message)
      return false
    }
  }

  async function checkIn(qrCode) {
    try {
      const response = await fetch('/api/attendance/check-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qr_code: qrCode }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.detail || 'Unable to check in ticket')
      setRegistrationRefresh((current) => current + 1)
      setToast(`${result.name} checked in successfully.`)
      refreshAnalytics().catch((error) => setAnalyticsError(error.message))
      return true
    } catch (error) {
      setToast(error.message)
      return false
    }
  }

  const pageTitle = activePage === 'Overview' ? 'Good morning, Rosie' : activePage
  const categories = ['All events', ...new Set(events.map((event) => event.category))]
  const registrationCount = analytics?.total_registrations ?? events.reduce((sum, event) => sum + Number(event.attendees || 0), 0)

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); navigate('Overview') }}>
          <span className="brand-mark"><span /><span /><span /><span /></span>
          <span>Gather<span className="brand-light">wise</span></span>
        </a>
        <div className="workspace-switcher">
          <div className="workspace-avatar">N</div>
          <div className="workspace-copy"><strong>SR University</strong><span>Free workspace</span></div>
          <Icon name="down" size={15} />
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {navigation.map((item) => <button key={item.label} className={`nav-item ${activePage === item.label ? 'nav-active' : ''}`} onClick={() => navigate(item.label)}><Icon name={item.icon} size={18} /><span>{item.label}</span>{item.label === 'Attendees' && <span className="nav-count">{registrationCount.toLocaleString()}</span>}</button>)}
        </nav>
        <div className="nav-label tools-label">TOOLS</div>
        <button className="nav-item" onClick={() => setModal('scan')}><Icon name="scan" size={18} /><span>QR check-in</span><span className="live-dot" /></button>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-spark">✳</div><strong>Need a hand?</strong><p>Our team is here to help you run your best event yet.</p><button onClick={() => setChatOpen(true)}>Chat with Gatherwise <Icon name="arrow" size={13} /></button></div>
          <button className="profile-button"><span className="profile-avatar">R</span><span className="profile-copy"><strong>Rosie</strong><small>Event coordinator</small></span><Icon name="down" size={15} /></button>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={() => setMobileNav((open) => !open)} aria-label="Toggle navigation"><Icon name="menu" /></button>
          <div className="breadcrumbs"><span>Workspace</span><Icon name="chevron" size={14} /><strong>{activePage}</strong></div>
          <div className="topbar-actions">
            <label className="search-box"><Icon name="search" size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search anything..." /><kbd>⌘ K</kbd></label>
            <div className="notification-wrap"><button className="icon-button notification-button" onClick={() => setNoticeOpen((open) => !open)} aria-label="Notifications"><Icon name="bell" size={19} /><i /></button>
              {noticeOpen && <div className="notification-popover"><strong>You’re all caught up</strong><p>Your event updates and reminders will show up here.</p><button onClick={() => setNoticeOpen(false)}>Got it</button></div>}
            </div>
            <button className="top-avatar" aria-label="Open profile">R</button>
          </div>
        </header>

        <div className="page-content">
          {apiStatus === 'demo' && <div className="connection-note"><span className="connection-dot" /> Demo mode <span>— showing sample data. Start the FastAPI server to connect your workspace.</span></div>}
          <section className="page-heading">
            <div><div className="eyebrow">{activePage === 'Overview' ? 'FRIDAY, NOVEMBER 13, 2026' : 'SR UNIVERSITY · WORKSPACE'}</div><h1>{pageTitle}<span className="heading-period">.</span></h1><p>{activePage === 'Overview' ? 'Here’s what’s happening across your events today.' : pageDescriptions[activePage]}</p></div>
            <div className="heading-actions"><button className="button button-secondary" onClick={() => setModal('invite')}><Icon name="send" size={16} /> Invite team</button><button className="button button-primary" onClick={() => setModal('create')}><Icon name="plus" size={17} /> Create event</button></div>
          </section>

          {activePage === 'Overview' && <Overview events={events} apiStatus={apiStatus} analytics={analytics} onNavigate={navigate} onCreate={() => setModal('create')} onScan={() => setModal('scan')} onSelect={setSelectedEvent} />}
          {activePage === 'Events' && <EventsPage events={filteredEvents} categories={categories} category={category} setCategory={setCategory} onSelect={setSelectedEvent} />}
          {activePage === 'Schedule' && <SchedulePage events={events} onSelect={setSelectedEvent} />}
          {activePage === 'Attendees' && <AttendeesPage key={apiStatus} onToast={setToast} apiStatus={apiStatus} refreshKey={registrationRefresh} />}
          {activePage === 'Analytics' && <AnalyticsPage events={events} apiStatus={apiStatus} analytics={analytics} metricsError={analyticsError} />}
          <footer className="page-footer"><span>© 2025 Gatherwise, Inc.</span><span><span className={`api-indicator ${apiStatus === 'connected' ? 'api-online' : ''}`} /> {apiStatus === 'connected' ? 'All systems operational' : apiStatus === 'checking' ? 'Connecting to database…' : 'Local preview'}</span><a href="#" onClick={(event) => { event.preventDefault(); setChatOpen(true) }}>Help & support</a></footer>
        </div>
      </main>

      {selectedEvent && <EventDetails event={selectedEvent} onClose={() => setSelectedEvent(null)} onRegister={() => { setRegistrationEvent(selectedEvent); setSelectedEvent(null); setModal('register') }} />}
      {modal && <Modal type={modal} onClose={() => setModal('')} onCreate={createEvent} onRegister={registerAttendee} onCheckIn={checkIn} event={registrationEvent} onToast={setToast} />}
      {chatOpen && <section className="chat-panel" role="dialog" aria-label="Gatherwise help chat">
        <header className="chat-header">
          <span className="chat-avatar"><Icon name="chat" size={17} /></span>
          <span><strong>Gatherwise Help</strong><small>Event assistant · available now</small></span>
          <button className="icon-button" onClick={() => setChatOpen(false)} aria-label="Close chat"><Icon name="close" size={18} /></button>
        </header>
        <div className="chat-messages" ref={chatMessagesRef} aria-live="polite">
          {chatMessages.map((message, index) => <div key={`${index}-${message.role}`} className={`chat-message chat-${message.role}`}>{message.text}</div>)}
          {chatMessages.length === 1 && <div className="chat-suggestions">
            <button onClick={() => sendChatMessage('Show my events')}>Show my events</button>
            <button onClick={() => sendChatMessage('How do I create an event?')}>Create an event</button>
          </div>}
        </div>
        <form className="chat-form" onSubmit={(event) => { event.preventDefault(); sendChatMessage() }}>
          <input value={chatInput} onChange={(event) => setChatInput(event.target.value)} placeholder="Ask about your events..." aria-label="Message Gatherwise Help" />
          <button type="submit" disabled={!chatInput.trim()} aria-label="Send message"><Icon name="send" size={17} /></button>
        </form>
      </section>}
      {!chatOpen && <button className="chat-launcher" onClick={() => setChatOpen(true)} aria-label="Open Gatherwise help chat"><Icon name="chat" size={21} /></button>}
      {toast && <div className="toast"><span className="toast-check"><Icon name="check" size={15} /></span>{toast}</div>}
    </div>
  )
}

const pageDescriptions = {
  Events: 'Create, manage, and keep track of every event.',
  Schedule: 'Your upcoming events, all in one place.',
  Attendees: 'Get to know the people behind your events.',
  Analytics: 'See what’s working and where to grow next.',
}

function Overview({ events, apiStatus, analytics, onNavigate, onCreate, onScan, onSelect }) {
  const totalAttendees = analytics?.total_registrations ?? events.reduce((sum, event) => sum + Number(event.attendees || 0), 0)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const nextWeek = new Date()
  nextWeek.setDate(nextWeek.getDate() + 7)
  nextWeek.setHours(23, 59, 59, 999)
  const upcomingCount = events.filter((event) => {
    const eventDate = new Date(`${event.date}T12:00:00`)
    return eventDate >= today && eventDate <= nextWeek
  }).length
  return <>
    <section className="stats-grid">
      <StatCard label="Total events" value={String(events.length).padStart(2, '0')} change={apiStatus === 'connected' ? 'In your workspace' : apiStatus === 'demo' ? 'Demo data' : 'Connecting…'} icon="calendar" tone="lavender" />
      <StatCard label="Total registrations" value={totalAttendees.toLocaleString()} change={apiStatus === 'connected' ? 'From registered attendees' : apiStatus === 'demo' ? 'Demo data' : 'Connecting…'} icon="users" tone="peach" />
      <StatCard label="Attendance rate" value={analytics ? `${analytics.attendance_rate}%` : apiStatus === 'demo' ? '86.4%' : '—'} change={analytics ? 'Based on check-ins' : apiStatus === 'demo' ? 'Demo data' : 'Waiting for analytics'} icon="chart" tone="mint" />
      <StatCard label="Upcoming this week" value={String(upcomingCount).padStart(2, '0')} change="Next 7 days" icon="clock" tone="blue" />
    </section>
    <section className="content-grid">
      <div className="primary-column">
        <div className="section-heading"><div><h2>Upcoming events</h2><p>Your next big moments are around the corner.</p></div><button className="text-button" onClick={() => onNavigate('Events')}>View all events <Icon name="chevron" size={15} /></button></div>
        {events.length
          ? <div className="event-grid">{events.slice(0, 3).map((event) => <EventCard key={event.id} event={event} onSelect={onSelect} />)}</div>
          : <div className="empty-state"><span>✳</span><h2>No events yet</h2><p>Create an event to get your workspace started.</p><button className="button button-primary" onClick={onCreate}><Icon name="plus" size={16} /> Create event</button></div>}
        <div className="section-heading registrations-heading"><div><h2>Registration overview</h2><p>A little momentum goes a long way.</p></div><button className="select-small">Last 7 days <Icon name="down" size={14} /></button></div>
        <RegistrationChart connected={apiStatus !== 'demo'} registrationsByDay={analytics?.registrations_last_7_days} />
      </div>
      <aside className="right-column">
        <div className="side-section-heading"><div><h2>Today’s schedule</h2><button className="date-switch"><span>Thu, Nov 13</span><Icon name="down" size={13} /></button></div><button className="icon-button subtle" onClick={() => onNavigate('Schedule')} aria-label="View full schedule"><Icon name="arrow" size={16} /></button></div>
        <div className="schedule-list">
          <div className="schedule-item"><time>09:00 <span>AM</span></time><div className="timeline-dot dot-violet" /><div className="schedule-detail"><strong>Team stand-up</strong><span>Weekly planning · 30 min</span><div className="attendee-faces"><i>AM</i><i>JP</i><i>+2</i></div></div></div>
          <div className="schedule-item"><time>11:30 <span>AM</span></time><div className="timeline-dot dot-orange" /><div className="schedule-detail"><strong>Venue walkthrough</strong><span>Innovation Hall · 45 min</span><div className="schedule-tag">AI in Education</div></div></div>
          <div className="schedule-item"><time>02:00 <span>PM</span></time><div className="timeline-dot dot-blue" /><div className="schedule-detail"><strong>Speaker briefing</strong><span>Online · 1 hour</span><div className="schedule-tag tag-blue">Research Week</div></div></div>
        </div>
        <button className="schedule-link" onClick={() => onNavigate('Schedule')}>See full schedule <Icon name="arrow" size={14} /></button>
        <div className="assistant-card"><div className="assistant-top"><span className="assistant-icon">✳</span><span className="ai-label">AI INSIGHT</span><span className="sparkle">✦</span></div><h3>Your events are on a roll.</h3><p>Registrations are up <strong>18%</strong> this month. Tuesday afternoons are your audience’s favorite time to sign up.</p><button onClick={() => onNavigate('Analytics')}>Explore insights <Icon name="arrow" size={14} /></button><div className="assistant-orbit orbit-one" /><div className="assistant-orbit orbit-two" /></div>
        <button className="quick-checkin" onClick={onScan}><span className="quick-scan"><Icon name="scan" size={18} /></span><span><strong>Quick check-in</strong><small>Scan a ticket QR code</small></span><Icon name="chevron" size={17} /></button>
        <button className="quick-checkin" onClick={onCreate}><span className="quick-scan quick-plus"><Icon name="plus" size={18} /></span><span><strong>Plan an event</strong><small>Start with a blank canvas</small></span><Icon name="chevron" size={17} /></button>
      </aside>
    </section>
  </>
}

function StatCard({ label, value, change, icon, tone }) {
  return <article className="stat-card"><div className="stat-top"><span>{label}</span><span className={`stat-icon icon-${tone}`}><Icon name={icon} size={17} /></span></div><strong className="stat-value">{value}</strong><div className="stat-change"><span>↗</span> {change}</div></article>
}

function RegistrationChart({ connected = false, registrationsByDay }) {
  const demoBars = [28, 38, 32, 54, 46, 70, 58, 84, 66, 96, 76, 62, 88, 72, 100, 79, 91, 67, 82, 59, 72, 52, 63, 43, 57, 34, 45, 28]
  const dailyData = connected ? registrationsByDay || [] : null
  const maxCount = dailyData ? Math.max(1, ...dailyData.map((day) => day.count)) : 100
  const registrationTotal = registrationsByDay?.reduce((total, day) => total + day.count, 0)
  const bars = dailyData
    ? dailyData.map((day) => ({
      key: day.date,
      height: day.count ? Math.max(4, (day.count / maxCount) * 100) : 0,
      label: new Date(`${day.date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short' }),
    }))
    : demoBars.map((height, index) => ({ key: index, height, secondaryHeight: Math.max(14, height * 0.62) }))
  return <div className="chart-card"><div className="chart-summary"><div><strong>{registrationTotal === undefined ? connected ? '—' : '1,284' : registrationTotal.toLocaleString()}</strong><span>{connected ? 'registrations · last 7 days' : 'demo registrations this week'}</span></div><div className="chart-legend"><i /> {connected ? 'Registrations' : 'This week'} {!connected && <><i className="legend-muted" /> Last week</>}</div></div><div className="bar-chart" aria-label="Registration volume chart">{bars.map((bar) => <div key={bar.key} className="bar-pair"><span style={{ height: `${bar.height}%` }} />{bar.secondaryHeight !== undefined && <i style={{ height: `${bar.secondaryHeight}%` }} />}</div>)}</div><div className="chart-axis">{dailyData ? dailyData.map((day) => <span key={day.date}>{new Date(`${day.date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short' })}</span>) : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => <span key={day}>{day}</span>)}</div></div>
}

function EventsPage({ events, categories, category, setCategory, onSelect }) {
  return <section className="listing-panel"><div className="listing-toolbar"><div className="filter-pills">{categories.map((item) => <button key={item} className={category === item ? 'filter-active' : ''} onClick={() => setCategory(item)}>{item}</button>)}</div><button className="button button-secondary"><Icon name="calendar" size={15} /> Date range <Icon name="down" size={14} /></button></div>{events.length ? <div className="events-list">{events.map((event) => <EventCard key={event.id} event={event} onSelect={onSelect} />)}</div> : <div className="empty-state"><span>✳</span><h2>No events found</h2><p>Try a different search or event category.</p></div>}</section>
}

function SchedulePage({ events, onSelect }) {
  return <section className="schedule-page panel"><div className="schedule-page-header"><div><span className="eyebrow">YOUR CALENDAR</span><h2>November 2026</h2></div><div className="month-actions"><button className="icon-button">‹</button><button className="icon-button">›</button><button className="button button-secondary">Today</button></div></div><div className="calendar-grid">{['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((day) => <span className="calendar-weekday" key={day}>{day}</span>)}{Array.from({ length: 42 }, (_, index) => { const day = index - 5; const current = day > 0 && day <= 30; const event = events.find((item) => Number(item.date.slice(-2)) === day); return <button key={index} onClick={() => event && onSelect(event)} className={`calendar-cell ${current ? '' : 'calendar-muted'} ${day === 13 ? 'calendar-today' : ''}`}><span>{current ? day : day <= 0 ? 31 + day : day - 30}</span>{event && <i className={`calendar-event event-${event.color}`}>{event.title}</i>}</button> })}</div><div className="schedule-upcoming"><h3>Coming up</h3>{events.slice(0, 4).map((event) => <button key={event.id} className="upcoming-row" onClick={() => onSelect(event)}><span className={`upcoming-date date-${event.color}`}><strong>{new Date(`${event.date}T12:00:00`).getDate()}</strong><small>{new Date(`${event.date}T12:00:00`).toLocaleDateString('en-US', { month: 'short' })}</small></span><span className="upcoming-copy"><strong>{event.title}</strong><small>{event.time} · {event.venue}</small></span><Icon name="chevron" size={16} /></button>)}</div></section>
}

function AttendeesPage({ onToast, apiStatus, refreshKey }) {
  const [statusFilter, setStatusFilter] = useState('Everyone')
  const [people, setPeople] = useState(() => apiStatus === 'demo' ? attendees : [])
  const [loadError, setLoadError] = useState('')
  useEffect(() => {
    if (apiStatus !== 'connected') return undefined
    let active = true
    fetch('/api/registrations')
      .then((response) => {
        if (!response.ok) throw new Error(`Attendees API returned ${response.status}`)
        return response.json()
      })
      .then((data) => {
        if (!active) return
        setPeople(data.map((person, index) => ({
          ...person,
          event: person.event_title,
          status: person.checked_in ? 'Checked in' : 'Registered',
          initials: person.name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase(),
          color: ['avatar-lilac', 'avatar-peach', 'avatar-blue', 'avatar-mint'][index % 4],
        })))
      })
      .catch((error) => {
        if (active) setLoadError(error.message)
      })
    return () => { active = false }
  }, [apiStatus, refreshKey])
  const filtered = people.filter((person) => statusFilter === 'Everyone' || person.status === statusFilter)
  function exportAttendees() {
    const rows = [
      ['Name', 'Email', 'Event', 'Check-in status'],
      ...filtered.map((person) => [person.name, person.email, person.event, person.status]),
    ]
    const csv = rows.map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'gatherwise-attendees.csv'
    link.click()
    URL.revokeObjectURL(url)
    onToast('Attendee list downloaded.')
  }
  return <>{loadError && <div className="connection-note">Live attendee list unavailable: {loadError}</div>}<section className="panel attendee-panel"><div className="attendee-toolbar"><div className="filter-pills">{['Everyone', 'Registered', 'Checked in'].map((status) => <button key={status} className={statusFilter === status ? 'filter-active' : ''} onClick={() => setStatusFilter(status)}>{status}</button>)}</div><button className="button button-secondary" onClick={exportAttendees}>Export list <Icon name="arrow" size={14} /></button></div><div className="table-scroll"><table className="attendee-table"><thead><tr><th>ATTENDEE</th><th>EVENT</th><th>REGISTRATION</th><th>CHECK-IN</th><th /></tr></thead><tbody>{filtered.length ? filtered.map((person) => <tr key={person.email}><td><div className="person-cell"><span className={`person-avatar ${person.color}`}>{person.initials}</span><span><strong>{person.name}</strong><small>{person.email}</small></span></div></td><td>{person.event}</td><td><span className="status-pill status-confirmed">Confirmed</span></td><td><span className={`status-pill ${person.status === 'Checked in' ? 'status-checked' : 'status-waiting'}`}>{person.status}</span></td><td><button className="icon-button subtle" onClick={() => onToast(`${person.name} — ${person.status.toLowerCase()}.`)} aria-label={`More about ${person.name}`}>···</button></td></tr>) : <tr><td colSpan="5">No attendees match this filter.</td></tr>}</tbody></table></div><div className="table-footer">Showing <strong>{filtered.length}</strong> of {people.length} attendees<button onClick={() => onToast('You’re viewing the latest attendee list.')}>View all attendees <Icon name="chevron" size={14} /></button></div></section></>
}

function AnalyticsPage({ events, apiStatus, analytics: metrics, metricsError }) {
  const registrations = metrics?.total_registrations ?? events.reduce((sum, event) => sum + Number(event.attendees || 0), 0)
  const attendanceRate = metrics ? `${metrics.attendance_rate}%` : apiStatus === 'demo' ? '86.4%' : '—'
  return <>{metricsError && <div className="connection-note">Live analytics unavailable: {metricsError}</div>}<section className="stats-grid analytics-stats"><StatCard label="Total events" value={String(metrics?.total_events ?? events.length)} change="Across your workspace" icon="calendar" tone="lavender" /><StatCard label="Total registrations" value={registrations.toLocaleString()} change={metrics ? `${metrics.checked_in} checked in` : apiStatus === 'demo' ? 'Demo data' : 'Waiting for analytics'} icon="users" tone="peach" /><StatCard label="Attendance rate" value={attendanceRate} change={metrics ? 'Based on check-ins' : apiStatus === 'demo' ? 'Demo data' : 'Waiting for analytics'} icon="chart" tone="mint" /><StatCard label="Avg. event rating" value={apiStatus === 'demo' ? '4.8 / 5' : '—'} change={apiStatus === 'demo' ? 'Demo data' : 'No rating data available'} icon="grid" tone="blue" /></section><section className="analytics-grid"><div className="panel analytics-chart"><div className="section-heading"><div><h2>Registration trends</h2><p>Registrations over the last 7 days</p></div></div><RegistrationChart connected={apiStatus !== 'demo'} registrationsByDay={metrics?.registrations_last_7_days} /></div><div className="panel source-panel"><div className="section-heading"><div><h2>Registration sources</h2><p>Source tracking is not available</p></div></div><div className="source-donut source-donut-empty"><div><strong>{registrations.toLocaleString()}</strong><span>registrations</span></div></div><div className="source-legend"><span>Registration source data has not been collected yet.</span></div></div></section></>
}

function EventDetails({ event, onClose, onRegister }) {
  return <div className="overlay" onMouseDown={(click) => click.target === click.currentTarget && onClose()}><section className="event-drawer"><button className="drawer-close icon-button" onClick={onClose} aria-label="Close event details"><Icon name="close" /></button><div className={`drawer-art art-${event.color || 'violet'}`}><span className="art-shape">{event.symbol || '✳'}</span></div><span className="eyebrow">{event.category} · {event.status || 'Published'}</span><h2>{event.title}</h2><p className="drawer-description">{event.description || 'Join us for an inspiring day of ideas, connection, and fresh perspectives.'}</p><div className="drawer-info"><div><Icon name="calendar" /><span><strong>{new Date(`${event.date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</strong><small>{event.time}</small></span></div><div><Icon name="grid" /><span><strong>{event.venue}</strong><small>Venue</small></span></div><div><Icon name="users" /><span><strong>{event.attendees || 0} / {event.capacity} registered</strong><small>Attendee capacity</small></span></div></div><button className="button button-primary drawer-register" onClick={onRegister}>Register attendee <Icon name="arrow" size={15} /></button></section></div>
}

function Modal({ type, onClose, onCreate, onRegister, onCheckIn, event, onToast }) {
  const isCreate = type === 'create'
  const isRegister = type === 'register'
  const title = isCreate ? 'Create a new event' : isRegister ? 'Register an attendee' : type === 'scan' ? 'QR check-in' : 'Invite your team'
  async function submit(formEvent) {
    formEvent.preventDefault()
    const formData = new FormData(formEvent.currentTarget)
    if (isCreate) {
      if (await onCreate(Object.fromEntries(formData.entries()))) onClose()
    } else if (isRegister) {
      if (await onRegister(formData.get('name'), formData.get('email'), event)) onClose()
    } else if (type === 'scan') {
      if (await onCheckIn(formData.get('qr_code'))) onClose()
    } else {
      onClose()
      onToast('Team invitations are not connected yet.')
    }
  }
  return <div className="overlay modal-overlay" onMouseDown={(click) => click.target === click.currentTarget && onClose()}><section className="modal-card"><button className="modal-close icon-button" onClick={onClose} aria-label="Close"><Icon name="close" /></button><span className="modal-symbol">{type === 'scan' ? <Icon name="scan" size={21} /> : <Icon name={isCreate ? 'calendar' : isRegister ? 'users' : 'send'} size={21} />}</span><h2>{title}</h2><p className="modal-subtitle">{isCreate ? 'Bring everyone together. You can edit the details later.' : isRegister ? 'Add someone to the guest list.' : type === 'scan' ? 'Check in an attendee with their ticket code.' : 'Good events are better together. Bring your team along.'}</p>
    {isCreate ? <form className="event-form" onSubmit={submit}><label>Event name<input name="title" placeholder="e.g. Annual research symposium" required maxLength="120" /></label><div className="form-row"><label>Category<select name="category"><option>Conference</option><option>Workshop</option><option>Networking</option><option>Academic</option><option>Corporate</option></select></label><label>Capacity<input name="capacity" type="number" min="1" defaultValue="100" required /></label></div><label>Description<textarea name="description" rows="3" placeholder="What’s this event about?" /></label><div className="form-row"><label>Date<input name="date" type="date" required /></label><label>Time<input name="time" type="time" defaultValue="09:00" required /></label></div><label>Venue<input name="venue" placeholder="Building, room, or online" required /></label><button className="button button-primary form-submit" type="submit">Create event <Icon name="arrow" size={15} /></button></form>
      : isRegister ? <form className="event-form" onSubmit={submit}><label>Full name<input name="name" placeholder="Attendee name" required /></label><label>Email address<input name="email" type="email" placeholder="name@example.com" required /></label><button className="button button-primary form-submit" type="submit">Add attendee <Icon name="arrow" size={15} /></button></form>
        : type === 'scan' ? <form className="event-form" onSubmit={submit}><div className="scanner-frame"><span className="scanner-corner corner-a" /><span className="scanner-corner corner-b" /><span className="scanner-corner corner-c" /><span className="scanner-corner corner-d" /><Icon name="scan" size={45} /><p>Enter the ticket’s QR code to check in.</p></div><label>Ticket QR code<input name="qr_code" placeholder="Paste ticket code" required minLength="8" /></label><button className="button button-primary form-submit" type="submit">Check in attendee <Icon name="check" size={15} /></button></form>
          : <form className="event-form" onSubmit={submit}><label>Teammate’s email<input name="email" type="email" placeholder="name@organization.com" required /></label><label>Role<select name="role"><option>Event manager</option><option>Administrator</option><option>Check-in staff</option></select></label><button className="button button-primary form-submit" type="submit">Send invitation <Icon name="send" size={15} /></button></form>}
  </section></div>
}

export default App
