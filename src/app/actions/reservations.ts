"use server";

import { prisma } from "@/lib/prisma";
import { calendar } from "@/lib/google";
import { v4 as uuidv4 } from 'uuid';

export async function getBookedSlots(monthStartStr: string, monthEndStr: string) {
  try {
    const start = new Date(monthStartStr);
    const end = new Date(monthEndStr);

    const reservations = await prisma.reservation.findMany({
      where: {
        date: {
          gte: start,
          lte: end,
        },
        status: "CONFIRMED"
      },
      select: {
        date: true,
      }
    });

    // Format them for the frontend
    return reservations.map(r => ({
      dateStr: r.date.toISOString().split('T')[0], // yyyy-MM-dd
      time: r.date.toISOString().split('T')[1].substring(0, 5) // HH:mm
    }));
  } catch (error) {
    console.error("Error fetching reservations:", error);
    return [];
  }
}

export async function createReservation(data: { dateStr: string; time: string; name: string; phone: string; email: string }) {
  try {
    // Combine date and time
    const dateTime = new Date(`${data.dateStr}T${data.time}:00.000Z`); // Storing as UTC for simplicity
    const endDateTime = new Date(dateTime.getTime() + 60 * 60 * 1000); // 1 hour duration

    let meetLink: string | null = null;

    // Only try to create Google Calendar event if we have credentials
    if (process.env.GOOGLE_REFRESH_TOKEN) {
      try {
        const event = await calendar.events.insert({
          calendarId: 'primary',
          conferenceDataVersion: 1, // Needed to generate Meet link
          requestBody: {
            summary: `Cita de Consultoría con ${data.name}`,
            description: `Cliente: ${data.name}\nCelular: ${data.phone}\nCorreo: ${data.email}`,
            start: {
              dateTime: dateTime.toISOString(),
            },
            end: {
              dateTime: endDateTime.toISOString(),
            },
            attendees: [
              { email: data.email }
            ],
            conferenceData: {
              createRequest: {
                requestId: uuidv4(), // Random unique string
                conferenceSolutionKey: {
                  type: 'hangoutsMeet'
                }
              }
            }
          }
        });

        if (event.data.hangoutLink) {
          meetLink = event.data.hangoutLink;
        }
      } catch (googleError) {
        console.error("Error creating Google Calendar event:", googleError);
        // We will continue creating the reservation in DB even if Google Calendar fails
      }
    }

    const newReservation = await prisma.reservation.create({
      data: {
        date: dateTime,
        name: data.name,
        phone: data.phone,
        email: data.email,
        meetLink: meetLink,
        status: "CONFIRMED"
      }
    });

    return { success: true, reservation: newReservation };
  } catch (error) {
    console.error("Error creating reservation:", error);
    return { success: false, error: "No se pudo crear la reserva." };
  }
}
