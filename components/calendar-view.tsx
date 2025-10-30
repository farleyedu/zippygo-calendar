"use client"

import { useState } from "react"
import { MonthView } from "./month-view"
import { DayView } from "./day-view"
import { BarberDayView } from "./barber-day-view"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export type Reservation = {
  id: string
  customerName: string
  phone: string
  peopleCount: number
  time: string
  date: string
  status: "confirmed" | "cancelled"
  notes?: string
}

export type BarberReservation = {
  id: string
  customerName: string
  phone: string
  service: string
  time: string
  date: string
  barberId: string
  status: "confirmed" | "cancelled"
  notes?: string
}

export type Barber = {
  id: string
  name: string
  avatar: string
}

const generateMockReservations = (): Reservation[] => {
  const reservations: Reservation[] = []
  const currentDate = new Date()
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const customerNames = [
    "João Silva",
    "Maria Santos",
    "Pedro Costa",
    "Ana Oliveira",
    "Carlos Lima",
    "Lucia Ferreira",
    "Roberto Alves",
    "Fernanda Souza",
    "Marcos Pereira",
    "Juliana Costa",
    "Ricardo Mendes",
    "Patricia Lima",
    "Eduardo Santos",
    "Camila Rodrigues",
    "Bruno Oliveira",
    "Isabela Martins",
    "Gabriel Silva",
    "Amanda Costa",
    "Rafael Souza",
    "Beatriz Lima",
    "Diego Almeida",
    "Carla Pereira",
    "Thiago Santos",
    "Leticia Costa",
    "Vinicius Oliveira",
    "Natalia Silva",
    "Felipe Rodrigues",
    "Larissa Martins",
    "Gustavo Lima",
    "Priscila Santos",
  ]

  const times = ["18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30"]
  const statuses: ("confirmed" | "cancelled")[] = ["confirmed", "confirmed", "confirmed", "confirmed", "cancelled"]
  const notes = [
    "Mesa próxima à janela",
    "Aniversário - bolo personalizado",
    "Reunião de trabalho",
    "Primeira vez no restaurante",
    "Comemoração de promoção",
    "Jantar romântico",
    "Despedida de solteiro",
    undefined,
    "Alergia a frutos do mar",
    "Vegetariano",
  ]

  let idCounter = 1

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day).toISOString().split("T")[0]
    const numReservations = Math.floor(Math.random() * 13) + 3 // Entre 3 e 15 reservas

    for (let i = 0; i < numReservations; i++) {
      const customerName = customerNames[Math.floor(Math.random() * customerNames.length)]
      const time = times[Math.floor(Math.random() * times.length)]
      const status = statuses[Math.floor(Math.random() * statuses.length)]
      const peopleCount = Math.floor(Math.random() * 8) + 1
      const note = notes[Math.floor(Math.random() * notes.length)]

      reservations.push({
        id: idCounter.toString(),
        customerName,
        phone: `(11) ${Math.floor(Math.random() * 90000) + 10000}-${Math.floor(Math.random() * 9000) + 1000}`,
        peopleCount,
        time,
        date,
        status,
        notes: note,
      })

      idCounter++
    }
  }

  return reservations.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date)
    return a.time.localeCompare(b.time)
  })
}

