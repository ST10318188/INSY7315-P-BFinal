import type { Member, GymClass, Equipment, MaintenanceTicket, EquipmentStatus } from '../mockData'

export interface MockData {
  members: Member[]
  classes: GymClass[]
  equipment: Equipment[]
  tickets: MaintenanceTicket[]
  facility: { capacity: number; current: number; alertThreshold: number }
  managementStats: { activeMembers: number; checkInsToday: number; classFillRate: number; outOfService: number }
  signedInUsers: Record<string, string>
  thaboBookings: string[]
  thaboWaitlist: Record<string, number>
  equipmentStatus: Record<string, EquipmentStatus>
  outOfServiceCount: number
}
