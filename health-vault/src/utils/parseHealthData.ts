import type { HealthData, DailyHeartRate, DailyHRV, DailySleep, DailySteps, DailyActivity, DailyBloodOxygen, DailyVO2Max, ParseProgress } from '../types'

// Apple Health type identifiers
const HR_TYPE = 'HKQuantityTypeIdentifierHeartRate'
const RESTING_HR_TYPE = 'HKQuantityTypeIdentifierRestingHeartRate'
const HRV_TYPE = 'HKQuantityTypeIdentifierHeartRateVariabilitySDNN'
const SLEEP_ANALYSIS_TYPE = 'HKCategoryTypeIdentifierSleepAnalysis'
const STEP_COUNT_TYPE = 'HKQuantityTypeIdentifierStepCount'
const DISTANCE_WALKING_TYPE = 'HKQuantityTypeIdentifierDistanceWalkingRunning'
const ACTIVE_ENERGY_TYPE = 'HKQuantityTypeIdentifierActiveEnergyBurned'
const BASAL_ENERGY_TYPE = 'HKQuantityTypeIdentifierBasalEnergyBurned'
const EXERCISE_TIME_TYPE = 'HKQuantityTypeIdentifierAppleExerciseTime'
const BLOOD_OXYGEN_TYPE = 'HKQuantityTypeIdentifierOxygenSaturation'
const VO2MAX_TYPE = 'HKQuantityTypeIdentifierVO2Max'

const SLEEP_CORE = 'HKCategoryValueSleepAnalysisAsleepCore'
const SLEEP_DEEP = 'HKCategoryValueSleepAnalysisAsleepDeep'
const SLEEP_REM = 'HKCategoryValueSleepAnalysisAsleepREM'
const SLEEP_IN_BED = 'HKCategoryValueSleepAnalysisInBed'
const SLEEP_AWAKE = 'HKCategoryValueSleepAnalysisAwake'

interface RawRecord {
  type: string
  startDate: string
  endDate: string
  value?: number
  valueStr?: string  // keep original string value for sleep analysis
  sourceName?: string // device/app source name for deduplication
}

function extractAttr(attrs: string, name: string): string | null {
  const m = attrs.match(new RegExp(`${name}="([^"]*)"`))
  return m ? m[1] : null
}

function parseXmlString(xml: string): { records: RawRecord[]; total: number } {
  const records: RawRecord[] = []
  const relevantTypes = new Set([
    HR_TYPE, RESTING_HR_TYPE, HRV_TYPE,
    SLEEP_ANALYSIS_TYPE, STEP_COUNT_TYPE, DISTANCE_WALKING_TYPE,
    ACTIVE_ENERGY_TYPE, BASAL_ENERGY_TYPE, EXERCISE_TIME_TYPE,
    BLOOD_OXYGEN_TYPE, VO2MAX_TYPE,
  ])

  // Match both self-closing <Record .../> and open <Record ...> tags
  const recordRegex = /<Record\s+([^>]+?)(?:\/>|>)/g
  let match: RegExpExecArray | null
  let count = 0

  while ((match = recordRegex.exec(xml)) !== null) {
    count++
    const attrs = match[1]
    const type = extractAttr(attrs, 'type')
    if (!type || !relevantTypes.has(type)) continue

    const startDate = extractAttr(attrs, 'startDate')
    const endDate = extractAttr(attrs, 'endDate')
    if (!startDate) continue

    const rawValue = extractAttr(attrs, 'value')
    const numValue = rawValue ? parseFloat(rawValue) : NaN
    const sourceName = extractAttr(attrs, 'sourceName') || ''
    records.push({
      type,
      startDate,
      endDate: endDate || startDate,
      value: !isNaN(numValue) ? numValue : undefined,
      valueStr: rawValue || undefined,
      sourceName,
    })
  }
  return { records, total: count }
}

function toDateStr(isoStr: string): string {
  return isoStr.slice(0, 10)
}

function toHourMinute(isoStr: string): string {
  const parts = isoStr.match(/(\d{2}):(\d{2})/)
  return parts ? `${parts[1]}:${parts[2]}` : ''
}

