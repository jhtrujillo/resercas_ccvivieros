"use client";

import { useState, useEffect } from "react";
import { 
  ChevronLeft, 
  ChevronRight, 
  Clock,
  Video,
  User,
  Phone,
  Mail,
  ArrowLeft,
  CheckCircle2
} from "lucide-react";
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval,
  startOfWeek,
  endOfWeek,
  isSameMonth,
  isSameDay,
  isToday,
  isBefore,
  startOfDay
} from "date-fns";
import { es } from "date-fns/locale";
import { getBookedSlots, createReservation } from "@/app/actions/reservations";

interface BookedSlot {
  dateStr: string;
  time: string;
}

export default function CalendarApp() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [step, setStep] = useState<"calendar" | "form" | "success">("calendar");
  const [formData, setFormData] = useState({ name: "", phone: "", email: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [meetLink, setMeetLink] = useState<string | null>(null);

  const [bookedSlots, setBookedSlots] = useState<BookedSlot[]>([]);

  // Fetch booked slots when month changes
  useEffect(() => {
    const fetchSlots = async () => {
      const monthStart = startOfMonth(currentMonth);
      const monthEnd = endOfMonth(currentMonth);
      const slots = await getBookedSlots(
        monthStart.toISOString(),
        monthEnd.toISOString()
      );
      setBookedSlots(slots);
    };
    fetchSlots();
  }, [currentMonth]);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const getAllHoursStatus = (date: Date) => {
    const allHours = ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00"];
    const dateStr = format(date, "yyyy-MM-dd");
    return allHours.map(hour => ({
      time: hour,
      isAvailable: !bookedSlots.some(slot => slot.dateStr === dateStr && slot.time === hour)
    }));
  };

  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const handleDateClick = (day: Date) => {
    if (isBefore(day, startOfDay(new Date()))) return;
    setSelectedDate(day);
    setSelectedTime(null);
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setStep("form");
  };

  const handleBackToCalendar = () => {
    setStep("calendar");
    setSelectedTime(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !selectedTime) return;

    setIsLoading(true);
    
    const response = await createReservation({
      dateStr: format(selectedDate, "yyyy-MM-dd"),
      time: selectedTime,
      name: formData.name,
      phone: formData.phone,
      email: formData.email
    });

    if (response.success) {
      if (response.reservation && response.reservation.meetLink) {
        setMeetLink(response.reservation.meetLink);
      }
      setBookedSlots(prev => [...prev, { dateStr: format(selectedDate, "yyyy-MM-dd"), time: selectedTime }]);
      setStep("success");
    } else {
      alert(response.error);
    }
    
    setIsLoading(false);
  };

  const resetFlow = () => {
    setSelectedDate(null);
    setSelectedTime(null);
    setMeetLink(null);
    setStep("calendar");
    setFormData({ name: "", phone: "", email: "" });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-8 font-sans text-slate-900">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-5xl overflow-hidden flex flex-col md:flex-row min-h-[600px]">
        
        <div className="w-full md:w-1/3 bg-slate-50 p-8 border-r border-slate-200 flex flex-col">
          <div className="mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mb-4 shadow-md">
              A
            </div>
            <p className="text-slate-500 font-medium mb-1">Administrador</p>
            <h1 className="text-2xl font-bold text-slate-800 mb-4">Consultoría Profesional</h1>
            
            <div className="flex items-center gap-3 text-slate-600 mb-3 font-medium">
              <Clock className="w-5 h-5 text-slate-400" />
              <span>1 hora</span>
            </div>
            <div className="flex items-center gap-3 text-slate-600 font-medium">
              <Video className="w-5 h-5 text-slate-400" />
              <span>Videollamada</span>
            </div>
          </div>

          <div className="mt-auto">
            <p className="text-sm text-slate-500 leading-relaxed">
              Reserva tu espacio. Selecciona una fecha y hora disponible para continuar con tu agendamiento.
            </p>
          </div>
        </div>

        <div className="w-full md:w-2/3 bg-white p-8">
          
          {step === "calendar" && (
            <div className="animate-in fade-in duration-300">
              <h2 className="text-xl font-bold text-slate-800 mb-6">Selecciona una Fecha y Hora</h2>
              
              <div className="flex flex-col lg:flex-row gap-8">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-medium text-lg capitalize text-slate-800">
                      {format(currentMonth, "MMMM yyyy", { locale: es })}
                    </h3>
                    <div className="flex gap-2">
                      <button onClick={handlePrevMonth} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-blue-600 bg-blue-50">
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button onClick={handleNextMonth} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-blue-600 bg-blue-50">
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 mb-2">
                    {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map(day => (
                      <div key={day} className="text-center text-xs font-bold text-slate-400 uppercase tracking-wider py-2">
                        {day}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-y-2 gap-x-2">
                    {calendarDays.map((day, i) => {
                      const isPast = isBefore(day, startOfDay(new Date()));
                      const isCurrentMonth = isSameMonth(day, currentMonth);
                      const isSelected = selectedDate && isSameDay(day, selectedDate);
                      const isTodayDate = isToday(day);

                      let buttonClasses = "h-12 w-full rounded-full flex items-center justify-center text-sm font-medium transition-all duration-200 mx-auto max-w-[48px] ";
                      
                      if (!isCurrentMonth) {
                        buttonClasses += "text-transparent pointer-events-none ";
                      } else if (isPast) {
                        buttonClasses += "text-slate-300 cursor-not-allowed ";
                      } else if (isSelected) {
                        buttonClasses += "bg-blue-600 text-white shadow-md shadow-blue-200 font-bold scale-105 ";
                      } else {
                        buttonClasses += "text-blue-600 hover:bg-blue-50 cursor-pointer ";
                        if (isTodayDate) buttonClasses += "bg-slate-100 ";
                      }

                      return (
                        <button 
                          key={i} 
                          onClick={() => handleDateClick(day)}
                          disabled={isPast || !isCurrentMonth}
                          className={buttonClasses}
                        >
                          {format(day, "d")}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {selectedDate && (
                  <div className="w-full lg:w-48 animate-in slide-in-from-right-4 duration-300">
                    <div className="text-center mb-4 pb-2 border-b border-slate-100">
                      <p className="text-sm font-medium text-slate-500 capitalize">
                        {format(selectedDate, "EEEE, d MMM", { locale: es })}
                      </p>
                    </div>
                    
                    <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2 scrollbar-thin">
                      {getAllHoursStatus(selectedDate).map(({ time, isAvailable }) => (
                        <button
                          key={time}
                          onClick={() => isAvailable && handleTimeSelect(time)}
                          disabled={!isAvailable}
                          className={`w-full py-3 px-4 border font-bold rounded-lg transition-all text-center flex justify-center items-center gap-2 ${
                            isAvailable 
                              ? "border-blue-200 text-blue-700 hover:border-blue-600 hover:bg-blue-50 cursor-pointer" 
                              : "border-slate-200 text-slate-400 bg-slate-50 cursor-not-allowed"
                          }`}
                        >
                          <span>{time}</span>
                          {!isAvailable && <span className="text-xs font-normal bg-slate-200 px-2 py-0.5 rounded-full text-slate-500">Reservado</span>}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {step === "form" && selectedDate && selectedTime && (
            <div className="animate-in slide-in-from-right-8 duration-300 max-w-md">
              <button 
                onClick={handleBackToCalendar}
                className="flex items-center gap-2 text-blue-600 font-medium hover:text-blue-800 transition-colors mb-8 -ml-2 p-2 rounded-lg hover:bg-blue-50 w-fit"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Volver al calendario</span>
              </button>

              <h2 className="text-2xl font-bold text-slate-800 mb-6">Confirma tu Reserva</h2>
              
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-8">
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-slate-800 capitalize">
                      {format(selectedDate, "EEEE, d 'de' MMMM, yyyy", { locale: es })}
                    </p>
                    <p className="text-blue-700 font-medium">{selectedTime} - {parseInt(selectedTime) + 1}:00</p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Nombre Completo *</label>
                  <div className="relative">
                    <User className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input 
                      type="text" 
                      required
                      placeholder="Ej. Juan Pérez" 
                      className="w-full pl-10 pr-4 py-3 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow text-slate-800"
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Número de Celular *</label>
                  <div className="relative">
                    <Phone className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input 
                      type="tel" 
                      required
                      placeholder="Ej. 300 123 4567" 
                      className="w-full pl-10 pr-4 py-3 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow text-slate-800"
                      value={formData.phone}
                      onChange={e => setFormData({...formData, phone: e.target.value})}
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Correo Electrónico *</label>
                  <div className="relative">
                    <Mail className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input 
                      type="email" 
                      required
                      placeholder="Ej. correo@ejemplo.com" 
                      className="w-full pl-10 pr-4 py-3 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow text-slate-800"
                      value={formData.email}
                      onChange={e => setFormData({...formData, email: e.target.value})}
                    />
                  </div>
                </div>

                <div className="pt-6">
                  <button 
                    type="submit" 
                    disabled={!formData.name || !formData.phone || !formData.email || isLoading}
                    className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-lg transition-all shadow-lg shadow-blue-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none flex justify-center items-center gap-2"
                  >
                    {isLoading ? "Procesando..." : "Confirmar Reserva"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {step === "success" && selectedDate && selectedTime && (
            <div className="animate-in zoom-in-95 duration-500 flex flex-col items-center justify-center h-full text-center py-10">
              <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-3xl font-bold text-slate-800 mb-4">¡Reserva Confirmada!</h2>
              <p className="text-slate-600 mb-8 max-w-md">
                Has agendado exitosamente tu cita con Administrador. 
              </p>
              
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 w-full max-w-sm mb-8 text-left shadow-sm">
                <p className="text-sm font-medium text-slate-500 mb-1">Detalles de la cita:</p>
                <p className="font-bold text-slate-800 capitalize text-lg">
                  {format(selectedDate, "EEEE, d 'de' MMMM", { locale: es })}
                </p>
                <p className="font-bold text-blue-600 text-lg">{selectedTime}</p>
                
                {meetLink && (
                  <div className="mt-4 pt-4 border-t border-slate-200">
                    <p className="text-sm font-medium text-slate-500 mb-2">Videollamada:</p>
                    <a 
                      href={meetLink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-blue-600 font-medium hover:text-blue-800 transition-colors break-all bg-blue-50 p-3 rounded-lg border border-blue-100"
                    >
                      <Video className="w-5 h-5 flex-shrink-0" />
                      Unirse a Google Meet
                    </a>
                  </div>
                )}
              </div>

              <button 
                onClick={resetFlow}
                className="px-8 py-3 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl font-bold transition-colors shadow-sm"
              >
                Programar otra cita
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
