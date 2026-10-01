export type UserRole = 'ADMIN' | 'SALES_EXECUTIVE';

export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'PENDING_APPROVAL';

export interface User {
  id: string;
  name: string;
  email: string; // Mandatory official corporate email credential
  phone: string;
  role: UserRole;
  avatar: string;
  status: UserStatus;
  title: string;
  username: string; // Login handle / ID
  password?: string; // Encrypted / access password managed by admin
  lastLogin?: string;
  approvedBy?: string; // ID of admin who approved access
  approvedAt?: string; // Timestamp of admin authorization
  requestedAt?: string;
}

export type PipelineStage = 
  | 'NEW'
  | 'CONTACTED'
  | 'QUALIFIED'
  | 'MEETING_SCHEDULED'
  | 'PROPOSAL_SENT'
  | 'NEGOTIATION'
  | 'WON'
  | 'LOST';

export type LeadStatus =
  | 'New Lead'
  | 'Contacted'
  | 'Interested'
  | 'Highly Interested'
  | 'Waiting for Response'
  | 'Meeting Pending'
  | 'Meeting Completed'
  | 'Proposal Sent'
  | 'Price Discussion'
  | 'Negotiation'
  | 'Decision Pending'
  | 'Won'
  | 'Lost'
  | 'On Hold';

export type LeadPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export type LeadSource =
  | 'Website'
  | 'Google'
  | 'Instagram'
  | 'Facebook'
  | 'LinkedIn'
  | 'WhatsApp'
  | 'Referral'
  | 'Cold Call'
  | 'Email'
  | 'Advertisement'
  | 'Exhibition/Event'
  | 'Existing Client'
  | 'Other';

export type LostReason =
  | 'Price too high'
  | 'Competitor chosen'
  | 'No budget/funding lost'
  | 'Feature mismatch'
  | 'Decided not to proceed'
  | 'Bad timing/postponed'
  | 'Unresponsive/Ghosted'
  | 'Poor internal champion'
  | 'Other';

export interface PricingEntry {
  id: string;
  leadId: string;
  amount: number;
  currency: string;
  discountAmount?: number;
  discountPercentage?: number;
  notes?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
}

export interface FollowUp {
  id: string;
  leadId: string;
  leadCompany: string;
  leadContact: string;
  leadPhone: string;
  userId: string;
  userName: string;
  dueDate: string; // YYYY-MM-DD
  dueTime: string; // HH:mm
  actionType: 'Call' | 'WhatsApp' | 'Email' | 'Meeting' | 'Review' | 'Payment';
  notes: string;
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED';
  completedAt?: string;
  createdAt: string;
}

export interface Meeting {
  id: string;
  leadId: string;
  leadCompany: string;
  leadContact: string;
  leadPhone: string;
  userId: string;
  userName: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  meetingType: 'Google Meet' | 'Phone Call' | 'In-Person Client Visit' | 'Office Conference';
  meetLink?: string;
  location?: string;
  clientTimezone?: string;
  notes?: string;
  status: 'Scheduled' | 'Completed' | 'Rescheduled' | 'Cancelled';
  createdAt: string;
}

export interface Activity {
  id: string;
  leadId: string;
  userId: string;
  userName: string;
  type: 
    | 'STAGE_CHANGE'
    | 'STATUS_CHANGE'
    | 'CALL'
    | 'WHATSAPP'
    | 'EMAIL'
    | 'MEETING'
    | 'NOTE'
    | 'PRICING_UPDATE'
    | 'PRICE_UPDATE'
    | 'PROPOSAL'
    | 'QUOTATION'
    | 'FOLLOW_UP'
    | 'ASSIGNMENT'
    | 'TASK_COMPLETED';
  title?: string;
  description: string;
  createdAt: string;
  timestamp?: string;
  metadata?: Record<string, any>;
}

export interface Lead {
  id: string;
  // Basic Information
  name: string;
  company: string;
  contactPerson: string;
  phone: string;
  whatsapp: string;
  email: string;
  website?: string;
  
  // Geographic & Timezone
  country: string;
  state?: string;
  city: string;
  postalCode?: string;
  fullAddress?: string;
  latitude?: number;
  longitude?: number;
  mapsLocationUrl?: string;
  timezone: string; // e.g. "Asia/Kolkata", "America/New_York"
  
  // Qualification & Industry
  source: LeadSource;
  industry?: string;
  businessType?: string;
  clientType?: string;
  requirement: string;
  productServiceRequired: string;
  estimatedBudget: number;
  decisionMaker: string;
  numberOfDecisionMakers?: number;
  expectedPurchaseTimeline?: string;
  priority: LeadPriority;

  // Pricing & Commercials
  initialPricePitched: number;
  latestPricePitched: number;
  currency: string;
  dealValue: number;
  expectedRevenue?: number;
  discountOffered: number;
  discountPercentage: number;
  competitorInvolved?: boolean;
  competitorName?: string;

  // Pipeline Status
  stage: PipelineStage;
  status: LeadStatus;
  probability: number;
  expectedClosingDate?: string;
  paymentTerms?: string;

  // Loss Analysis
  lostReason?: LostReason;
  lostNotes?: string;

  // Ownership & Assignment
  ownerId: string;
  ownerName: string;

  // Next Action Scheduling
  nextAction?: string;
  nextFollowUpDate?: string;
  nextFollowUpTime?: string;

  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'FOLLOW_UP' | 'MEETING' | 'APPROVAL' | 'SYSTEM' | 'DEAL_WON';
  read: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  entityType: 'LEAD' | 'USER' | 'MEETING' | 'PRICING' | 'AUTH';
  entityId: string;
  details: string;
  timestamp: string;
}
