"use client";

import { useState } from "react";
import { ChevronLeft, Search, CalendarX, AlertTriangle } from "lucide-react";
import Link from "next/link";

export default function ManagePage() {
  const [phone, setPhone] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [reservation, setReservation] = useState<{ date: string; time: string; service: string } | null>(null);
  const [error, setError] = useState(false);

  const handleSearch = () => {
    setIsSearching(true);
    setError(false);
    
    // Simulate API call
    setTimeout(() => {
      setIsSearching(false);
      if (phone.includes("000")) {
        setReservation({
          date: "Jueves, 25 Octubre",
          time: "14:00",
          service: "Consultoría Especializada"
        });
      } else {
        setError(true);
      }
    }, 1500);
  };

  const handleCancel = () => {
    if (window.confirm("¿Estás seguro de que deseas cancelar esta reserva?")) {
      alert("Reserva cancelada exitosamente.");
      setReservation(null);
      setPhone("");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center p-4 sm:p-8 font-sans text-white relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
         <div className="absolute top-[20%] left-[30%] w-[600px] h-[600px] bg-sky-600/20 rounded-full mix-blend-multiply filter blur-[120px] animate-pulse"></div>
      </div>

      <div className="w-full max-w-md mt-10">
        <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-8">
          <ChevronLeft className="w-5 h-5" />
          <span>Volver</span>
        </Link>

        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-6 sm:p-10 shadow-2xl relative overflow-hidden">
          
          <h1 className="text-2xl font-bold mb-2">Gestionar Reserva</h1>
          <p className="text-slate-400 text-sm mb-8">Ingresa tu número de teléfono para ver o cancelar tu cita actual.</p>

          {!reservation ? (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Número de Teléfono</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-slate-500" />
                  </div>
                  <input 
                    type="tel" 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all"
                    placeholder="Ej. +57 300 000 0000"
                  />
                </div>
                {error && (
                  <p className="flex items-center gap-2 text-red-400 text-sm mt-3 bg-red-500/10 p-3 rounded-lg border border-red-500/20">
                    <AlertTriangle className="w-4 h-4" />
                    No se encontró ninguna reserva con este número. (Prueba incluyendo '000')
                  </p>
                )}
              </div>

              <button 
                onClick={handleSearch}
                disabled={!phone || isSearching}
                className="w-full py-4 rounded-xl font-bold bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow-lg shadow-sky-500/20 hover:from-sky-400 hover:to-indigo-400 disabled:opacity-50 transition-all flex justify-center items-center gap-2"
              >
                {isSearching ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  "Buscar Reserva"
                )}
              </button>
            </div>
          ) : (
            <div className="animate-in fade-in zoom-in-95 duration-500">
              <div className="bg-slate-900/50 border border-white/10 rounded-2xl p-6 mb-6">
                <div className="flex justify-between items-start mb-4">
                  <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-semibold">
                    Confirmada
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{reservation.service}</h3>
                <div className="space-y-1 text-slate-300">
                  <p>🗓 {reservation.date}</p>
                  <p>⏰ {reservation.time}</p>
                </div>
              </div>

              <button 
                onClick={handleCancel}
                className="w-full py-4 rounded-xl font-bold bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors flex justify-center items-center gap-2"
              >
                <CalendarX className="w-5 h-5" />
                Cancelar Reserva
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
