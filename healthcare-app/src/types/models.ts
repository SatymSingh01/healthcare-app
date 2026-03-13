export type Specialty =
  | 'Cardiology'
  | 'Dermatology'
  | 'Pediatrics'
  | 'Orthopedics'
  | 'General Practice'

export interface PatientProfile {
  id: string
  name: string
  email: string
  dob: string // ISO date (YYYY-MM-DD)
  bloodType: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-'
  allergies: string[]
  emergencyContact: {
    name: string
    relationship: string
    phone: string
  }
}

export interface Doctor {
  id: string
  name: string
  specialty: Specialty
  photoUrl: string
  location: string
  languages: string[]
  acceptingNewPatients: boolean
  availability: {
    daysOfWeek: Array<0 | 1 | 2 | 3 | 4 | 5 | 6>
    startHour: number // 0-23
    endHour: number // 0-23
  }
}

export interface Appointment {
  id: string
  patientId: string
  doctorId: string
  specialty: Specialty
  date: string // ISO date (YYYY-MM-DD)
  time: string // HH:mm (24-hour)
  status: 'Scheduled' | 'Completed' | 'Cancelled'
  reason?: string
  createdAt: string // ISO datetime
}

export interface MedicalRecord {
  id: string
  patientId: string
  date: string // ISO date (YYYY-MM-DD)
  doctorName: string
  specialty: Specialty
  diagnosis: string
  notes: string
  prescription: string[]
}

