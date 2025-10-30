"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { ArrowLeft, Clock, Users, Phone, FileText, Calendar, MapPin } from "lucide-react"
import type { Reservation } from "./calendar-view"

interface DayViewProps {
  reservations: Reservation[]
  selectedDate: string
  onBackToMonth: () => void
}

export function DayView({ reservations, selectedDate, onBackToMonth }: DayViewProps) {
  const [showAllModal, setShowAllModal] = useState(false)
  const [selectedTime, setSelectedTime] = useState("")
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null)

  const formatDate = (dateString: string) => {
    const date = new Date(dateString + "T00:00:00")
    return date.toLocaleDateString("pt-BR", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const dayReservations = reservations.filter((res) => res.date === selectedDate)

  // Agrupar reservas por horário
  const reservationsByTime = dayReservations.reduce(
    (acc, reservation) => {
      if (!acc[reservation.time]) {
        acc[reservation.time] = []
      }
      acc[reservation.time].push(reservation)
      return acc
    },
    {} as Record<string, Reservation[]>,
  )

  const timeSlots = Object.keys(reservationsByTime).sort()

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-50 border-green-200 text-green-800"
      case "cancelled":
        return "bg-red-50 border-red-200 text-red-800"
      default:
        return "bg-card border-border text-card-foreground"
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "confirmed":
        return "Confirmado"
      case "cancelled":
        return "Cancelado"
      default:
        return status
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "confirmed":
        return "✓"
      case "cancelled":
        return "✕"
      default:
        return ""
    }
  }

  const getTimeSlotColor = (reservations: Reservation[]) => {
    const totalPeople = reservations.reduce((sum, res) => sum + res.peopleCount, 0)
    if (totalPeople <= 8) return "text-green-600"
    if (totalPeople <= 20) return "text-yellow-600"
    return "text-red-600"
  }

  const handleShowAll = (time: string) => {
    setSelectedTime(time)
    setShowAllModal(true)
  }

  const handleReservationClick = (reservation: Reservation) => {
    setSelectedReservation(reservation)
  }

  const totalReservations = dayReservations.length
  const totalPeople = dayReservations.reduce((sum, res) => sum + res.peopleCount, 0)
  const confirmedReservations = dayReservations.filter((res) => res.status === "confirmed").length
  const cancelledReservations = dayReservations.filter((res) => res.status === "cancelled").length

  return (
    <>
      <Card className="p-6">
        {/* Header com estatísticas */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={onBackToMonth} className="h-9 w-9 p-0 bg-transparent">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h2 className="text-2xl font-bold text-foreground capitalize">{formatDate(selectedDate)}</h2>
              <p className="text-sm text-muted-foreground mt-1">
                {totalReservations} reserva{totalReservations !== 1 ? "s" : ""} • {totalPeople} pessoa
                {totalPeople !== 1 ? "s" : ""}
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="text-center">
              <div className="text-lg font-bold text-green-600">{confirmedReservations}</div>
              <div className="text-xs text-muted-foreground">Confirmadas</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-red-600">{cancelledReservations}</div>
              <div className="text-xs text-muted-foreground">Canceladas</div>
            </div>
          </div>
        </div>

        {/* Timeline de reservas */}
        {timeSlots.length === 0 ? (
          <div className="text-center py-12">
            <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">Nenhuma reserva para este dia</h3>
            <p className="text-muted-foreground">As reservas aparecerão aqui quando forem criadas.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {timeSlots.map((time) => {
              const timeReservations = reservationsByTime[time]
              const visibleReservations = timeReservations.slice(0, 3)
              const hiddenCount = timeReservations.length - 3
              const timePeopleCount = timeReservations.reduce((sum, res) => sum + res.peopleCount, 0)

              return (
                <div key={time} className="flex gap-4">
                  <div className="flex-shrink-0 w-20 pt-2">
                    <div className={`text-sm font-medium ${getTimeSlotColor(timeReservations)}`}>{time}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {timePeopleCount} pessoa{timePeopleCount !== 1 ? "s" : ""}
                    </div>
                  </div>

                  {/* Reservas */}
                  <div className="flex-1 space-y-3">
                    {visibleReservations.map((reservation) => (
                      <Card
                        key={reservation.id}
                        className={`p-4 transition-all duration-200 hover:shadow-md cursor-pointer border ${getStatusColor(reservation.status)}`}
                        onClick={() => handleReservationClick(reservation)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="font-semibold text-base">{reservation.customerName}</h4>
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-background/20 flex items-center gap-1">
                                <span>{getStatusIcon(reservation.status)}</span>
                                {getStatusLabel(reservation.status)}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div className="flex items-center gap-2 text-sm">
                                <Users className="h-4 w-4" />
                                <span>
                                  {reservation.peopleCount} pessoa{reservation.peopleCount !== 1 ? "s" : ""}
                                </span>
                              </div>

                              <div className="flex items-center gap-2 text-sm">
                                <Phone className="h-4 w-4" />
                                <span>{reservation.phone}</span>
                              </div>

                              {reservation.notes && (
                                <div className="flex items-center gap-2 text-sm col-span-2">
                                  <FileText className="h-4 w-4" />
                                  <span className="truncate">{reservation.notes}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}

                    {hiddenCount > 0 && (
                      <Button
                        variant="outline"
                        className="w-full h-12 text-sm bg-transparent hover:bg-accent"
                        onClick={() => handleShowAll(time)}
                      >
                        <Users className="h-4 w-4 mr-2" />
                        Ver todas (+{hiddenCount} reserva{hiddenCount !== 1 ? "s" : ""})
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Card>

      <Dialog open={showAllModal} onOpenChange={setShowAllModal}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Reservas das {selectedTime}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-4">
            {selectedTime &&
              reservationsByTime[selectedTime]?.map((reservation) => (
                <Card
                  key={reservation.id}
                  className={`p-4 cursor-pointer transition-all duration-200 hover:shadow-md ${getStatusColor(reservation.status)}`}
                  onClick={() => {
                    setShowAllModal(false)
                    handleReservationClick(reservation)
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-semibold text-base">{reservation.customerName}</h4>
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-background/20 flex items-center gap-1">
                          <span>{getStatusIcon(reservation.status)}</span>
                          {getStatusLabel(reservation.status)}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex items-center gap-2 text-sm">
                          <Users className="h-4 w-4" />
                          <span>
                            {reservation.peopleCount} pessoa{reservation.peopleCount !== 1 ? "s" : ""}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="h-4 w-4" />
                          <span>{reservation.phone}</span>
                        </div>

                        {reservation.notes && (
                          <div className="flex items-center gap-2 text-sm col-span-2">
                            <FileText className="h-4 w-4" />
                            <span>{reservation.notes}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
          </div>
        </DialogContent>
      </Dialog>

      <Sheet open={!!selectedReservation} onOpenChange={() => setSelectedReservation(null)}>
        <SheetContent className="w-[400px] sm:w-[540px]">
          {selectedReservation && (
            <>
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Detalhes da Reserva
                </SheetTitle>
              </SheetHeader>

              <div className="mt-6 space-y-6">
                {/* Status da reserva */}
                <div className={`p-4 rounded-lg ${getStatusColor(selectedReservation.status)}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{getStatusIcon(selectedReservation.status)}</span>
                    <span className="font-medium">{getStatusLabel(selectedReservation.status)}</span>
                  </div>
                  {selectedReservation.status === "pending" && (
                    <p className="text-sm opacity-90">Aguardando confirmação do cliente</p>
                  )}
                  {selectedReservation.status === "cancelled" && (
                    <p className="text-sm opacity-90">Reserva cancelada</p>
                  )}
                </div>

                {/* Informações do cliente */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg border-b pb-2">Informações do Cliente</h3>

                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Users className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{selectedReservation.customerName}</p>
                        <p className="text-sm text-muted-foreground">Nome do cliente</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Phone className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{selectedReservation.phone}</p>
                        <p className="text-sm text-muted-foreground">Telefone para contato</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <MapPin className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">
                          {selectedReservation.peopleCount} pessoa{selectedReservation.peopleCount !== 1 ? "s" : ""}
                        </p>
                        <p className="text-sm text-muted-foreground">Número de pessoas</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Detalhes da reserva */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg border-b pb-2">Detalhes da Reserva</h3>

                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Clock className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{selectedReservation.time}</p>
                        <p className="text-sm text-muted-foreground">Horário da reserva</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{formatDate(selectedReservation.date)}</p>
                        <p className="text-sm text-muted-foreground">Data da reserva</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Observações */}
                {selectedReservation.notes && (
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg border-b pb-2">Observações</h3>
                    <div className="flex items-start gap-3">
                      <FileText className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div>
                        <p className="text-sm leading-relaxed">{selectedReservation.notes}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Ações */}
                <div className="space-y-3 pt-4 border-t">
                  <Button className="w-full" variant="default">
                    <Phone className="h-4 w-4 mr-2" />
                    Ligar para Cliente
                  </Button>

                  {selectedReservation.status === "pending" && (
                    <div className="grid grid-cols-2 gap-2">
                      <Button variant="outline" className="bg-calendar-low text-calendar-low-foreground">
                        Confirmar
                      </Button>
                      <Button variant="outline" className="bg-calendar-high text-calendar-high-foreground">
                        Cancelar
                      </Button>
                    </div>
                  )}

                  <Button variant="outline" className="w-full bg-transparent">
                    <FileText className="h-4 w-4 mr-2" />
                    Editar Reserva
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  )
}
