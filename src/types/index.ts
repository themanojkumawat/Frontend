export interface User {
  id: number
  name: string
  email: string
  mobile_number?: string
  role: string
}

export interface Student {
  id: number
  name: string
  roll_number: number
  class_name: string
  subject: string
}

export interface Log {
  id: number
  level: string
  message: string
  endpoint: string
  method: string
  status_code: number | null
  user_id: number | null
  ip_address: string | null
  duration_ms: number | null
  created_at: string
}

export interface DashboardStats {
  status: boolean
  total_users: number
  total_students: number
  total_logs: number
}

export interface LoginResponse {
  status: boolean
  token: string
  message: string
}