function aggregateHeartRate(records: RawRecord[]): Map<string, DailyHeartRate> {
  const map = new Map<string, { vals: number[]; restings: number[] }>()

  for (const r of records) {
    if (r.value == null) continue
    const d = toDateStr(r.startDate)
    if (!map.has(d)) map.set(d, { vals: [], restings: [] })
    const entry = map.get(d)!
    if (r.type === HR_TYPE) entry.vals.push(r.value)
    if (r.type === RESTING_HR_TYPE) entry.restings.push(r.value)
  }

  const result = new Map<string, DailyHeartRate>()
  for (const [date, data] of map) {
    if (data.vals.length === 0 && data.restings.length === 0) continue
    const avg = data.vals.length > 0
      ? Math.round(data.vals.reduce((a, b) => a + b, 0) / data.vals.length)
      : (data.restings[0] || 0)
    result.set(date, {
      date,
      resting: data.restings.length > 0 ? Math.round(data.restings.reduce((a, b) => a + b, 0) / data.restings.length) : null,
      avg,
      min: data.vals.length > 0 ? Math.round(Math.min(...data.vals)) : avg,
      max: data.vals.length > 0 ? Math.round(Math.max(...data.vals)) : avg,
      samples: data.vals.length,
    })
  }
  return result
}

function aggregateHRV(records: RawRecord[]): Map<string, DailyHRV> {
  const map = new Map<string, number[]>()
  for (const r of records) {
    if (r.type !== HRV_TYPE || r.value == null) continue
    const d = toDateStr(r.startDate)
    if (!map.has(d)) map.set(d, [])
    map.get(d)!.push(r.value)
  }

  const result = new Map<string, DailyHRV>()
  for (const [date, vals] of map) {
    if (vals.length === 0) continue
    result.set(date, {
      date,
      avg: Math.round(vals.reduce((a, b) => a + b, 0) / vals.length),
      samples: vals.length,
    })
  }
  return result
}

function aggregateSleep(records: RawRecord[]): Map<string, DailySleep> {
  const map = new Map<string, { segments: { start: string; end: string; value: string }[] }>()

  for (const r of records) {
    if (r.type !== SLEEP_ANALYSIS_TYPE) continue
    // Use the original string value for sleep category matching
    const value = r.valueStr || ''
    if (value === SLEEP_AWAKE) continue

    const startHour = parseInt(r.startDate.slice(11, 13))
    let dateKey = toDateStr(r.startDate)
    if (startHour < 18) {
      const d = new Date(r.startDate)
      d.setDate(d.getDate() - 1)
      dateKey = d.toISOString().slice(0, 10)
    }

    if (!map.has(dateKey)) map.set(dateKey, { segments: [] })
    map.get(dateKey)!.segments.push({ start: r.startDate, end: r.endDate, value })
  }

  const result = new Map<string, DailySleep>()
  for (const [date, { segments }] of map) {
    let deepMin = 0, remMin = 0, coreMin = 0, inBedMin = 0
    let earliestStart = '', latestEnd = ''

    for (const seg of segments) {
      const startMs = new Date(seg.start).getTime()
      const endMs = new Date(seg.end).getTime()
      const dur = Math.round((endMs - startMs) / 60000)

      if (!earliestStart || startMs < new Date(earliestStart).getTime()) earliestStart = seg.start
      if (!latestEnd || endMs > new Date(latestEnd).getTime()) latestEnd = seg.end

      if (seg.value === SLEEP_DEEP) { deepMin += dur; inBedMin += dur }
      else if (seg.value === SLEEP_REM) { remMin += dur; inBedMin += dur }
      else if (seg.value === SLEEP_CORE) { coreMin += dur; inBedMin += dur }
      else if (seg.value === SLEEP_IN_BED) { inBedMin += dur }
    }

    if (inBedMin < 30) continue

    result.set(date, {
      date,
      totalHours: Math.round(inBedMin / 6) / 10,
      deepHours: Math.round(deepMin / 6) / 10,
      remHours: Math.round(remMin / 6) / 10,
      coreHours: Math.round(coreMin / 6) / 10,
      bedtime: earliestStart ? toHourMinute(earliestStart) : null,
      wakeTime: latestEnd ? toHourMinute(latestEnd) : null,
    })
  }
  return result
}

