export interface DailyHeartRate {
  date: string
  resting: number | null
  avg: number
  min: number
  max: number
  samples: number
}

export interface DailyHRV {
  date: string
  avg: number
  samples: number
}

export interface DailySleep {
  date: string
  totalHours: number
  deepHours: number
  remHours: number
  coreHours: number
  bedtime: string | null
  wakeTime: string | null
}

export interface DailySteps {
  date: string
  steps: number
  distance: number
}

export interface DailyActivity {
  date: string
  activeCalories: number    // Active energy burned (kcal)
  basalCalories: number     // Basal energy burned (kcal)
  exerciseMinutes: number   // Apple Exercise Time (minutes)
}

export interface DailyBloodOxygen {
  date: string
  avg: number       // Average SpO2 percentage
  min: number       // Min SpO2 percentage
  samples: number
}

export interface DailyVO2Max {
  date: string
  value: number     // mL/kg/min
}

export interface HealthData {
  heartRate: DailyHeartRate[]
  hrv: DailyHRV[]
  sleep: DailySleep[]
  steps: DailySteps[]
  activity: DailyActivity[]
  bloodOxygen: DailyBloodOxygen[]
  vo2Max: DailyVO2Max[]
  totalRecords: number
  dateRange: { start: string; end: string } | null
  parsedAt: string
}

export interface ParseProgress {
  stage: string
  current: number
  total: number
}

export type Period = '7d' | '30d' | '90d' | 'all'
