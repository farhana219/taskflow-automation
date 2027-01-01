import { useMemo, useState, type FormEvent } from 'react'
import {
  ArrowDownUp,
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  FolderKanban,
  LayoutDashboard,
  List,
  Menu,
  MoreHorizontal,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react'
import './App.css'

type Status = 'To do' | 'In progress' | 'Done'
type Priority = 'Low' | 'Medium' | 'High'
type Task = {
  id: string
  title: string
  description: string
  project: string
  status: Status
  priority: Priority
  dueDate: string
  initials: string
  color: string
}

const STORAGE_KEY = 'taskflow.tasks.v1'
const today = new Date()
const dateInDays = (days: number) => {
  const date = new Date(today)
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

const initialTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Map the onboarding journey',
    description: 'Outline the first-run experience from sign-up to the first saved task.',
    project: 'Website refresh',
    status: 'In progress',
    priority: 'High',
    dueDate: dateInDays(1),
    initials: 'FK',
    color: 'lilac',
  },
  {
    id: 'task-2',
    title: 'Collect feedback from the team',
    description: 'Turn the weekly check-in notes into a short, actionable list.',
    project: 'Team rituals',
    status: 'To do',
    priority: 'Medium',
    dueDate: dateInDays(3),
    initials: 'FK',
    color: 'peach',
  },
  {
    id: 'task-3',
    title: 'Polish the project overview',
    description: 'Tidy up the cards, empty states, and small-screen layout.',
    project: 'Website refresh',
    status: 'To do',
    priority: 'Low',
    dueDate: dateInDays(5),
    initials: 'FK',
    color: 'mint',
  },
  {
    id: 'task-4',
    title: 'Sketch the reporting flow',
    description: 'Explore a lightweight way to share weekly progress.',
    project: 'Product ideas',
    status: 'Done',
    priority: 'Medium',
    dueDate: dateInDays(-1),
    initials: 'FK',
    color: 'blue',
  },
  {
    id: 'task-5',
    title: 'Write a handoff checklist',
    description: 'Capture the details that make a clean design-to-build handoff.',
    project: 'Team rituals',
    status: 'In progress',
    priority: 'High',
    dueDate: dateInDays(2),
    initials: 'FK',
    color: 'peach',
  },
  {
    id: 'task-6',
    title: 'Review the mobile navigation',
    description: 'Check the menu hierarchy and touch targets on smaller screens.',
    project: 'Website refresh',
    status: 'Done',
    priority: 'Low',
    dueDate: dateInDays(-2),
    initials: 'FK',
    color: 'lilac',
  },
]

const statuses: Status[] = ['To do', 'In progress', 'Done']
const priorities: Priority[] = ['Low', 'Medium', 'High']
const projects = ['All projects', ...new Set(initialTasks.map((task) => task.project))]

function isTaskList(value: unknown): value is Task[] {
  return (
    Array.isArray(value) &&
    value.every(
      (task) =>
        typeof task === 'object' &&
        task !== null &&
        typeof task.id === 'string' &&
        typeof task.title === 'string' &&
        typeof task.description === 'string' &&
        typeof task.project === 'string' &&
        statuses.includes(task.status) &&
        priorities.includes(task.priority) &&
        typeof task.dueDate === 'string' &&
        typeof task.initials === 'string' &&
        typeof task.color === 'string',
    )
  )
}

function loadTasks(): { tasks: Task[]; warning: boolean } {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === null) return { tasks: initialTasks, warning: false }
    const parsed: unknown = JSON.parse(saved)
    if (isTaskList(parsed)) return { tasks: parsed, warning: false }
    console.error('TaskFlow saved data has an unexpected format.')
  } catch (error) {
    console.error('TaskFlow could not read saved tasks.', error)
  }
  return { tasks: initialTasks, warning: true }
}

function formatDueDate(value: string) {
  const date = new Date(`${value}T12:00:00`)
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(date)
}