function aggregateSteps(records: RawRecord[]): Map<string, DailySteps> {
  // Apple Health exports step records from multiple sources (iPhone, Apple Watch,
  // third-party apps). Simply summing them all leads to massive over-counting.
  // Strategy: group by (date, source), sum within each source, then pick the
  // source with the highest total per day. This avoids double-counting while
  // still capturing the most complete data from whichever device tracked more.

  // Map<date, Map<source, { steps, distance }>>
  const byDateSource = new Map<string, Map<string, { steps: number; distance: number }>>()

  for (const r of records) {
    if (r.value == null) continue
    if (r.type !== STEP_COUNT_TYPE && r.type !== DISTANCE_WALKING_TYPE) continue

    const d = toDateStr(r.startDate)
    const src = r.sourceName || '_unknown_'

    if (!byDateSource.has(d)) byDateSource.set(d, new Map())
    const srcMap = byDateSource.get(d)!
    if (!srcMap.has(src)) srcMap.set(src, { steps: 0, distance: 0 })
    const entry = srcMap.get(src)!

    if (r.type === STEP_COUNT_TYPE) entry.steps += r.value
    if (r.type === DISTANCE_WALKING_TYPE) entry.distance += r.value
  }

  const result = new Map<string, DailySteps>()
  for (const [date, srcMap] of byDateSource) {
    // Pick the source with the most steps for this day
    let bestSteps = 0
    let bestDistance = 0

    for (const { steps, distance } of srcMap.values()) {
      if (steps > bestSteps) {
        bestSteps = steps
        bestDistance = distance
      }
    }

    // If no steps but we have distance, find best distance source
    if (bestSteps === 0) {
      for (const { distance } of srcMap.values()) {
        if (distance > bestDistance) bestDistance = distance
      }
    }

    const steps = Math.round(bestSteps)
    const distance = Math.round(bestDistance * 10) / 10
    if (steps > 0 || distance > 0) {
      result.set(date, { date, steps, distance })
    }
  }
  return result
}

function aggregateActivity(records: RawRecord[]): Map<string, DailyActivity> {
  const map = new Map<string, { active: number; basal: number; exercise: number }>()

  for (const r of records) {
    if (r.value == null) continue
    if (r.type !== ACTIVE_ENERGY_TYPE && r.type !== BASAL_ENERGY_TYPE && r.type !== EXERCISE_TIME_TYPE) continue

    const d = toDateStr(r.startDate)
    if (!map.has(d)) map.set(d, { active: 0, basal: 0, exercise: 0 })
    const entry = map.get(d)!

    if (r.type === ACTIVE_ENERGY_TYPE) entry.active += r.value
    if (r.type === BASAL_ENERGY_TYPE) entry.basal += r.value
    if (r.type === EXERCISE_TIME_TYPE) entry.exercise += r.value
  }

  const result = new Map<string, DailyActivity>()
  for (const [date, data] of map) {
    if (data.active === 0 && data.basal === 0 && data.exercise === 0) continue
    result.set(date, {
      date,
      activeCalories: Math.round(data.active),
      basalCalories: Math.round(data.basal),
      exerciseMinutes: Math.round(data.exercise),
    })
  }
  return result
}

function aggregateBloodOxygen(records: RawRecord[]): Map<string, DailyBloodOxygen> {
  const map = new Map<string, number[]>()
  for (const r of records) {
    if (r.type !== BLOOD_OXYGEN_TYPE || r.value == null) continue
    const d = toDateStr(r.startDate)
    if (!map.has(d)) map.set(d, [])
    // Apple Health stores SpO2 as decimal (e.g. 0.98 = 98%)
    const pct = r.value <= 1 ? r.value * 100 : r.value
    map.get(d)!.push(pct)
  }

  const result = new Map<string, DailyBloodOxygen>()
  for (const [date, vals] of map) {
    if (vals.length === 0) continue
    result.set(date, {
      date,
      avg: Math.round(vals.reduce((a, b) => a + b, 0) / vals.length * 10) / 10,
      min: Math.round(Math.min(...vals) * 10) / 10,
      samples: vals.length,
    })
  }
  return result
}

