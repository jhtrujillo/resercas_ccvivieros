"use client";

import { useState } from "react";
import { ChevronLeft, Calendar as CalendarIcon, Clock, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function BookPage() {
  const [step, setStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState<number | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "" });

  // Generate some dummy dates for the next 7 days
  const today = new Date();
  const availableDates = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date();
    d.setDate(today.getDate() + i + 1);
    return d;
  });

  const availableTimes = ["09:00", "10:00", "11:30", "14:00", "15:30", "17:00"];

  const handleNext = () => {
    if (step === 1 && selectedDate && selectedTime) setStep(2);
    else if (step === 2 && formData.name && formData.phone) setStep(3); // Mock submission
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center p-4 sm:p-8 font-sans text-white relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
         <div className="absolute top-[10%] left-[-20%] w-[500px] h-[500px] bg-purple-600/30 rounded-full mix-blend-multiply filter blur-[100px]"></div>
         <div className="absolute bottom-[-10%] right-[-20%] w-[500px] h-[500px] bg-pink-600/30 rounded-full mix-blend-multiply filter blur-[100px]"></div>
      </div>

      <div className="w-full max-w-2xl mt-4">
        <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-8">
          <ChevronLeft className="w-5 h-5" />
          <span>Volver</span>
        </Link>

        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-6 sm:p-10 shadow-2xl relative overflow-hidden">
          
          {/* Progress Bar */}
          <div className="flex items-center justify-between mb-10 relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-white/10 rounded-full -z-10">
              <div 
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500"
                style={{ width: step === 1 ? '33%' : step === 2 ? '66%' : '100%' }}
              ></div>
            </div>
            {[1, 2, 3].map((num) => (
              <div 
                key={num} 
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-500 shadow-lg ${
                  step >= num ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-purple-500/50' : 'bg-slate-800 text-slate-400 border border-white/10'
                }`}
              >
                {step > num ? <CheckCircle2 className="w-5 h-5" /> : num}
              </div>
            ))}
          </div>

          {/* STEP 1: Date & Time */}
          {step === 1 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-2xl font-bold mb-2">Selecciona Fecha y Hora</h2>
              <p className="text-slate-400 text-sm mb-8">Elige el momento que mejor se adapte a ti.</p>

              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-4 text-purple-300">
                    <CalendarIcon className="w-5 h-5" />
                    <h3 className="font-medium">Fechas Disponibles</h3>
                  </div>
                  <div className="flex overflow-x-auto pb-4 gap-3 snap-x scrollbar-hide" style={{ scrollbarWidth: 'none' }}>
                    {availableDates.map((date, i) => {
                      const isSelected = selectedDate === date.getTime();
                      return (
                        <button 
                          key={i}
                          onClick={() => setSelectedDate(date.getTime())}
                          className={`flex-shrink-0 w-20 h-24 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all snap-center border ${
                            isSelected 
                              ? 'bg-purple-500/20 border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.4)]' 
                              : 'bg-white/5 border-white/10 hover:bg-white/10'
                          }`}
                        >
                          <span className={`text-xs uppercase font-medium ${isSelected ? 'text-purple-300' : 'text-slate-400'}`}>
                            {date.toLocaleDateString('es-ES', { weekday: 'short' })}
                          </span>
                          <span className={`text-2xl font-bold ${isSelected ? 'text-white' : 'text-slate-200'}`}>
                            {date.getDate()}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {selectedDate && (
                  <div className="animate-in fade-in zoom-in-95 duration-300">
                    <div className="flex items-center gap-2 mb-4 text-pink-300">
                      <Clock className="w-5 h-5" />
                      <h3 className="font-medium">Horas Disponibles</h3>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {availableTimes.map((time, i) => (
                        <button
                          key={i}
                          onClick={() => setSelectedTime(time)}
                          className={`py-3 rounded-xl text-sm font-semibold transition-all border ${
                            selectedTime === time
                              ? 'bg-gradient-to-r from-pink-500 to-purple-500 border-transparent shadow-lg text-white'
                              : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button 
                onClick={handleNext}
                disabled={!selectedDate || !selectedTime}
                className="w-full mt-10 py-4 rounded-xl font-bold bg-white text-slate-900 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-200 transition-colors"
              >
                Continuar
              </button>
            </div>
          )}

          {/* STEP 2: Details Form */}
          {step === 2 && (
            <div className="animate-in fade-in slide-in-from-right-8 duration-500">
              <h2 className="text-2xl font-bold mb-2">Tus Datos</h2>
              <p className="text-slate-400 text-sm mb-8">Necesitamos tu información para confirmar la reserva.</p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Nombre Completo</label>
                  <input 
                    type="text" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    placeholder="Ej. Juan Pérez"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Correo Electrónico</label>
                  <input 
                    type="email" 
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    placeholder="tucorreo@ejemplo.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Teléfono (WhatsApp)</label>
                  <input 
                    type="tel" 
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    placeholder="+57 300 000 0000"
                  />
                </div>
              </div>

              <div className="flex gap-4 mt-10">
                <button 
                  onClick={() => setStep(1)}
                  className="w-1/3 py-4 rounded-xl font-bold bg-white/10 text-white hover:bg-white/20 transition-colors"
                >
                  Atrás
                </button>
                <button 
                  onClick={handleNext}
                  disabled={!formData.name || !formData.phone}
                  className="w-2/3 py-4 rounded-xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg hover:from-purple-400 hover:to-pink-400 disabled:opacity-50 transition-all"
                >
                  Confirmar Reserva
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Success */}
          {step === 3 && (
            <div className="text-center animate-in zoom-in-95 duration-500 py-10">
              <div className="w-20 h-20 mx-auto bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mb-6 border border-green-500/50">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-3xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-emerald-600">¡Reserva Confirmada!</h2>
              <p className="text-slate-300 mb-8 max-w-sm mx-auto">
                Hemos enviado un mensaje de WhatsApp y un correo con los detalles de tu cita. 
              </p>
              
              <div className="bg-white/5 rounded-2xl p-6 text-left mb-8 border border-white/10">
                <p className="text-sm text-slate-400 mb-1">Tu cita está programada para:</p>
                <p className="text-lg font-bold text-white">{selectedDate && new Date(selectedDate).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })} a las {selectedTime}</p>
                
                <div className="mt-4 pt-4 border-t border-white/10">
                  <p className="text-sm text-slate-400">Podrás modificar tu reserva usando tu número:</p>
                  <p className="font-mono text-purple-300 font-bold mt-1">{formData.phone}</p>
                </div>
              </div>

              <Link href="/" className="inline-block px-8 py-4 rounded-xl font-bold bg-white/10 text-white hover:bg-white/20 transition-colors">
                Volver al Inicio
              </Link>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