const generateMockBarberReservations = (): BarberReservation[] => {
  const reservations: BarberReservation[] = []
  const currentDate = new Date()
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const customerNames = [
    "João Silva",
    "Maria Santos",
    "Pedro Costa",
    "Ana Oliveira",
    "Carlos Lima",
    "Lucia Ferreira",
    "Roberto Alves",
    "Fernanda Souza",
    "Marcos Pereira",
    "Juliana Costa",
    "Ricardo Mendes",
    "Patricia Lima",
    "Eduardo Santos",
    "Camila Rodrigues",
    "Bruno Oliveira",
  ]

  const services = ["Corte", "Barba", "Corte + Barba", "Tintura", "Escova", "Hidratação"]
  const times = [
    "09:00",
    "09:30",
    "10:00",
    "10:30",
    "11:00",
    "11:30",
    "14:00",
    "14:30",
    "15:00",
    "15:30",
    "16:00",
    "16:30",
    "17:00",
    "17:30",
  ]
  const barberIds = ["barber1", "barber2", "barber3", "barber4"]
  const statuses: ("confirmed" | "cancelled")[] = ["confirmed", "confirmed", "confirmed", "cancelled"]
  const notes = [
    "Cliente prefere máquina",
    "Cliente recorrente",
    "Primeira vez",
    "Cabelo cacheado",
    "Alergia a produtos",
    undefined,
    "Corte social",
    "Estilo moderno",
  ]

  let idCounter = 1

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day).toISOString().split("T")[0]
    const numReservations = Math.floor(Math.random() * 20) + 8 // Entre 8 e 27 agendamentos

    for (let i = 0; i < numReservations; i++) {
      const customerName = customerNames[Math.floor(Math.random() * customerNames.length)]
      const service = services[Math.floor(Math.random() * services.length)]
      const time = times[Math.floor(Math.random() * times.length)]
      const barberId = barberIds[Math.floor(Math.random() * barberIds.length)]
      const status = statuses[Math.floor(Math.random() * statuses.length)]
      const note = notes[Math.floor(Math.random() * notes.length)]

      reservations.push({
        id: idCounter.toString(),
        customerName,
        phone: `(11) ${Math.floor(Math.random() * 90000) + 10000}-${Math.floor(Math.random() * 9000) + 1000}`,
        service,
        time,
        date,
        barberId,
        status,
        notes: note,
      })

      idCounter++
    }
  }

  return reservations.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date)
    return a.time.localeCompare(b.time)
  })
}

const mockReservations = generateMockReservations()
const mockBarberReservations = generateMockBarberReservations()

const mockBarbers: Barber[] = [
  { id: "barber1", name: "Carlos Silva", avatar: "/barber-carlos.jpg" },
  { id: "barber2", name: "Roberto Santos", avatar: "/barber-roberto.jpg" },
  { id: "barber3", name: "Fernando Costa", avatar: "/barber-fernando.jpg" },
  { id: "barber4", name: "Marcos Lima", avatar: "/barber-marcos.jpg" },
]

export function CalendarView() {
  const [currentView, setCurrentView] = useState<"month" | "day">("month")
  const [selectedDate, setSelectedDate] = useState<string>("")
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [businessType, setBusinessType] = useState<"restaurant" | "barber">("restaurant")

  const handleDayClick = (date: string) => {
    setSelectedDate(date)
    setCurrentView("day")
  }

  const handleBackToMonth = () => {
    setCurrentView("month")
    setSelectedDate("")
  }

  const getReservationsForCalendar = () => {
    if (businessType === "restaurant") {
      return mockReservations
    } else {
      // Converter reservas de barbearia para formato do calendário (contando como 1 pessoa cada)
      return mockBarberReservations.map((res) => ({
        ...res,
        peopleCount: 1, // Cada agendamento de barbearia = 1 pessoa
      })) as Reservation[]
    }
  }

  return (
    <div className="w-full">
      {currentView === "month" ? (
        <div className="space-y-6">
          <Tabs value={businessType} onValueChange={(value) => setBusinessType(value as "restaurant" | "barber")}>
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="restaurant">Restaurante</TabsTrigger>
              <TabsTrigger value="barber">Barbearia</TabsTrigger>
            </TabsList>

            <TabsContent value="restaurant" className="mt-6">
              <MonthView
                reservations={mockReservations}
                currentMonth={currentMonth}
                onMonthChange={setCurrentMonth}
                onDayClick={handleDayClick}
                businessType="restaurant"
              />
            </TabsContent>

            <TabsContent value="barber" className="mt-6">
              <MonthView
                reservations={getReservationsForCalendar()}
                currentMonth={currentMonth}
                onMonthChange={setCurrentMonth}
                onDayClick={handleDayClick}
                businessType="barber"
              />
            </TabsContent>
          </Tabs>
        </div>
      ) : (
        <>
          {businessType === "restaurant" ? (
            <DayView reservations={mockReservations} selectedDate={selectedDate} onBackToMonth={handleBackToMonth} />
          ) : (
            <BarberDayView
              reservations={mockBarberReservations}
              barbers={mockBarbers}
              selectedDate={selectedDate}
              onBackToMonth={handleBackToMonth}
            />
          )}
        </>
      )}
    </div>
  )
}
