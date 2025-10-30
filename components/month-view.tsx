"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ChevronLeft, ChevronRight } from "lucide-react"
import type { Reservation } from "./calendar-view"

interface MonthViewProps {
  reservations: Reservation[]
  currentMonth: Date
  onMonthChange: (date: Date) => void
  onDayClick: (date: string) => void
  businessType: "restaurant" | "barber"
}

export function MonthView({ reservations, currentMonth, onMonthChange, onDayClick, businessType }: MonthViewProps) {
  const monthNames = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ]

  const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days = []

    // Dias do mês anterior
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const prevDate = new Date(year, month, -i)
      days.push({
        date: prevDate.getDate(),
        fullDate: prevDate.toISOString().split("T")[0],
        isCurrentMonth: false,
        isToday: false,
      })
    }

    // Dias do mês atual
    const today = new Date().toISOString().split("T")[0]
    for (let day = 1; day <= daysInMonth; day++) {
      const fullDate = new Date(year, month, day).toISOString().split("T")[0]
      days.push({
        date: day,
        fullDate,
        isCurrentMonth: true,
        isToday: fullDate === today,
      })
    }

    // Dias do próximo mês para completar a grade
    const remainingDays = 42 - days.length
    for (let day = 1; day <= remainingDays; day++) {
      const nextDate = new Date(year, month + 1, day)
      days.push({
        date: day,
        fullDate: nextDate.toISOString().split("T")[0],
        isCurrentMonth: false,
        isToday: false,
      })
    }

    return days
  }

  const getReservationsForDate = (date: string) => {
    return reservations.filter((reservation) => reservation.date === date)
  }

  const getDateStatus = (reservations: Reservation[]) => {
    if (reservations.length === 0) return "none"

    if (businessType === "restaurant") {
      const totalPeople = reservations.reduce((sum, res) => sum + res.peopleCount, 0)
      if (totalPeople <= 15) return "low"
      if (totalPeople <= 35) return "medium"
      return "high"
    } else {
      const totalAppointments = reservations.length
      if (totalAppointments <= 8) return "low"
      if (totalAppointments <= 16) return "medium"
      return "high"
    }
  }

  const getStatusColors = (status: string) => {
    switch (status) {
      case "low":
        return "bg-green-100 text-green-800 border-green-200"
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "high":
        return "bg-red-100 text-red-800 border-red-200"
      default:
        return ""
    }
  }

  const navigateMonth = (direction: "prev" | "next") => {
    const newMonth = new Date(currentMonth)
    if (direction === "prev") {
      newMonth.setMonth(newMonth.getMonth() - 1)
    } else {
      newMonth.setMonth(newMonth.getMonth() + 1)
    }
    onMonthChange(newMonth)
  }

  const days = getDaysInMonth(currentMonth)

  return (
    <Card className="p-6">
      {/* Header do calendário */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {businessType === "restaurant" ? "Visão mensal das reservas" : "Visão mensal dos agendamentos"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => navigateMonth("prev")} className="h-9 w-9 p-0">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigateMonth("next")} className="h-9 w-9 p-0">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Cabeçalho dos dias da semana */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map((day) => (
          <div key={day} className="h-10 flex items-center justify-center text-sm font-medium text-muted-foreground">
            {day}
          </div>
        ))}
      </div>

      {/* Grade do calendário */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, index) => {
          const dayReservations = getReservationsForDate(day.fullDate)
          const status = getDateStatus(dayReservations)
          const totalReservations = dayReservations.length
          const totalPeople = dayReservations.reduce((sum, res) => sum + res.peopleCount, 0)

          return (
            <button
              key={index}
              onClick={() => day.isCurrentMonth && onDayClick(day.fullDate)}
              className={`
                relative h-20 p-2 rounded-lg border transition-all duration-200 hover:shadow-md
                ${day.isCurrentMonth ? "bg-card hover:bg-accent cursor-pointer" : "bg-muted/30 cursor-default"}
                ${day.isToday ? "ring-2 ring-blue-500" : ""}
              `}
            >
              <div className="flex flex-col h-full">
                <span
                  className={`
                  text-sm font-medium mb-1
                  ${day.isCurrentMonth ? "text-foreground" : "text-muted-foreground"}
                  ${day.isToday ? "text-blue-600 font-bold" : ""}
                `}
                >
                  {day.date}
                </span>

                {totalReservations > 0 && day.isCurrentMonth && (
                  <div className="flex-1 flex flex-col justify-end">
                    <div
                      className={`
                      px-2 py-1 rounded-md text-xs font-medium border
                      ${getStatusColors(status)}
                    `}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span>{totalReservations}r</span>
                        {businessType === "restaurant" && <span>{totalPeople}p</span>}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </button>
          )
        })}
      </div>

      {/* Legenda */}
      <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-green-100 border border-green-200"></div>
          <span className="text-xs text-muted-foreground">
            {businessType === "restaurant" ? "Poucas reservas" : "Poucos agendamentos"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-yellow-100 border border-yellow-200"></div>
          <span className="text-xs text-muted-foreground">Ocupação média</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-red-100 border border-red-200"></div>
          <span className="text-xs text-muted-foreground">Lotado</span>
        </div>
      </div>
    </Card>
  )
}
