import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { doctors } from '../data/mock'
import { createId } from '../lib/id'
import { readStorage, writeStorage } from '../lib/storage'
import type { Appointment, Doctor, Specialty } from '../types/models'
import { useAuth } from './auth'

const APPTS_KEY = 'hc_appointments_v1'

type AppointmentsState = { appointments: Appointment[] }

function todayIsoDate() {
  const d = new Date()
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function seedAppointments(patientId: string): Appointment[] {
  const base = todayIsoDate()
  const d1 = new Date(base + 'T00:00:00')
  const d2 = new Date(d1)
  d2.setDate(d2.getDate() + 6)
  const d3 = new Date(d1)
  d3.setDate(d3.getDate() + 13)
  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

  return [
    {
      id: 'apt_seed_1',
      patientId,
      doctorId: 'doc_gp_1',
      specialty: 'General Practice',
      date: fmt(d2),
      time: '10:30',
      status: 'Scheduled',
      reason: 'Annual wellness check',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'apt_seed_2',
      patientId,
      doctorId: 'doc_derm_1',
      specialty: 'Dermatology',
      date: fmt(d3),
      time: '14:00',
      status: 'Scheduled',
      reason: 'Skin consultation',
      createdAt: new Date().toISOString(),
    },
  ]
}

function loadInitial(patientId: string): AppointmentsState {
  const stored = readStorage<AppointmentsState>(APPTS_KEY)
  if (stored?.appointments?.length) return stored
  const seeded = seedAppointments(patientId)
  const next = { appointments: seeded }
  writeStorage<AppointmentsState>(APPTS_KEY, next)
  return next
}

interface AppointmentsContextValue {
  appointments: Appointment[]
  getDoctor: (doctorId: string) => Doctor | undefined
  getAppointmentsForPatient: (patientId: string) => Appointment[]
  getUpcomingForPatient: (patientId: string) => Appointment[]
  bookAppointment: (input: {
    specialty: Specialty
    doctorId: string
    date: string
    time: string
    reason?: string
  }) => Promise<Appointment>
}

const AppointmentsContext = createContext<AppointmentsContextValue | null>(null)

export function AppointmentsProvider({ children }: { children: React.ReactNode }) {
  const { patient } = useAuth()
  const patientId = patient?.id ?? 'pat_001'
  const [state, setState] = useState<AppointmentsState>(() => loadInitial(patientId))

  const persist = useCallback((next: AppointmentsState) => {
    setState(next)
    writeStorage<AppointmentsState>(APPTS_KEY, next)
  }, [])

  const getDoctor = useCallback((doctorId: string) => doctors.find((d) => d.id === doctorId), [])

  const getAppointmentsForPatient = useCallback(
    (pid: string) => state.appointments.filter((a) => a.patientId === pid),
    [state.appointments],
  )

  const getUpcomingForPatient = useCallback(
    (pid: string) => {
      const now = new Date()
      return getAppointmentsForPatient(pid)
        .filter((a) => a.status === 'Scheduled')
        .filter((a) => new Date(`${a.date}T${a.time}:00`) >= now)
        .sort((a, b) => Number(new Date(`${a.date}T${a.time}:00`)) - Number(new Date(`${b.date}T${b.time}:00`)))
    },
    [getAppointmentsForPatient],
  )

  const bookAppointment = useCallback(
    async (input: { specialty: Specialty; doctorId: string; date: string; time: string; reason?: string }) => {
      if (!patient) throw new Error('Not authenticated')
      await new Promise((r) => setTimeout(r, 900))
      const appointment: Appointment = {
        id: createId('apt'),
        patientId: patient.id,
        doctorId: input.doctorId,
        specialty: input.specialty,
        date: input.date,
        time: input.time,
        status: 'Scheduled',
        reason: input.reason?.trim() || undefined,
        createdAt: new Date().toISOString(),
      }
      persist({ appointments: [appointment, ...state.appointments] })
      return appointment
    },
    [patient, persist, state.appointments],
  )

  const value = useMemo<AppointmentsContextValue>(
    () => ({
      appointments: state.appointments,
      getDoctor,
      getAppointmentsForPatient,
      getUpcomingForPatient,
      bookAppointment,
    }),
    [state.appointments, getDoctor, getAppointmentsForPatient, getUpcomingForPatient, bookAppointment],
  )

  return <AppointmentsContext.Provider value={value}>{children}</AppointmentsContext.Provider>
}

export function useAppointments() {
  const ctx = useContext(AppointmentsContext)
  if (!ctx) throw new Error('useAppointments must be used within AppointmentsProvider')
  return ctx
}

