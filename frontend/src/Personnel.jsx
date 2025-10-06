import { useState, useEffect } from 'react'

export default function Personnel() {
  const [personnel, setPersonnel] = useState([])
  const [workDays, setWorkDays] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [year, setYear] = useState(new Date().getFullYear())
  const [monthlySummary, setMonthlySummary] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [formData, setFormData] = useState({
    user_id: '',
    name: '',
    hourly_rate: '',
    position: ''
  })

  const apiBase = '/api'

  useEffect(() => {
    fetchPersonnel()
  }, [])

  useEffect(() => {
    if (selectedUser) {
      fetchWorkDays()
      fetchMonthlySummary()
    }
  }, [selectedUser, month, year])

  async function fetchPersonnel() {
    try {
      const res = await fetch(`${apiBase}/personnel`)
      const data = await res.json()
      if (data.personnel) {
        setPersonnel(data.personnel)
      }
    } catch (e) {
      console.error('Personnel fetch failed', e)
    }
  }

  async function fetchWorkDays() {
    if (!selectedUser) return
    
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`
    const endDate = month === 12 
      ? `${year + 1}-01-01` 
      : `${year}-${String(month + 1).padStart(2, '0')}-01`
    
    try {
      const res = await fetch(`${apiBase}/work-days?user_id=${selectedUser}&start_date=${startDate}&end_date=${endDate}`)
      const data = await res.json()
      if (data.work_days) {
        setWorkDays(data.work_days)
      }
    } catch (e) {
      console.error('Work days fetch failed', e)
    }
  }

  async function fetchMonthlySummary() {
    if (!selectedUser) return
    
    try {
      const res = await fetch(`${apiBase}/monthly-summary?user_id=${selectedUser}&year=${year}&month=${month}`)
      const data = await res.json()
      setMonthlySummary(data)
    } catch (e) {
      console.error('Monthly summary fetch failed', e)
    }
  }

  async function handleAddPersonnel(e) {
    e.preventDefault()
    
    try {
      const res = await fetch(`${apiBase}/personnel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: parseInt(formData.user_id),
          name: formData.name,
          hourly_rate: parseFloat(formData.hourly_rate),
          position: formData.position
        })
      })
      
      if (res.ok) {
        alert('Personel kaydedildi!')
        setShowAddModal(false)
        setEditingUser(null)
        setFormData({ user_id: '', name: '', hourly_rate: '', position: '' })
        fetchPersonnel()
      } else {
        alert('Hata oluştu!')
      }
    } catch (e) {
      console.error('Add personnel failed', e)
      alert('Hata oluştu!')
    }
  }

  async function handleDeletePersonnel(userId) {
    if (!confirm('Bu personeli silmek istediğinizden emin misiniz?')) return
    
    try {
      const res = await fetch(`${apiBase}/personnel/${userId}`, {
        method: 'DELETE'
      })
      
      if (res.ok) {
        alert('Personel silindi!')
        if (selectedUser === userId) {
          setSelectedUser(null)
        }
        fetchPersonnel()
      } else {
        alert('Silme başarısız!')
      }
    } catch (e) {
      console.error('Delete failed', e)
      alert('Hata oluştu!')
    }
  }

  function handleEditPersonnel(person) {
    setEditingUser(person.user_id)
    setFormData({
      user_id: person.user_id,
      name: person.name,
      hourly_rate: person.hourly_rate,
      position: person.position || ''
    })
    setShowAddModal(true)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Personel Takip Sistemi</h1>
          <p className="text-gray-600">Çalışma saatleri, maaş hesaplama ve raporlama</p>
        </div>
        
        <div className="mb-6">
          <button 
            onClick={() => {
              setEditingUser(null)
              setFormData({ user_id: '', name: '', hourly_rate: '', position: '' })
              setShowAddModal(true)
            }}
            className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
          >
            ➕ Yeni Personel Ekle
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Personel Listesi */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Personel Listesi</h2>
              <div className="space-y-3">
                {personnel.map(p => (
                  <div 
                    key={p.id} 
                    className={`p-4 rounded-lg cursor-pointer transition-all duration-200 ${
                      selectedUser === p.user_id 
                        ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg transform scale-105' 
                        : 'bg-gray-50 hover:bg-gray-100 text-gray-800'
                    }`}
                    onClick={() => setSelectedUser(p.user_id)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-bold text-lg">{p.name}</div>
                      <div className="flex gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleEditPersonnel(p)
                          }}
                          className={`px-2 py-1 rounded text-sm ${
                            selectedUser === p.user_id
                              ? 'bg-white/20 hover:bg-white/30'
                              : 'bg-blue-500 text-white hover:bg-blue-600'
                          }`}
                        >
                          ✏️
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDeletePersonnel(p.user_id)
                          }}
                          className={`px-2 py-1 rounded text-sm ${
                            selectedUser === p.user_id
                              ? 'bg-white/20 hover:bg-white/30'
                              : 'bg-red-500 text-white hover:bg-red-600'
                          }`}
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                    <div className="flex justify-between text-sm opacity-90">
                      <span>{p.position || 'Personel'}</span>
                      <span className="font-semibold">{p.hourly_rate} TL/saat</span>
                    </div>
                  </div>
                ))}
                {personnel.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    Henüz personel eklenmemiş
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Detaylar */}
          {selectedUser && (
            <div className="lg:col-span-2 space-y-6">
              {/* Ay Seçici ve Özet */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex gap-4 mb-6">
                  <select 
                    value={month} 
                    onChange={e => setMonth(parseInt(e.target.value))}
                    className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                  >
                    {Array.from({length: 12}, (_, i) => i + 1).map(m => (
                      <option key={m} value={m}>
                        {new Date(2000, m - 1).toLocaleDateString('tr-TR', { month: 'long' })}
                      </option>
                    ))}
                  </select>
                  <select 
                    value={year} 
                    onChange={e => setYear(parseInt(e.target.value))}
                    className="flex-1 px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                  >
                    {Array.from({length: 5}, (_, i) => new Date().getFullYear() - i).map(y => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>

                {monthlySummary && (
                  <div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-4">
                      {monthlySummary.name} - Aylık Özet
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg">
                        <div className="text-sm text-blue-600 font-semibold mb-1">Çalışma Günü</div>
                        <div className="text-2xl font-bold text-blue-700">{monthlySummary.work_days}</div>
                      </div>
                      <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg">
                        <div className="text-sm text-green-600 font-semibold mb-1">Toplam Saat</div>
                        <div className="text-2xl font-bold text-green-700">{monthlySummary.total_hours?.toFixed(1)}</div>
                      </div>
                      <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-4 rounded-lg">
                        <div className="text-sm text-yellow-600 font-semibold mb-1">Ort. Saat/Gün</div>
                        <div className="text-2xl font-bold text-yellow-700">{monthlySummary.avg_hours_per_day?.toFixed(1)}</div>
                      </div>
                      <div className="bg-gradient-to-br from-purple-100 to-purple-200 p-4 rounded-lg">
                        <div className="text-sm text-purple-700 font-semibold mb-1">Toplam Maaş</div>
                        <div className="text-2xl font-bold text-purple-800">{monthlySummary.total_salary?.toFixed(0)} TL</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Çalışma Günleri Tablosu */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Çalışma Günleri Detayı</h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50 border-b-2 border-gray-200">
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Tarih</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Giriş</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Çıkış</th>
                        <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Saat</th>
                        <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Maaş</th>
                      </tr>
                    </thead>
                    <tbody>
                      {workDays.map(day => (
                        <tr key={day.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 text-sm">
                            {new Date(day.work_date).toLocaleDateString('tr-TR', { 
                              weekday: 'short', day: '2-digit', month: 'short' 
                            })}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {day.check_in ? new Date(day.check_in).toLocaleTimeString('tr-TR', { 
                              hour: '2-digit', minute: '2-digit' 
                            }) : '-'}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {day.check_out ? new Date(day.check_out).toLocaleTimeString('tr-TR', { 
                              hour: '2-digit', minute: '2-digit' 
                            }) : '-'}
                          </td>
                          <td className="px-4 py-3 text-right text-sm font-semibold text-blue-600">
                            {day.total_hours?.toFixed(2)} saat
                          </td>
                          <td className="px-4 py-3 text-right text-sm font-bold text-green-600">
                            {day.daily_salary?.toFixed(2)} TL
                          </td>
                        </tr>
                      ))}
                      {workDays.length === 0 && (
                        <tr>
                          <td colSpan="5" className="px-4 py-8 text-center text-gray-500">
                            Bu ay için çalışma kaydı bulunamadı
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {!selectedUser && (
            <div className="lg:col-span-2 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <div className="text-6xl mb-4">👈</div>
                <p className="text-xl">Detayları görmek için bir personel seçin</p>
              </div>
            </div>
          )}
        </div>

        {/* Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8" onClick={e => e.stopPropagation()}>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                {editingUser ? 'Personel Düzenle' : 'Yeni Personel Ekle'}
              </h2>
              <form onSubmit={handleAddPersonnel} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Kullanıcı ID
                  </label>
                  <input 
                    type="number" 
                    value={formData.user_id}
                    onChange={e => setFormData({...formData, user_id: e.target.value})}
                    disabled={editingUser !== null}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none disabled:bg-gray-100"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    İsim Soyisim
                  </label>
                  <input 
                    type="text" 
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Saatlik Ücret (TL)
                  </label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={formData.hourly_rate}
                    onChange={e => setFormData({...formData, hourly_rate: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Pozisyon
                  </label>
                  <input 
                    type="text" 
                    value={formData.position}
                    onChange={e => setFormData({...formData, position: e.target.value})}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
                    placeholder="Örn: Yazılım Geliştirici"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transform hover:-translate-y-0.5 transition-all"
                  >
                    {editingUser ? 'Güncelle' : 'Kaydet'}
                  </button>
                  <button 
                    type="button"
                    onClick={() => {
                      setShowAddModal(false)
                      setEditingUser(null)
                      setFormData({ user_id: '', name: '', hourly_rate: '', position: '' })
                    }}
                    className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                  >
                    İptal
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
