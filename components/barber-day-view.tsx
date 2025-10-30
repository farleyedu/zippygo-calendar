"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { ArrowLeft, Clock, Phone, FileText, Calendar, Scissors, User } from "lucide-react"
import type { BarberReservation, Barber } from "./calendar-view"

interface BarberDayViewProps {
  reservations: BarberReservation[]
  barbers: Barber[]
  selectedDate: string
  onBackToMonth: () => void
}

export function BarberDayView({ reservations, barbers, selectedDate, onBackToMonth }: BarberDayViewProps) {
  const [selectedBarber, setSelectedBarber] = useState<string | null>(null)
  const [selectedReservation, setSelectedReservation] = useState<BarberReservation | null>(null)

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

  // Filtrar por barbeiro se selecionado
  const filteredReservations = selectedBarber
    ? dayReservations.filter((res) => res.barberId === selectedBarber)
    : dayReservations

  // Agrupar reservas por horário
  const reservationsByTime = filteredReservations.reduce(
    (acc, reservation) => {
      if (!acc[reservation.time]) {
        acc[reservation.time] = []
      }
      acc[reservation.time].push(reservation)
      return acc
    },
    {} as Record<string, BarberReservation[]>,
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

  const getTimeSlotColor = (reservations: BarberReservation[]) => {
    const totalAppointments = reservations.length
    if (totalAppointments <= 2) return "text-green-600"
    if (totalAppointments <= 3) return "text-yellow-600"
    return "text-red-600"
  }

  const handleReservationClick = (reservation: BarberReservation) => {
    setSelectedReservation(reservation)
  }

  const getBarberName = (barberId: string) => {
    return barbers.find((b) => b.id === barberId)?.name || "Barbeiro"
  }

  const totalAppointments = filteredReservations.length
  const confirmedAppointments = filteredReservations.filter((res) => res.status === "confirmed").length
  const cancelledAppointments = filteredReservations.filter((res) => res.status === "cancelled").length

  return (
    <>
      <Card className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={onBackToMonth} className="h-9 w-9 p-0 bg-transparent">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h2 className="text-2xl font-bold text-foreground capitalize">{formatDate(selectedDate)}</h2>
              <p className="text-sm text-muted-foreground mt-1">
                {selectedBarber ? `Agenda de ${getBarberName(selectedBarber)}` : "Visão geral - Todos os profissionais"}
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="text-center">
              <div className="text-lg font-bold text-green-600">{confirmedAppointments}</div>
              <div className="text-xs text-muted-foreground">Confirmados</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-red-600">{cancelledAppointments}</div>
              <div className="text-xs text-muted-foreground">Cancelados</div>
            </div>
          </div>
        </div>

        {/* Lista de cabeleireiros */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-muted-foreground mb-3">Profissionais</h3>
          <div className="flex gap-3 flex-wrap">
            <Button
              variant={selectedBarber === null ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedBarber(null)}
              className="flex items-center gap-2"
            >
              <User className="h-4 w-4" />
              Todos
            </Button>
            {barbers.map((barber) => (
              <Button
                key={barber.id}
                variant={selectedBarber === barber.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedBarber(barber.id)}
                className="flex items-center gap-2"
              >
                <img
                  src={barber.avatar || "/placeholder.svg"}
                  alt={barber.name}
                  className="h-5 w-5 rounded-full object-cover"
                />
                {barber.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Timeline de agendamentos */}
        {timeSlots.length === 0 ? (
          <div className="text-center py-12">
            <Scissors className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">
              {selectedBarber ? "Nenhum agendamento para este profissional" : "Nenhum agendamento para este dia"}
            </h3>
            <p className="text-muted-foreground">Os agendamentos aparecerão aqui quando forem criados.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {timeSlots.map((time) => {
              const timeReservations = reservationsByTime[time]

              return (
                <div key={time} className="flex gap-4">
                  <div className="flex-shrink-0 w-20 pt-2">
                    <div className={`text-sm font-medium ${getTimeSlotColor(timeReservations)}`}>{time}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {timeReservations.length} agendamento{timeReservations.length !== 1 ? "s" : ""}
                    </div>
                  </div>

                  {/* Agendamentos */}
                  <div className="flex-1 space-y-3">
                    {timeReservations.map((reservation) => (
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
                                <Scissors className="h-4 w-4" />
                                <span>{reservation.service}</span>
                              </div>

                              <div className="flex items-center gap-2 text-sm">
                                <Phone className="h-4 w-4" />
                                <span>{reservation.phone}</span>
                              </div>

                              {!selectedBarber && (
                                <div className="flex items-center gap-2 text-sm">
                                  <User className="h-4 w-4" />
                                  <span>{getBarberName(reservation.barberId)}</span>
                                </div>
                              )}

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
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Card>

      {/* Drawer de detalhes */}
      <Sheet open={!!selectedReservation} onOpenChange={() => setSelectedReservation(null)}>
        <SheetContent className="w-[400px] sm:w-[540px]">
          {selectedReservation && (
            <>
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <Scissors className="h-5 w-5" />
                  Detalhes do Agendamento
                </SheetTitle>
              </SheetHeader>

              <div className="mt-6 space-y-6">
                {/* Status */}
                <div className={`p-4 rounded-lg ${getStatusColor(selectedReservation.status)}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{getStatusIcon(selectedReservation.status)}</span>
                    <span className="font-medium">{getStatusLabel(selectedReservation.status)}</span>
                  </div>
                </div>

                {/* Informações do cliente */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg border-b pb-2">Informações do Cliente</h3>

                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <User className="h-5 w-5 text-muted-foreground" />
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
                  </div>
                </div>

                {/* Detalhes do serviço */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg border-b pb-2">Detalhes do Serviço</h3>

                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Scissors className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{selectedReservation.service}</p>
                        <p className="text-sm text-muted-foreground">Serviço solicitado</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Clock className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{selectedReservation.time}</p>
                        <p className="text-sm text-muted-foreground">Horário do agendamento</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <User className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{getBarberName(selectedReservation.barberId)}</p>
                        <p className="text-sm text-muted-foreground">Profissional responsável</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">{formatDate(selectedReservation.date)}</p>
                        <p className="text-sm text-muted-foreground">Data do agendamento</p>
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

                  {selectedReservation.status === "confirmed" && (
                    <Button variant="outline" className="w-full bg-red-50 text-red-600 border-red-200">
                      Cancelar Agendamento
                    </Button>
                  )}

                  <Button variant="outline" className="w-full bg-transparent">
                    <FileText className="h-4 w-4 mr-2" />
                    Editar Agendamento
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
