import { useEffect, useMemo, useState } from 'react'
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Activity, BarChart3, Download, FileText, FolderKanban, Image as ImageIcon, LogOut, Map, MapPin, Play, UploadCloud } from 'lucide-react'
import { compareImages, createProject, createReport, downloadReport, getGeoJson, getHealth, getImageFile, getImages, getMe, getProjects, loginUser, processImage, registerUser, setGeoreference, uploadImage } from './dashboardApi'

function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const result = mode === 'login'
        ? await loginUser(email, password)
        : await registerUser(email, password)
      onAuthenticated(result)
    } catch (authError) {
      setError(authError?.response?.data?.detail ?? 'Authentication failed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-brand"><div className="brand-icon"><Map size={20} /></div><strong>Urban Parcel AI</strong><span>Geospatial mapping console</span></div>
      <form className="auth-card" onSubmit={handleSubmit}>
        <p className="eyebrow">Secure workspace</p>
        <h1>{mode === 'login' ? 'Welcome back' : 'Create an account'}</h1>
        <p className="auth-copy">{mode === 'login' ? 'Sign in to continue your mapping workflow.' : 'Register a local analyst account for this workspace.'}</p>
        {error && <div className="auth-error">{error}</div>}
        <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
        <label>Password<input type="password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
        <button className="primary-button auth-submit" disabled={submitting}>{submitting ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Register'}</button>
        <button type="button" className="auth-switch" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? 'New here? Create an account' : 'Already registered? Sign in'}
        </button>
      </form>
    </div>
  )
}

function MapReset({ selected }) {
  const map = useMap()
  useEffect(() => {
    if (selected?.georeference?.corners) {
      const corners = selected.georeference.corners
      const lngs = corners.map((corner) => corner[0])
      const lats = corners.map((corner) => corner[1])
      map.fitBounds([[Math.min(...lats), Math.min(...lngs)], [Math.max(...lats), Math.max(...lngs)]])
    }

  }, [map, selected])
  return null
}