function aggregateVO2Max(records: RawRecord[]): Map<string, DailyVO2Max> {
  const map = new Map<string, number[]>()
  for (const r of records) {
    if (r.type !== VO2MAX_TYPE || r.value == null) continue
    const d = toDateStr(r.startDate)
    if (!map.has(d)) map.set(d, [])
    map.get(d)!.push(r.value)
  }

  const result = new Map<string, DailyVO2Max>()
  for (const [date, vals] of map) {
    if (vals.length === 0) continue
    result.set(date, {
      date,
      value: Math.round(vals.reduce((a, b) => a + b, 0) / vals.length * 10) / 10,
    })
  }
  return result
}

export async function parseExportZip(
  file: File,
  onProgress?: (progress: ParseProgress) => void,
): Promise<HealthData> {
  const arrayBuffer = await file.arrayBuffer()
  const xmlContent = await extractXmlFromZip(arrayBuffer)
  if (!xmlContent) throw new Error('No export.xml found in the zip file')

  onProgress?.({ stage: 'parsing', current: 1, total: 6 })
  const { records, total } = parseXmlString(xmlContent)
  if (records.length === 0) throw new Error('No matching health records found')

  onProgress?.({ stage: 'heart_rate', current: 2, total: 6 })
  const hrMap = aggregateHeartRate(records)

  onProgress?.({ stage: 'hrv', current: 3, total: 6 })
  const hrvMap = aggregateHRV(records)

  onProgress?.({ stage: 'sleep', current: 4, total: 6 })
  const sleepMap = aggregateSleep(records)

  onProgress?.({ stage: 'activity', current: 5, total: 6 })
  const stepsMap = aggregateSteps(records)
  const activityMap = aggregateActivity(records)

  onProgress?.({ stage: 'vitals', current: 6, total: 6 })
  const bloodOxygenMap = aggregateBloodOxygen(records)
  const vo2MaxMap = aggregateVO2Max(records)

  const allDates = new Set([
    ...hrMap.keys(), ...hrvMap.keys(), ...sleepMap.keys(), ...stepsMap.keys(),
    ...activityMap.keys(), ...bloodOxygenMap.keys(), ...vo2MaxMap.keys(),
  ])
  const sorted = [...allDates].sort()
  const dateRange = sorted.length > 0 ? { start: sorted[0], end: sorted[sorted.length - 1] } : null

  return {
    heartRate: [...hrMap.values()].sort((a, b) => a.date.localeCompare(b.date)),
    hrv: [...hrvMap.values()].sort((a, b) => a.date.localeCompare(b.date)),
    sleep: [...sleepMap.values()].sort((a, b) => a.date.localeCompare(b.date)),
    steps: [...stepsMap.values()].sort((a, b) => a.date.localeCompare(b.date)),
    activity: [...activityMap.values()].sort((a, b) => a.date.localeCompare(b.date)),
    bloodOxygen: [...bloodOxygenMap.values()].sort((a, b) => a.date.localeCompare(b.date)),
    vo2Max: [...vo2MaxMap.values()].sort((a, b) => a.date.localeCompare(b.date)),
    totalRecords: total,
    dateRange,
    parsedAt: new Date().toISOString(),
  }
}

