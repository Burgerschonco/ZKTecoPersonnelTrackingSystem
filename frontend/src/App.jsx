import { useEffect, useMemo, useRef, useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import Personnel from './Personnel'

function App() {
  const [currentPage, setCurrentPage] = useState('attendance') // 'attendance' veya 'personnel'
  const [host, setHost] = useState('192.168.1.150')
  const [port, setPort] = useState('4370')
  const [users, setUsers] = useState([])
  const [att, setAtt] = useState([])
  const [popup, setPopup] = useState(null)
  const [showFireworks, setShowFireworks] = useState(false)
  const esRef = useRef(null)

  const apiBase = useMemo(() => ``, [])

  async function fetchUsers() {
    try {
      const url = `${apiBase}/api/users?host=${encodeURIComponent(host)}&port=${encodeURIComponent(port)}`
      const res = await fetch(url)
      const data = await res.json()
      if (data.users) {
        setUsers(data.users)
      }
    } catch (e) {
      console.warn('Users fetch failed', e)
    }
  }

  function startSse() {
    stopSse()
    const url = `${apiBase}/api/events?host=${encodeURIComponent(host)}&port=${encodeURIComponent(port)}`
    const es = new EventSource(url)
    es.onmessage = (ev) => {
      try {
        const item = JSON.parse(ev.data)
        const userName = users.find(u => u.user_id === item.user_id)?.name || `User ${item.user_id}`
        
        // Ses efekti
        const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT')
        audio.play().catch(() => {})
        
        // Havai fişek efekti
        setShowFireworks(true)
        setTimeout(() => setShowFireworks(false), 3000)
        
        setPopup({...item, userName})
        setAtt(prev => [{...item, userName}, ...prev])
      } catch (e) {
        console.warn('Invalid SSE data', e)
      }
    }
    es.onerror = (e) => {
      console.warn('SSE error', e)
    }
    esRef.current = es
  }

  function stopSse() {
    esRef.current?.close()
    esRef.current = null
  }

  async function clearLogs() {
    if (!confirm('Tüm yoklama kayıtları silinsin mi?')) return
    const url = `${apiBase}/api/clear?host=${encodeURIComponent(host)}&port=${encodeURIComponent(port)}`
    const res = await fetch(url, { method: 'POST' })
    if (res.ok) {
      setAtt([])
      alert('Silindi')
    } else {
      alert('Silme başarısız')
    }
  }

  useEffect(() => {
    fetchUsers()
    startSse()
    return () => stopSse()
  }, [host, port])

  useEffect(() => {
    startSse()
  }, [users])

  if (currentPage === 'personnel') {
    return (
      <div>
        <nav className="navbar">
          <button onClick={() => setCurrentPage('attendance')}>Yoklama</button>
          <button onClick={() => setCurrentPage('personnel')} className="active">Personel Takip</button>
        </nav>
        <Personnel />
      </div>
    )
  }

  return (
    <div>
      <nav className="navbar">
        <button onClick={() => setCurrentPage('attendance')} className="active">Yoklama</button>
        <button onClick={() => setCurrentPage('personnel')}>Personel Takip</button>
      </nav>
      <div style={{ maxWidth: 960, margin: '0 auto', padding: 16 }}>
        <h2>ZKTeco Panel (React)</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8 }}>
        <input value={host} onChange={e => setHost(e.target.value)} placeholder="IP" />
        <input value={port} onChange={e => setPort(e.target.value)} placeholder="Port" />
        <button onClick={clearLogs} style={{ background: '#c00', color: 'white' }}>Yoklamaları Sil</button>
      </div>

      <h3>Canlı Yoklama</h3>
      {popup && (
        <div style={{ 
          background: 'linear-gradient(45deg, #ff6b6b, #4ecdc4)', 
          color: 'white',
          padding: 20, 
          marginBottom: 12, 
          borderRadius: 10,
          textAlign: 'center',
          fontSize: '1.2em',
          fontWeight: 'bold',
          boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
        }}>
          🎉 {popup.userName} Yoklama Yaptı! 🎉<br/>
          <small style={{ opacity: 0.9 }}>
            {popup.timestamp && new Date(popup.timestamp).toLocaleString('tr-TR', {
              day: '2-digit',
              month: 'long',
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit'
            })}
          </small>
        </div>
      )}

      {showFireworks && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          pointerEvents: 'none',
          zIndex: 9999,
          background: 'radial-gradient(circle, rgba(255,107,107,0.3) 0%, rgba(78,205,196,0.3) 50%, transparent 100%)',
          animation: 'fireworks 3s ease-out forwards'
        }}>
          <div style={{
            position: 'absolute',
            top: '20%',
            left: '20%',
            width: 10,
            height: 10,
            background: '#ff6b6b',
            borderRadius: '50%',
            animation: 'sparkle 1s ease-out infinite'
          }}></div>
          <div style={{
            position: 'absolute',
            top: '30%',
            right: '20%',
            width: 8,
            height: 8,
            background: '#4ecdc4',
            borderRadius: '50%',
            animation: 'sparkle 1.2s ease-out infinite'
          }}></div>
          <div style={{
            position: 'absolute',
            top: '40%',
            left: '50%',
            width: 12,
            height: 12,
            background: '#ffd93d',
            borderRadius: '50%',
            animation: 'sparkle 0.8s ease-out infinite'
          }}></div>
        </div>
      )}

      <table width="100%" cellPadding={6} style={{ borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th align="left">İsim</th>
            <th align="left">Zaman</th>
            <th align="left">Durum</th>
          </tr>
        </thead>
        <tbody>
          {att.length === 0 && (
            <tr><td colSpan={3}>Kayıt yok</td></tr>
          )}
          {att.map((a, idx) => {
            const formatDate = (isoString) => {
              if (!isoString) return '-'
              const date = new Date(isoString)
              return date.toLocaleString('tr-TR', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
              })
            }
            
            return (
              <tr key={idx}>
                <td>{a.userName || `User ${a.user_id}`}</td>
                <td style={{ fontWeight: 500 }}>{formatDate(a.timestamp)}</td>
                <td>{a.status}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      </div>
    </div>
  )
}

export default App