function App() {
  const [session, setSession] = useState(null)
  const [authChecking, setAuthChecking] = useState(true)
  const [images, setImages] = useState([])
  const [projects, setProjects] = useState([])
  const [selected, setSelected] = useState(null)
  const [geojson, setGeojson] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [health, setHealth] = useState('loading')
  const [uploading, setUploading] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  const [activeView, setActiveView] = useState('Overview')
  const [georeferenceText, setGeoreferenceText] = useState('')
  const [settingGeoreference, setSettingGeoreference] = useState(false)
  const [compareBefore, setCompareBefore] = useState('')
  const [compareAfter, setCompareAfter] = useState('')
  const [comparison, setComparison] = useState(null)
  const [comparing, setComparing] = useState(false)
  const [projectName, setProjectName] = useState('')
  const [creatingProject, setCreatingProject] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('urban-parcel-token')
    if (!token) {
      setAuthChecking(false)
      return
    }
    getMe()
      .then(setSession)
      .catch(() => localStorage.removeItem('urban-parcel-token'))
      .finally(() => setAuthChecking(false))
  }, [])

  async function refresh() {
    try {
      const data = await getImages()
      setImages(data)
      setSelected((current) => data.find((item) => item.id === current?.id) ?? data[0] ?? null)
    } catch {
      setError('Unable to load images from the API.')
    }
  }

  async function refreshProjects() {
    try {
      setProjects(await getProjects())
    } catch {
      setError('Unable to load projects from the API.')
    }
  }

  useEffect(() => {
    if (!session) return
    refresh()
    refreshProjects()
    getHealth().then(() => setHealth('online')).catch(() => setHealth('offline'))
  }, [session])

  useEffect(() => {
    if (!selected) {
      setGeojson(null)
      return
    }
    getGeoJson(selected.id).then(setGeojson).catch(() => setGeojson(null))
  }, [selected])

  useEffect(() => {
    let objectUrl = null
    if (!selected) {
      setPreviewUrl(null)
      return undefined
    }
    getImageFile(selected.id)
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob)
        setPreviewUrl(objectUrl)
      })
      .catch(() => setPreviewUrl(null))
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [selected])

  useEffect(() => {
    setGeoreferenceText(selected?.georeference?.corners
      ? JSON.stringify(selected.georeference.corners, null, 2)
      : '')
  }, [selected])

  useEffect(() => {
    const unfinished = images.some((item) => item.status === 'processing' || item.status === 'queued')
    if (!unfinished) return
    const timer = setInterval(refresh, 1500)
    return () => clearInterval(timer)
  }, [images])

  async function handleUpload(file) {
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const created = await uploadImage(file)
      await refresh()
      setSelected(created)
    } catch (uploadError) {
      setError(uploadError?.response?.data?.detail ?? 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  async function handleProcess(imageId) {
    setProcessing(true)
    setError('')
    try {
      await processImage(imageId)
      setTimeout(refresh, 300)
    } catch (processError) {
      setError(processError?.response?.data?.detail ?? 'Processing could not be started.')
    } finally {
      setProcessing(false)
    }
  }

  async function handleReport() {
    try {
      const report = await createReport()
      const blob = await downloadReport(report.id)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `urban-mapping-report-${report.id}.json`
      link.click()
      URL.revokeObjectURL(url)
    } catch {
      setError('Report generation failed.')
    }
  }

  function handleAuthenticated(result) {
    localStorage.setItem('urban-parcel-token', result.token)
    setSession(result.user)
  }

  function handleLogout() {
    localStorage.removeItem('urban-parcel-token')
    setSession(null)
  }

  async function handleGeoreference() {
    if (!selected) return
    setSettingGeoreference(true)
    setError('')
    try {
      const corners = JSON.parse(georeferenceText)
      const updated = await setGeoreference(selected.id, corners)
      setSelected(updated)
      await refresh()
    } catch (georeferenceError) {
      setError(georeferenceError?.response?.data?.detail ?? 'Enter four valid [longitude, latitude] corners.')
    } finally {
      setSettingGeoreference(false)
    }
  }

  async function handleCompare() {
    if (!compareBefore || !compareAfter) {
      setError('Choose two images to compare.')
      return
    }

    setComparing(true)
    setError('')
    try {
      setComparison(await compareImages(compareBefore, compareAfter))
    } catch (compareError) {
      setError(compareError?.response?.data?.detail ?? 'Comparison failed.')
    } finally {
      setComparing(false)
    }
  }

  async function handleCreateProject(event) {
    event.preventDefault()
    if (!projectName.trim()) return
    setCreatingProject(true)
    setError('')
    try {
      await createProject(projectName.trim())
      setProjectName('')
      await refreshProjects()
    } catch (projectError) {
      setError(projectError?.response?.data?.detail ?? 'Project creation failed.')
    } finally {
      setCreatingProject(false)
    }
  }

  const metrics = useMemo(() => ({
    images: images.length,
    completed: images.filter((item) => item.status === 'completed').length,
    features: images.reduce((total, item) => total + (item.features?.length ?? 0), 0),
    projects: projects.length,
  }), [images, projects])

  const chartData = useMemo(() => images.slice(0, 7).map((item) => ({
    name: (item.name ?? 'Image').slice(0, 10),
    features: item.features?.length ?? 0,
  })), [images])

  const statusData = useMemo(() => {
    const counts = { completed: 0, processing: 0, uploaded: 0, failed: 0 }
    images.forEach((item) => { counts[item.status] = (counts[item.status] ?? 0) + 1 })
    return Object.entries(counts).filter(([, value]) => value > 0).map(([name, value]) => ({ name, value }))
  }, [images])

  if (authChecking) return <div className="auth-loading">Loading secure workspace...</div>
  if (!session) return <AuthScreen onAuthenticated={handleAuthenticated} />

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-icon"><Map size={19} /></div><div className="brand-text"><strong>Urban Parcel</strong><span>Mapping Console</span></div></div>
        <nav className="nav" aria-label="Primary navigation">
          {[['Overview', Map, 'metrics'], ['Projects', FolderKanban, 'projects'], ['Imagery', ImageIcon, 'imagery'], ['Processing', Activity, 'processing'], ['Analytics', BarChart3, 'analytics'], ['Reports', FileText, 'reports']].map(([label, Icon, target]) => (
            <button key={label} className={`nav-button ${activeView === label ? 'active' : ''}`} onClick={() => {
              setActiveView(label)
              if (target === 'reports') handleReport()
              else document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }}><Icon size={16} /><span>{label}</span></button>
          ))}
        </nav>
        <div className="sidebar-footer"><div className="user-row"><div className="avatar">{session.email.slice(0, 2).toUpperCase()}</div><div><strong>{session.email}</strong><span>{session.role}</span></div><button className="icon-button logout-button" aria-label="Sign out" onClick={handleLogout}><LogOut size={14} /></button></div></div>
      </aside>

      <main className="main">
        <header className="topbar"><div><p className="eyebrow">Urban operations</p><h1>Parcel Mapping Console</h1></div><div className="top-actions"><div className={`status-pill ${health === 'online' ? 'online' : ''}`}><span className="status-dot" />API {health}</div><button className="icon-button" aria-label="Download report" onClick={handleReport}><Download size={15} /></button></div></header>

        <div className="content">
          {error && <div className="notice"><strong>Request status</strong>{error}</div>}
          <section className="metrics" id="metrics"><div className="metric-card"><div className="metric-icon"><ImageIcon size={18} /></div><div><span>Images</span><strong>{metrics.images}</strong></div></div><div className="metric-card"><div className="metric-icon"><Activity size={18} /></div><div><span>Completed</span><strong>{metrics.completed}</strong></div></div><div className="metric-card"><div className="metric-icon"><MapPin size={18} /></div><div><span>Candidate features</span><strong>{metrics.features}</strong></div></div><div className="metric-card"><div className="metric-icon"><FolderKanban size={18} /></div><div><span>Projects</span><strong>{metrics.projects}</strong></div></div></section>

          <section className="panel project-panel" id="projects">
            <div className="panel-header"><div><h2>Mapping projects</h2><p>Create and review local analyst workspaces</p></div></div>
            <div className="project-content">
              <form className="project-form" onSubmit={handleCreateProject}>
                <label>Project name<input value={projectName} onChange={(event) => setProjectName(event.target.value)} minLength={2} maxLength={120} placeholder="Urban area mapping" required /></label>
                <button className="primary-button" disabled={creatingProject}>{creatingProject ? 'Creating...' : 'Create project'}</button>
              </form>
              <div className="project-list">
                {projects.length ? projects.map((project) => <div className="project-row" key={project.id}><strong>{project.name}</strong><span>{new Date(project.created_at).toLocaleString()}</span></div>) : <div className="empty-state">No projects have been created.</div>}
              </div>
            </div>
          </section>

          <section className="dashboard-grid">
            <article className="panel map-panel"><div className="panel-header"><div><h2>Geospatial workspace</h2><p>{geojson?.features?.length ? `${geojson.features.length} georeferenced features` : 'OpenStreetMap base; georeference required for candidate polygons'}</p></div></div><div className="map-wrap"><MapContainer center={[20.5937, 78.9629]} zoom={5} scrollWheelZoom><TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />{geojson?.features?.length ? <GeoJSON key={selected?.id} data={geojson} style={{ color: '#2b8798', weight: 2, fillColor: '#69bac8', fillOpacity: 0.25 }} /> : null}<MapReset selected={selected} /></MapContainer></div></article>

            <div className="side-stack" id="imagery">
              <article className="panel"><div className="panel-header"><div><h2>Imagery upload</h2><p>JPEG, PNG, TIFF or WebP</p></div></div><div className={`upload-drop ${dragging ? 'dragging' : ''}`} onDragOver={(event) => { event.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); handleUpload(event.dataTransfer.files[0]) }}><label><input type="file" accept="image/jpeg,image/png,image/tiff,image/webp" onChange={(event) => handleUpload(event.target.files[0])} /><UploadCloud size={26} /><strong>{uploading ? 'Uploading...' : 'Choose or drop imagery'}</strong><span>Maximum 50 MB</span></label></div></article>

              <article className="panel"><div className="panel-header"><div><h2>Selected image</h2><p>{selected?.name ?? 'No image selected'}</p></div>{selected ? <button className="small-button" disabled={processing} onClick={() => handleProcess(selected.id)}><Play size={12} />Process</button> : null}</div><div className="preview-wrap">{previewUrl ? <img className="image-preview" src={previewUrl} alt="Selected imagery preview" /> : <div className="preview-empty">No imagery uploaded</div>}</div>{selected?.processing?.warning ? <div className="notice"><strong>Processing limitation</strong>{selected.processing.warning}</div> : null}{selected && <details className="georeference"><summary>Set georeference (four corners)</summary><p>Enter west/north, east/north, east/south and west/south [longitude, latitude] values.</p><textarea value={georeferenceText} onChange={(event) => setGeoreferenceText(event.target.value)} placeholder={'[[77.1, 28.7], [77.2, 28.7], [77.2, 28.6], [77.1, 28.6]]'} /><button className="small-button" disabled={settingGeoreference} onClick={handleGeoreference}>{settingGeoreference ? 'Applying...' : 'Apply georeference'}</button></details>}</article>
            </div>

            <article className="panel table-panel" id="processing"><div className="panel-header"><div><h2>Imagery and processing</h2><p>Latest uploaded datasets</p></div></div>{images.length ? <div className="table-wrap"><table><thead><tr><th>Name</th><th>Dimensions</th><th>Features</th><th>Status</th><th>Updated</th><th>Actions</th></tr></thead><tbody>{images.map((item) => <tr key={item.id}><td className="table-name">{item.name}</td><td>{item.width} x {item.height}</td><td>{item.features?.length ?? 0}</td><td><span className={`status-tag ${item.status}`}>{item.status}</span></td><td>{item.processed_at ? new Date(item.processed_at).toLocaleTimeString() : 'Waiting'}</td><td><div className="row-actions"><button className="small-button" onClick={() => setSelected(item)}>View</button><button className="small-button" disabled={processing} onClick={() => handleProcess(item.id)}><Play size={12} />Process</button></div></td></tr>)}</tbody></table></div> : <div className="empty-state">Upload an image to begin the mapping workflow.</div>}</article>

            <article className="panel table-panel" id="analytics"><div className="panel-header"><div><h2>Processing analytics</h2><p>Candidate features by image</p></div></div><div className="analytics-grid"><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData}><XAxis dataKey="name" tick={{ fontSize: 10 }} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="features" fill="#2e8797" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={statusData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={82} paddingAngle={3}>{statusData.map((entry, index) => <Cell key={entry.name} fill={['#2e8797', '#789fa8', '#aebfc4', '#d59b62'][index % 4]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div></div><div className="comparison-panel"><h3>Change detection</h3><div className="comparison-controls"><select value={compareBefore} onChange={(event) => setCompareBefore(event.target.value)}><option value="">Earlier image</option>{images.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select><select value={compareAfter} onChange={(event) => setCompareAfter(event.target.value)}><option value="">Later image</option>{images.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select><button className="small-button" disabled={comparing} onClick={handleCompare}>{comparing ? 'Comparing...' : 'Compare images'}</button></div>{comparison && <div className="comparison-result"><strong>{comparison.change_percentage}% pixel change</strong><span>Threshold: {comparison.threshold}; method: {comparison.method}</span></div>}</div></article>
          </section>
        </div>
      </main>
    </div>
  )
}

export default App