function App() {
  const [stored, setStored] = useState(loadTasks)
  const [query, setQuery] = useState('')
  const [project, setProject] = useState('All projects')
  const [view, setView] = useState<'board' | 'list'>('board')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [formError, setFormError] = useState('')
  const tasks = stored.tasks

  function commitTasks(nextTasks: Task[]) {
    let warning = false
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTasks))
    } catch (error) {
      console.error('TaskFlow could not save tasks.', error)
      warning = true
    }
    setStored({ tasks: nextTasks, warning })
  }

  const visibleTasks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return tasks.filter((task) => {
      const matchesProject = project === 'All projects' || task.project === project
      const matchesQuery =
        normalizedQuery.length === 0 ||
        `${task.title} ${task.description} ${task.project}`.toLowerCase().includes(normalizedQuery)
      return matchesProject && matchesQuery
    })
  }, [project, query, tasks])

  const counts = {
    open: tasks.filter((task) => task.status !== 'Done').length,
    progress: tasks.filter((task) => task.status === 'In progress').length,
    done: tasks.filter((task) => task.status === 'Done').length,
  }

  function updateTask(id: string, updates: Partial<Task>) {
    commitTasks(tasks.map((task) => (task.id === id ? { ...task, ...updates } : task)))
  }

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const title = String(formData.get('title') ?? '').trim()
    if (!title) {
      setFormError('Add a task name to continue.')
      return
    }
    const projectName = String(formData.get('project') ?? '').trim() || 'Personal'
    commitTasks([
      {
        id: crypto.randomUUID(),
        title,
        description: String(formData.get('description') ?? '').trim(),
        project: projectName,
        status: 'To do',
        priority: formData.get('priority') as Priority,
        dueDate: String(formData.get('dueDate') ?? dateInDays(3)),
        initials: 'FK',
        color: 'mint',
      },
      ...tasks,
    ])
    setProject('All projects')
    setQuery('')
    setFormError('')
    setDialogOpen(false)
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenuOpen ? 'sidebar-open' : ''}`}>
        <a className="brand" href="#" aria-label="TaskFlow home">
          <span className="brand-mark"><Check size={17} strokeWidth={3} /></span>
          <span>taskflow<span className="brand-period">.</span></span>
        </a>

        <div className="workspace-switcher">
          <span className="workspace-avatar">F</span>
          <span className="workspace-copy"><strong>Farhana’s space</strong><small>Personal workspace</small></span>
          <ChevronDown size={15} />
        </div>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="primary-nav" aria-label="Main navigation">
          <a className="nav-item active" href="#board" onClick={() => setMobileMenuOpen(false)}>
            <LayoutDashboard size={17} /> Overview
          </a>
          <a className="nav-item" href="#board" onClick={() => setMobileMenuOpen(false)}>
            <Check size={17} /> My tasks <span className="nav-count">{counts.open}</span>
          </a>
          <a className="nav-item" href="#projects" onClick={() => setMobileMenuOpen(false)}>
            <FolderKanban size={17} /> Projects
          </a>
        </nav>

        <div className="sidebar-label projects-label" id="projects">YOUR PROJECTS</div>
        <div className="project-links">
          <button onClick={() => { setProject('Website refresh'); setMobileMenuOpen(false) }}><span className="project-dot dot-lilac" />Website refresh</button>
          <button onClick={() => { setProject('Team rituals'); setMobileMenuOpen(false) }}><span className="project-dot dot-peach" />Team rituals</button>
          <button onClick={() => { setProject('Product ideas'); setMobileMenuOpen(false) }}><span className="project-dot dot-mint" />Product ideas</button>
        </div>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <span className="upgrade-icon"><Sparkles size={16} /></span>
            <strong>Make space for good work.</strong>
            <p>A little structure goes a long way.</p>
            <button onClick={() => setDialogOpen(true)}>Create a task <ArrowDownUp size={13} /></button>
          </div>
          <div className="profile-row">
            <span className="profile-avatar">FK</span>
            <span className="profile-copy"><strong>Farhana K.</strong><small>Free plan</small></span>
            <MoreHorizontal size={19} />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" aria-label="Open menu" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}><Menu size={19} /></button>
          <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>Overview</strong></div>
          <div className="topbar-actions">
            <div className="search-box">
              <Search size={16} />
              <input aria-label="Search tasks" placeholder="Search anything..." value={query} onChange={(event) => setQuery(event.target.value)} />
            </div>
            <span className="icon-button notification-button" aria-hidden="true"><Bell size={17} /><span /></span>
            <span className="top-avatar">FK</span>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" />A FRESH LOOK AT WHAT’S AHEAD</div>
              <h1>A calmer way to <span>get things done.</span></h1>
              <p className="welcome-subtitle">A little progress adds up. Here’s what’s on your plate.</p>
            </div>
            <button className="primary-button" onClick={() => setDialogOpen(true)}><Plus size={17} /> New task</button>
          </section>

          {stored.warning && <div className="storage-warning" role="status">Saved tasks could not be loaded or stored. Your current session is still available.</div>}

          <section className="summary-grid" aria-label="Task summary">
            <article className="summary-card">
              <div className="summary-heading"><span className="summary-icon icon-lilac"><LayoutDashboard size={17} /></span><span className="summary-label">Open tasks</span><MoreHorizontal size={17} className="summary-more" /></div>
              <div className="summary-number">{counts.open}<span className="summary-change">in your space</span></div>
              <div className="summary-bottom"><span className="mini-bar"><i style={{ width: `${tasks.length ? (counts.open / tasks.length) * 100 : 0}%` }} /></span><span>{tasks.length ? Math.round((counts.open / tasks.length) * 100) : 0}% of all tasks</span></div>
            </article>
            <article className="summary-card">
              <div className="summary-heading"><span className="summary-icon icon-peach"><ArrowDownUp size={17} /></span><span className="summary-label">In progress</span><MoreHorizontal size={17} className="summary-more" /></div>
              <div className="summary-number">{counts.progress}<span className="summary-change">moving along</span></div>
              <div className="summary-bottom"><span className="summary-dot dot-amber" />One step at a time</div>
            </article>
            <article className="summary-card summary-card-highlight">
              <div className="summary-heading"><span className="summary-icon icon-mint"><Check size={17} /></span><span className="summary-label">Wrapped up</span><MoreHorizontal size={17} className="summary-more" /></div>
              <div className="summary-number">{counts.done}<span className="summary-change">nicely done</span></div>
              <div className="summary-bottom"><span className="summary-dot dot-green" />Celebrate the small wins</div>
              <span className="highlight-sparkle"><Sparkles size={37} /></span>
            </article>
          </section>

          <section className="board-section" id="board">
            <div className="board-header">
              <div>
                <div className="section-title-row"><h2>Your tasks</h2><span className="task-total">{visibleTasks.length}</span></div>
                <p className="section-subtitle">Keep the important things in view.</p>
              </div>
              <div className="board-controls">
                <label className="project-select-wrap">
                  <FolderKanban size={15} />
                  <select aria-label="Filter by project" value={project} onChange={(event) => setProject(event.target.value)}>
                    <option>All projects</option>
                    {Array.from(new Set([...projects.slice(1), ...tasks.map((task) => task.project)])).map((name) => <option key={name}>{name}</option>)}
                  </select>
                  <ChevronDown size={13} />
                </label>
                <div className="view-switch" aria-label="Task view">
                  <button className={view === 'board' ? 'selected' : ''} onClick={() => setView('board')} aria-label="Board view"><LayoutDashboard size={15} /></button>
                  <button className={view === 'list' ? 'selected' : ''} onClick={() => setView('list')} aria-label="List view"><List size={16} /></button>
                </div>
                <button className="add-task-small" onClick={() => setDialogOpen(true)}><Plus size={15} /> Add task</button>
              </div>
            </div>

            {view === 'board' ? (
              <div className="kanban-board">
                {statuses.map((status) => {
                  const columnTasks = visibleTasks.filter((task) => task.status === status)
                  return (
                    <section className={`task-column column-${status.toLowerCase().replace(' ', '-')}`} key={status} aria-label={`${status} tasks`}>
                      <div className="column-heading"><span className="column-status"><i />{status}</span><span className="column-count">{columnTasks.length}</span><button aria-label={`Add ${status} task`} onClick={() => setDialogOpen(true)}><Plus size={15} /></button></div>
                      <div className="task-stack">
                        {columnTasks.map((task) => <TaskCard key={task.id} task={task} onUpdate={updateTask} onDelete={(id) => commitTasks(tasks.filter((item) => item.id !== id))} />)}
                        {columnTasks.length === 0 && <div className="empty-column">Nothing here yet<span>A fresh start, if you need one.</span></div>}
                      </div>
                      <button className="column-add" onClick={() => setDialogOpen(true)}><Plus size={15} /> Add a task</button>
                    </section>
                  )
                })}
              </div>
            ) : (
              <div className="list-view">
                <div className="list-head"><span>Task</span><span>Project</span><span>Due date</span><span>Priority</span><span>Status</span></div>
                {visibleTasks.map((task) => (
                  <div className="list-row" key={task.id}>
                    <div className="list-task"><span className={`list-check ${task.status === 'Done' ? 'checked' : ''}`}>{task.status === 'Done' && <Check size={11} />}</span><span>{task.title}<small>{task.description || 'No description'}</small></span></div>
                    <span className="list-project"><i className={`project-dot dot-${task.color}`} />{task.project}</span>
                    <span className="list-date"><CalendarDays size={14} />{formatDueDate(task.dueDate)}</span>
                    <span className={`priority-text priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
                    <select className="list-status" aria-label={`Status for ${task.title}`} value={task.status} onChange={(event) => updateTask(task.id, { status: event.target.value as Status })}>{statuses.map((status) => <option key={status}>{status}</option>)}</select>
                  </div>
                ))}
                {visibleTasks.length === 0 && <div className="list-empty">No tasks match that search. Try another word or project.</div>}
              </div>
            )}
          </section>

          <footer className="page-footer"><span>Made for thoughtful work.</span><span><span className="footer-status" /> All changes saved</span></footer>
        </div>
      </main>

      {dialogOpen && <div className="modal-backdrop" onKeyDown={(event) => { if (event.key === 'Escape') { setDialogOpen(false); setFormError('') } }} onMouseDown={(event) => { if (event.target === event.currentTarget) { setDialogOpen(false); setFormError('') } }}>
        <form className="task-modal" role="dialog" aria-modal="true" aria-labelledby="create-task-title" onSubmit={addTask}>
          <div className="modal-heading"><div><span className="modal-kicker">A NEW BEGINNING</span><h2 id="create-task-title">Create a task</h2></div><button type="button" className="modal-close" aria-label="Close dialog" onClick={() => { setDialogOpen(false); setFormError('') }}><X size={18} /></button></div>
          <label className="form-field">Task name<input name="title" autoFocus maxLength={100} placeholder="What needs your attention?" onChange={() => setFormError('')} /></label>
          <label className="form-field">A few details <span className="optional-label">Optional</span><textarea name="description" rows={3} maxLength={240} placeholder="Add a note or a little context..." /></label>
          <div className="form-row">
            <label className="form-field">Project<input name="project" list="project-options" placeholder="Personal" /><datalist id="project-options">{projects.slice(1).map((name) => <option key={name} value={name} />)}</datalist></label>
            <label className="form-field">Due date<input name="dueDate" type="date" defaultValue={dateInDays(3)} /></label>
          </div>
          <label className="form-field">Priority<select name="priority" defaultValue="Medium">{priorities.map((priority) => <option key={priority}>{priority}</option>)}</select></label>
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <div className="modal-actions"><button type="button" className="cancel-button" onClick={() => { setDialogOpen(false); setFormError('') }}>Cancel</button><button type="submit" className="primary-button"><Plus size={16} /> Create task</button></div>
        </form>
      </div>}
    </div>
  )
}