async function extractXmlFromZip(buffer: ArrayBuffer): Promise<string | null> {
  const view = new DataView(buffer)
  const bytes = new Uint8Array(buffer)

  // Strategy: read from the Central Directory (at the end of the ZIP) which always has
  // the correct compressedSize, even when local file headers use Data Descriptors (bit 3).

  // Step 1: Find the End of Central Directory Record (EOCD)
  // EOCD signature: PK\x05\x06 (0x06054b50)
  let eocdOffset = -1
  // Search backwards from the end (EOCD is at most 65535 + 22 bytes from the end)
  const searchStart = Math.max(0, buffer.byteLength - 65557)
  for (let i = buffer.byteLength - 22; i >= searchStart; i--) {
    if (bytes[i] === 0x50 && bytes[i + 1] === 0x4B &&
        bytes[i + 2] === 0x05 && bytes[i + 3] === 0x06) {
      eocdOffset = i
      break
    }
  }

  if (eocdOffset === -1) {
    // Fallback: try brute-force local header scan if EOCD not found
    return extractXmlFromZipFallback(buffer)
  }

  // Step 2: Parse EOCD to get Central Directory offset and size
  const cdSize = view.getUint32(eocdOffset + 12, true)
  const cdOffset = view.getUint32(eocdOffset + 16, true)

  // Step 3: Walk the Central Directory to find export.xml
  let pos = cdOffset
  while (pos < cdOffset + cdSize && pos < buffer.byteLength - 46) {
    // Central directory file header signature: PK\x01\x02 (0x02014b50)
    if (bytes[pos] !== 0x50 || bytes[pos + 1] !== 0x4B ||
        bytes[pos + 2] !== 0x01 || bytes[pos + 3] !== 0x02) break

    const compressionMethod = view.getUint16(pos + 10, true)
    const compressedSize = view.getUint32(pos + 20, true)
    const fileNameLength = view.getUint16(pos + 28, true)
    const extraFieldLength = view.getUint16(pos + 30, true)
    const commentLength = view.getUint16(pos + 32, true)
    const localHeaderOffset = view.getUint32(pos + 42, true)

    const fileName = new TextDecoder().decode(bytes.slice(pos + 46, pos + 46 + fileNameLength))

    if (fileName === 'apple_health_export/export.xml' || fileName === 'export.xml') {
      // Step 4: Go to the local file header to compute data offset
      const localFileNameLen = view.getUint16(localHeaderOffset + 26, true)
      const localExtraLen = view.getUint16(localHeaderOffset + 28, true)
      const dataOffset = localHeaderOffset + 30 + localFileNameLen + localExtraLen
      const data = bytes.slice(dataOffset, dataOffset + compressedSize)

      if (compressionMethod === 0) {
        return new TextDecoder().decode(data)
      } else if (compressionMethod === 8) {
        return await decompressDeflateRaw(data)
      }
    }

    // Move to next central directory entry
    pos += 46 + fileNameLength + extraFieldLength + commentLength
  }

  return null
}

async function decompressDeflateRaw(data: Uint8Array): Promise<string> {
  const ds = new DecompressionStream('deflate-raw')
  const writer = ds.writable.getWriter()
  writer.write(new Uint8Array(data.buffer, data.byteOffset, data.byteLength) as unknown as BufferSource)
  writer.close()
  const reader = ds.readable.getReader()
  const chunks: Uint8Array[] = []
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
  }
  const totalLen = chunks.reduce((a, c) => a + c.length, 0)
  const result = new Uint8Array(totalLen)
  let pos = 0
  for (const chunk of chunks) { result.set(chunk, pos); pos += chunk.length }
  return new TextDecoder().decode(result)
}

// Fallback: brute-force scan of local file headers (for ZIPs without EOCD)
async function extractXmlFromZipFallback(buffer: ArrayBuffer): Promise<string | null> {
  const view = new DataView(buffer)
  const bytes = new Uint8Array(buffer)
  let offset = 0

  while (offset < buffer.byteLength - 30) {
    if (bytes[offset] === 0x50 && bytes[offset + 1] === 0x4B &&
        bytes[offset + 2] === 0x03 && bytes[offset + 3] === 0x04) {
      const compressionMethod = view.getUint16(offset + 8, true)
      const compressedSize = view.getUint32(offset + 18, true)
      const fileNameLength = view.getUint16(offset + 26, true)
      const extraFieldLength = view.getUint16(offset + 28, true)

      const fileName = new TextDecoder().decode(bytes.slice(offset + 30, offset + 30 + fileNameLength))
      const dataOffset = offset + 30 + fileNameLength + extraFieldLength

      if (fileName === 'apple_health_export/export.xml' || fileName === 'export.xml') {
        if (compressedSize > 0) {
          const data = bytes.slice(dataOffset, dataOffset + compressedSize)
          if (compressionMethod === 0) {
            return new TextDecoder().decode(data)
          } else if (compressionMethod === 8) {
            return await decompressDeflateRaw(data)
          }
        }
        // If compressedSize is 0 (data descriptor), we can't reliably extract from local headers
        return null
      }
      offset = compressedSize > 0 ? dataOffset + compressedSize : dataOffset + 1
    } else {
      offset++
    }
  }
  return null
}
