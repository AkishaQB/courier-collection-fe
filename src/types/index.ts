// ─── Dashboard API response types ────────────────────────

export interface PackageSummary {
  totalPackages: number
  pendingCount: number
  pickedUpCount: number
  inTransitCount: number
  outForDeliveryCount: number
  deliveredCount: number
  delayedCount: number
}

// ─── Package types ───────────────────────────────────────

export interface Package {
  id: string
  trackingId: string
  senderName: string
  senderAddress: string
  receiverName: string
  receiverAddress: string
  weightKg: number
  currentStatus: string
  currentLocation: string | null
  delayReason: string | null
  createdAt: string
  updatedAt: string
  region: {
    id: string
    regionCode: string
    regionName: string
  }
  sale: {
    id: string
    billNumber: string
    amount: number
    paymentMethod: string
  } | null
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

// ─── Status display helpers ──────────────────────────────

export type StatusVariant = 'pending' | 'active' | 'success' | 'danger' | 'info'

export const STATUS_CONFIG: Record<string, { label: string; variant: StatusVariant }> = {
  to_be_picked_up:  { label: 'Pending Pickup',    variant: 'pending' },
  picked_up:        { label: 'Picked Up',          variant: 'active' },
  in_transit:       { label: 'In Transit',         variant: 'info' },
  out_for_delivery: { label: 'Out for Delivery',   variant: 'active' },
  delivered:        { label: 'Delivered',           variant: 'success' },
  delayed:          { label: 'Delayed',             variant: 'danger' },
}

// ─── Region type ─────────────────────────────────────────

export interface Region {
  id: string
  regionCode: string
  regionName: string
  createdAt: string
}

// ─── Package creation types ──────────────────────────────

export type PaymentMethod = 'cash' | 'card' | 'online'

export interface CreatePackageInput {
  senderName: string
  senderAddress: string
  receiverName: string
  receiverAddress: string
  weightKg: number
  regionId: string
  paymentMethod: PaymentMethod
}

export interface CreatePackageResult {
  trackingId: string
  billNumber: string
  amount: number
  status: string
}

// ─── Public tracking types ───────────────────────────────

export interface TrackingResult {
  trackingId: string
  currentStatus: string
  currentLocation: string | null
  delayReason: string | null
  senderName: string
  receiverName: string
  receiverAddress: string
  region: {
    regionCode: string
    regionName: string
  }
  createdAt: string
  updatedAt: string
}