function TaskCard({ task, onUpdate, onDelete }: { task: Task; onUpdate: (id: string, updates: Partial<Task>) => void; onDelete: (id: string) => void }) {
  return (
    <article className="task-card">
      <div className="task-card-top"><span className={`project-pill pill-${task.color}`}><i />{task.project}</span><button className="task-more" aria-label={`Delete ${task.title}`} title="Delete task" onClick={() => onDelete(task.id)}><X size={15} /></button></div>
      <h3>{task.title}</h3>
      {task.description && <p className="task-description">{task.description}</p>}
      <div className="task-card-meta">
        <span className={`priority-pill priority-${task.priority.toLowerCase()}`}><i />{task.priority}</span>
        <span className="due-date"><CalendarDays size={13} />{formatDueDate(task.dueDate)}</span>
      </div>
      <div className="task-card-bottom">
        <span className={`assignee-avatar avatar-${task.color}`} aria-label="Assigned to Farhana">{task.initials}</span>
        <label className="card-status-wrap"><span className="sr-only">Change status for {task.title}</span><select className={`card-status status-${task.status.toLowerCase().replace(' ', '-')}`} value={task.status} onChange={(event) => onUpdate(task.id, { status: event.target.value as Status })}>{statuses.map((status) => <option key={status}>{status}</option>)}</select><ChevronDown size={12} /></label>
      </div>
    </article>
  )
}

export default App
