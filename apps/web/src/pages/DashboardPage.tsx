import { useEffect, useState } from 'react'
import { dashboardService } from '../services/api'
import { Users, DollarSign, TrendingUp, AlertCircle, Gift, Clock } from 'lucide-react'

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null)
  const [birthdays, setBirthdays] = useState<any[]>([])
  const [debtors, setDebtors] = useState<any[]>([])
  const [staffInside, setStaffInside] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
    // Actualizar cada 30 segundos
    const interval = setInterval(loadDashboardData, 30000)
    return () => clearInterval(interval)
  }, [])

  const loadDashboardData = async () => {
    try {
      const [statsData, birthdaysData, debtorsData, staffData] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getBirthdays(),
        dashboardService.getDebtors(),
        dashboardService.getStaffInside(),
      ])
      setStats(statsData)
      setBirthdays(birthdaysData)
      setDebtors(debtorsData)
      setStaffInside(staffData)
    } catch (error) {
      console.error('Error loading dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-gray-500">Cargando dashboard...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

      {/* KPIs */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Alumnos Activos"
          value={stats?.activeStudents || 0}
          icon={Users}
          color="bg-blue-500"
        />
        <KpiCard
          title="Ingresos del Mes"
          value={`Bs ${stats?.monthlyRevenue || 0}`}
          icon={DollarSign}
          color="bg-green-500"
        />
        <KpiCard
          title="Asistencia Promedio"
          value={`${stats?.attendanceRate || 0}%`}
          icon={TrendingUp}
          color="bg-purple-500"
        />
        <KpiCard
          title="Morosos"
          value={stats?.debtors || 0}
          icon={AlertCircle}
          color="bg-red-500"
        />
      </div>

      {/* Widgets */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Cumpleaños */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Gift className="h-6 w-6 text-pink-500" />
            <h2 className="text-lg font-semibold">Cumpleaños del Día</h2>
          </div>
          {birthdays.length > 0 ? (
            <div className="space-y-3">
              {birthdays.map((student) => (
                <div
                  key={student.id}
                  className="flex items-center justify-between rounded-lg bg-pink-50 p-3"
                >
                  <div>
                    <p className="font-medium">{student.name}</p>
                    <p className="text-sm text-gray-600">
                      {student.age} años - {student.group}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      const message = `¡Feliz cumpleaños ${student.name}! 🎂🎉 De parte de toda la Academia de Natación.`
                      window.open(`https://wa.me/${student.phone}?text=${encodeURIComponent(message)}`, '_blank')
                    }}
                    className="rounded-lg bg-green-500 px-3 py-1 text-sm font-medium text-white hover:bg-green-600"
                  >
                    WhatsApp
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No hay cumpleaños hoy</p>
          )}
        </div>

        {/* Morosos */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <AlertCircle className="h-6 w-6 text-red-500" />
            <h2 className="text-lg font-semibold">Morosos</h2>
          </div>
          {debtors.length > 0 ? (
            <div className="space-y-3">
              {debtors.slice(0, 5).map((debtor) => (
                <div
                  key={debtor.id}
                  className="flex items-center justify-between rounded-lg bg-red-50 p-3"
                >
                  <div>
                    <p className="font-medium">{debtor.name}</p>
                    <p className="text-sm text-gray-600">
                      Adeuda: Bs {debtor.amount} ({debtor.daysLate} días)
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      const message = `Hola ${debtor.name}, te recordamos que tienes un pago pendiente de Bs ${debtor.amount}. Por favor regulariza tu situación. ¡Gracias!`
                      window.open(`https://wa.me/${debtor.phone}?text=${encodeURIComponent(message)}`, '_blank')
                    }}
                    className="rounded-lg bg-green-500 px-3 py-1 text-sm font-medium text-white hover:bg-green-600"
                  >
                    Recordar
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">¡Excelente! No hay morosos</p>
          )}
        </div>

        {/* Personal dentro */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Clock className="h-6 w-6 text-blue-500" />
            <h2 className="text-lg font-semibold">Personal en Instalaciones</h2>
          </div>
          {staffInside.length > 0 ? (
            <div className="space-y-3">
              {staffInside.map((staff) => (
                <div
                  key={staff.id}
                  className="flex items-center justify-between rounded-lg bg-blue-50 p-3"
                >
                  <div>
                    <p className="font-medium">{staff.name}</p>
                    <p className="text-sm text-gray-600">
                      {staff.role} - Entrada: {new Date(staff.entryTime).toLocaleTimeString()}
                    </p>
                  </div>
                  <span className="text-xs text-gray-500">
                    {Math.floor((Date.now() - new Date(staff.entryTime).getTime()) / 3600000)}h
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No hay personal registrado dentro</p>
          )}
        </div>

        {/* Próximos a vencer */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <DollarSign className="h-6 w-6 text-yellow-500" />
            <h2 className="text-lg font-semibold">Próximos a Vencer</h2>
          </div>
          <div className="space-y-3">
            <div className="rounded-lg bg-yellow-50 p-3 text-center text-gray-600">
              <p>Vista simplificada - Implementar según requerimientos</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

interface KpiCardProps {
  title: string
  value: string | number
  icon: any
  color: string
}

function KpiCard({ title, value, icon: Icon, color }: KpiCardProps) {
  return (
    <div className="rounded-xl border bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600">{title}</p>
          <p className="mt-2 text-2xl font-bold">{value}</p>
        </div>
        <div className={`rounded-full p-3 ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </div>
  )
}
