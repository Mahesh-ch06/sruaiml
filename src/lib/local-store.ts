import type { Hackathon } from "@/types/hackathon";

export interface LocalUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  emailVerified: boolean;
  photoURL: string | null;
  providerData: Array<{ providerId: string }>;
  reload: () => Promise<void>;
}

interface StoredAuthAccount {
  uid: string;
  email: string;
  password: string;
  displayName: string;
  emailVerified: boolean;
  photoURL: string | null;
  providerId: string;
}

export interface LocalProfile {
  uid: string;
  email: string;
  displayName: string;
  fullName?: string;
  hallTicket?: string;
  phone?: string;
  department?: string;
  academicYear?: string;
  profilePictureUrl?: string;
  activityPoints: number;
  status: 'active' | 'inactive' | 'banned';
  isProfileComplete: boolean;
  createdAt: string;
  lastLoginAt: string;
  isFirstTimeLogin: boolean;
  role: 'student' | 'admin';
  dailyClaims?: {
    checkIn?: string;
    profileView?: string;
    activity?: string;
    event?: string;
  };
}

export interface LocalActivityPoint {
  id: string;
  userId: string;
  points: number;
  reason: string;
  type: 'earned' | 'spent' | 'bonus' | 'penalty';
  createdAt: string;
  createdBy?: string;
}

export interface LocalEvent {
  _id: string;
  id: string;
  title: string;
  description: string;
  startDate: string;
  date: string;
  time: string;
  startTime?: string;
  endDate?: string | null;
  endTime?: string;
  venue: string;
  location: string;
  category: string;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  maxParticipants: number;
  currentParticipants: number;
  registrationLink?: string;
  registeredParticipants: Array<Record<string, unknown>>;
  createdBy: string;
  organizer?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  isLocal: boolean;
}

export interface LocalRedemption {
  _id: string;
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  rewardId: string;
  rewardName: string;
  pointsCost: number;
  status:
    | 'pending'
    | 'processing'
    | 'shipped'
    | 'delivered'
    | 'cancelled'
    | 'refund_requested'
    | 'refund_approved'
    | 'refund_rejected';
  deliveryAddress: string;
  phoneNumber: string;
  notes?: string;
  adminNotes?: string;
  refundReason?: string;
  refundRequestedAt?: string;
  refundProcessedAt?: string;
  refundProcessedBy?: string;
  refundAmount?: number;
  penaltyAmount?: number;
  originalStatus?: string;
  processedBy?: string;
  processedDate?: string;
  trackingNumber?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LocalNotification {
  _id: string;
  userId?: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  category: 'event' | 'points' | 'message' | 'system' | 'club';
  isRead: boolean;
  createdAt: string;
  actionUrl?: string;
}

export interface LocalNotificationHistory {
  id: string;
  title: string;
  message: string;
  type: string;
  recipients: number;
  sentAt: string;
  status: 'sent' | 'pending' | 'failed';
  readCount: number;
  clickCount: number;
}

export interface LocalContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

const KEYS = {
  initialized: 'sruaiml_local_v1_initialized',
  accounts: 'sruaiml_local_v1_accounts',
  currentUid: 'sruaiml_local_v1_current_uid',
  profiles: 'sruaiml_local_v1_profiles',
  activities: 'sruaiml_local_v1_activities',
  events: 'sruaiml_local_v1_events',
  redemptions: 'sruaiml_local_v1_redemptions',
  stock: 'sruaiml_local_v1_stock',
  notifications: 'sruaiml_local_v1_notifications',
  notificationHistory: 'sruaiml_local_v1_notification_history',
  hackathons: 'sruaiml_local_v1_hackathons',
  contacts: 'sruaiml_local_v1_contacts',
};

export const LOCAL_EVENTS = {
  auth: 'sruaiml:auth-updated',
  profile: 'sruaiml:profile-updated',
  events: 'sruaiml:events-updated',
  redemptions: 'sruaiml:redemptions-updated',
  notifications: 'sruaiml:notifications-updated',
  hackathons: 'sruaiml:hackathons-updated',
};

const ADMIN_EMAILS = new Set([
  'maheshch1094@gmail.com',
  'nikhilnakka52@gmail.com',
  'admin@sruaiml.local',
]);

const memoryFallback = new Map<string, string>();

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw =
      typeof localStorage !== 'undefined'
        ? localStorage.getItem(key)
        : memoryFallback.get(key) ?? null;
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  const serialized = JSON.stringify(value);
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, serialized);
    } else {
      memoryFallback.set(key, serialized);
    }
  } catch {
    memoryFallback.set(key, serialized);
  }
}

function emit(eventName: string): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(eventName));
  }
}

function futureDateISO(daysAhead: number, hour: number, minute: number = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function pastDateISO(daysAgo: number): string {
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
}

function createSeedEvents(): LocalEvent[] {
  const event1Date = futureDateISO(0, 16, 0);
  const event2Date = futureDateISO(4, 14, 0);
  const event3Date = futureDateISO(12, 9, 0);
  const event3End = futureDateISO(13, 9, 0);
  const event4Date = futureDateISO(20, 15, 30);

  return [
    {
      _id: 'local-event-1',
      id: 'local-event-1',
      title: 'Generative AI & LLM Hands-on Workshop',
      description:
        'Build practical LLM apps with prompt engineering, local RAG pipelines, and vector search in an interactive lab session.',
      startDate: event1Date,
      date: event1Date,
      time: '16:00',
      startTime: '16:00',
      endDate: null,
      venue: 'SRU Innovation Lab 301',
      location: 'SRU Innovation Lab 301',
      category: 'workshop',
      status: 'upcoming',
      maxParticipants: 80,
      currentParticipants: 34,
      registrationLink: '',
      registeredParticipants: Array.from({ length: 34 }, (_, idx) => ({
        id: `seed-reg-1-${idx}`,
        registeredAt: pastDateISO(2),
      })),
      createdBy: 'maheshch1094@gmail.com',
      organizer: 'SRU × AIML Club',
      isActive: true,
      createdAt: pastDateISO(10),
      updatedAt: pastDateISO(2),
      isLocal: true,
    },
    {
      _id: 'local-event-2',
      id: 'local-event-2',
      title: 'Python & Machine Learning Bootcamp',
      description:
        'From NumPy and Pandas fundamentals to training and evaluating scikit-learn classifiers on real campus datasets.',
      startDate: event2Date,
      date: event2Date,
      time: '14:00',
      startTime: '14:00',
      endDate: null,
      venue: 'CS Block Seminar Hall',
      location: 'CS Block Seminar Hall',
      category: 'academic',
      status: 'upcoming',
      maxParticipants: 120,
      currentParticipants: 62,
      registrationLink: '',
      registeredParticipants: Array.from({ length: 62 }, (_, idx) => ({
        id: `seed-reg-2-${idx}`,
        registeredAt: pastDateISO(1),
      })),
      createdBy: 'maheshch1094@gmail.com',
      organizer: 'SRU × AIML Club',
      isActive: true,
      createdAt: pastDateISO(8),
      updatedAt: pastDateISO(1),
      isLocal: true,
    },
    {
      _id: 'local-event-3',
      id: 'local-event-3',
      title: '24-Hour AI Innovation Hackathon',
      description:
        'Collaborate in teams of 2–4 to prototype AI-powered solutions for campus life, healthcare, and sustainability.',
      startDate: event3Date,
      date: event3Date,
      time: '09:00',
      startTime: '09:00',
      endDate: event3End,
      endTime: '09:00',
      venue: 'SRU Main Auditorium',
      location: 'SRU Main Auditorium',
      category: 'competition',
      status: 'upcoming',
      maxParticipants: 200,
      currentParticipants: 88,
      registrationLink: '',
      registeredParticipants: Array.from({ length: 88 }, (_, idx) => ({
        id: `seed-reg-3-${idx}`,
        registeredAt: pastDateISO(3),
      })),
      createdBy: 'maheshch1094@gmail.com',
      organizer: 'SRU × AIML Club',
      isActive: true,
      createdAt: pastDateISO(14),
      updatedAt: pastDateISO(3),
      isLocal: true,
    },
    {
      _id: 'local-event-4',
      id: 'local-event-4',
      title: 'Computer Vision & Edge AI Seminar',
      description:
        'Explore real-time object detection, model quantization, and deploying vision models locally on edge devices.',
      startDate: event4Date,
      date: event4Date,
      time: '15:30',
      startTime: '15:30',
      endDate: null,
      venue: 'AI Research Center',
      location: 'AI Research Center',
      category: 'seminar',
      status: 'upcoming',
      maxParticipants: 60,
      currentParticipants: 19,
      registrationLink: '',
      registeredParticipants: Array.from({ length: 19 }, (_, idx) => ({
        id: `seed-reg-4-${idx}`,
        registeredAt: pastDateISO(1),
      })),
      createdBy: 'nikhilnakka52@gmail.com',
      organizer: 'SRU × AIML Club',
      isActive: true,
      createdAt: pastDateISO(5),
      updatedAt: pastDateISO(1),
      isLocal: true,
    },
  ];
}

function ensureInitialized(): void {
  const isInit = readStorage<boolean>(KEYS.initialized, false);
  if (isInit) return;

  const accounts: StoredAuthAccount[] = [
    {
      uid: 'demo-student-1',
      email: 'demo@campus.edu',
      password: 'demo123',
      displayName: 'Demo Student',
      emailVerified: true,
      photoURL: null,
      providerId: 'password',
    },
    {
      uid: 'admin-mahesh-1',
      email: 'maheshch1094@gmail.com',
      password: 'admin123',
      displayName: 'Mahesh Chitikeshi',
      emailVerified: true,
      photoURL: null,
      providerId: 'password',
    },
    {
      uid: 'admin-local-1',
      email: 'admin@sruaiml.local',
      password: 'admin123',
      displayName: 'Club Admin',
      emailVerified: true,
      photoURL: null,
      providerId: 'password',
    },
    {
      uid: 'admin-nikhil-1',
      email: 'nikhilnakka52@gmail.com',
      password: 'admin123',
      displayName: 'Nikhil Nakka',
      emailVerified: true,
      photoURL: null,
      providerId: 'password',
    },
  ];

  const profiles: LocalProfile[] = [
    {
      uid: 'admin-mahesh-1',
      email: 'maheshch1094@gmail.com',
      displayName: 'Mahesh Chitikeshi',
      fullName: 'Mahesh Chitikeshi',
      hallTicket: '22AI01A001',
      phone: '+91 7013295712',
      department: 'computer-science',
      academicYear: '3rd-year',
      activityPoints: 18500,
      status: 'active',
      isProfileComplete: true,
      createdAt: pastDateISO(90),
      lastLoginAt: pastDateISO(0),
      isFirstTimeLogin: false,
      role: 'admin',
    },
    {
      uid: 'admin-nikhil-1',
      email: 'nikhilnakka52@gmail.com',
      displayName: 'Nikhil Nakka',
      fullName: 'Nikhil Nakka',
      hallTicket: '22AI01A002',
      phone: '+91 9848012345',
      department: 'computer-science',
      academicYear: '3rd-year',
      activityPoints: 14200,
      status: 'active',
      isProfileComplete: true,
      createdAt: pastDateISO(85),
      lastLoginAt: pastDateISO(1),
      isFirstTimeLogin: false,
      role: 'admin',
    },
    {
      uid: 'admin-local-1',
      email: 'admin@sruaiml.local',
      displayName: 'Club Admin',
      fullName: 'SRU AIML Admin',
      hallTicket: '22AI01A000',
      phone: '+91 9000000001',
      department: 'computer-science',
      academicYear: '4th-year',
      activityPoints: 15000,
      status: 'active',
      isProfileComplete: true,
      createdAt: pastDateISO(100),
      lastLoginAt: pastDateISO(0),
      isFirstTimeLogin: false,
      role: 'admin',
    },
    {
      uid: 'demo-student-1',
      email: 'demo@campus.edu',
      displayName: 'Demo Student',
      fullName: 'Demo Student',
      hallTicket: '23CS01A001',
      phone: '+91 9876543210',
      department: 'computer-science',
      academicYear: '3rd-year',
      activityPoints: 12500,
      status: 'active',
      isProfileComplete: true,
      createdAt: pastDateISO(45),
      lastLoginAt: pastDateISO(0),
      isFirstTimeLogin: false,
      role: 'student',
    },
    {
      uid: 'student-veda-1',
      email: 'vedasree@sru.edu.in',
      displayName: 'Maduri Vedasree',
      fullName: 'Maduri Vedasree',
      hallTicket: '23AI01A014',
      phone: '+91 9876501234',
      department: 'computer-science',
      academicYear: '3rd-year',
      activityPoints: 9800,
      status: 'active',
      isProfileComplete: true,
      createdAt: pastDateISO(40),
      lastLoginAt: pastDateISO(2),
      isFirstTimeLogin: false,
      role: 'student',
    },
    {
      uid: 'student-kruthik-1',
      email: 'kruthik@sru.edu.in',
      displayName: 'G Kruthik Roshan',
      fullName: 'G Kruthik Roshan',
      hallTicket: '23IT01A022',
      phone: '+91 9876505678',
      department: 'information-technology',
      academicYear: '3rd-year',
      activityPoints: 8650,
      status: 'active',
      isProfileComplete: true,
      createdAt: pastDateISO(35),
      lastLoginAt: pastDateISO(3),
      isFirstTimeLogin: false,
      role: 'student',
    },
    {
      uid: 'student-om-1',
      email: 'omprakash@sru.edu.in',
      displayName: 'Om Prakash',
      fullName: 'Om Prakash',
      hallTicket: '23EC01A031',
      phone: '+91 9876509012',
      department: 'electronics',
      academicYear: '2nd-year',
      activityPoints: 6400,
      status: 'active',
      isProfileComplete: true,
      createdAt: pastDateISO(25),
      lastLoginAt: pastDateISO(4),
      isFirstTimeLogin: false,
      role: 'student',
    },
    {
      uid: 'student-charvika-1',
      email: 'charvika@sru.edu.in',
      displayName: 'Ganta Charvika',
      fullName: 'Ganta Charvika',
      hallTicket: '24CS01A045',
      phone: '+91 9876503456',
      department: 'computer-science',
      academicYear: '2nd-year',
      activityPoints: 4300,
      status: 'active',
      isProfileComplete: true,
      createdAt: pastDateISO(15),
      lastLoginAt: pastDateISO(1),
      isFirstTimeLogin: false,
      role: 'student',
    },
  ];

  const activities: LocalActivityPoint[] = [
    {
      id: 'act-demo-1',
      userId: 'demo-student-1',
      points: 150,
      reason: 'Welcome bonus for complete profile',
      type: 'bonus',
      createdAt: pastDateISO(45),
    },
    {
      id: 'act-demo-2',
      userId: 'demo-student-1',
      points: 5000,
      reason: '[ADMIN] AI Hackathon Winner Prize',
      type: 'bonus',
      createdAt: pastDateISO(12),
      createdBy: 'admin-mahesh-1',
    },
    {
      id: 'act-demo-3',
      userId: 'demo-student-1',
      points: 7350,
      reason: 'ML Workshop & Project Contributions',
      type: 'earned',
      createdAt: pastDateISO(4),
    },
    {
      id: 'act-mahesh-1',
      userId: 'admin-mahesh-1',
      points: 18500,
      reason: 'Club Leadership & Platform Engineering',
      type: 'bonus',
      createdAt: pastDateISO(30),
    },
    {
      id: 'act-veda-1',
      userId: 'student-veda-1',
      points: 9800,
      reason: 'Workshop Coordination & Mentorship',
      type: 'earned',
      createdAt: pastDateISO(10),
    },
    {
      id: 'act-kruthik-1',
      userId: 'student-kruthik-1',
      points: 8650,
      reason: 'Technical Session & Quiz Lead',
      type: 'earned',
      createdAt: pastDateISO(8),
    },
  ];

  const redemptions: LocalRedemption[] = [
    {
      _id: 'local-redemp-1',
      id: 'local-redemp-1',
      userId: 'demo-student-1',
      userName: 'Demo Student',
      userEmail: 'demo@campus.edu',
      rewardId: 'pen-001',
      rewardName: 'SRUAIML Premium Pen',
      pointsCost: 3000,
      status: 'processing',
      deliveryAddress: 'Room 204, Hostel Block B, SR University',
      phoneNumber: '+91 9876543210',
      notes: 'Please call before delivery',
      adminNotes: 'Order confirmed and packed',
      processedBy: 'Mahesh Chitikeshi',
      processedDate: pastDateISO(1),
      createdAt: pastDateISO(2),
      updatedAt: pastDateISO(1),
    },
    {
      _id: 'local-redemp-2',
      id: 'local-redemp-2',
      userId: 'student-veda-1',
      userName: 'Maduri Vedasree',
      userEmail: 'vedasree@sru.edu.in',
      rewardId: 'certificate-001',
      rewardName: 'Event Participation Certificate (Hardcopy)',
      pointsCost: 2150,
      status: 'pending',
      deliveryAddress: 'CS Department Office, SR University',
      phoneNumber: '+91 9876501234',
      notes: 'Collect during club meeting',
      createdAt: pastDateISO(1),
      updatedAt: pastDateISO(1),
    },
  ];

  const notifications: LocalNotification[] = [
    {
      _id: 'local-notif-1',
      title: 'Local Mode Active',
      message:
        'Running completely in localhost mode with local browser storage — no Render or external database needed.',
      type: 'success',
      category: 'system',
      isRead: false,
      createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    },
    {
      _id: 'local-notif-2',
      title: 'New Event: Generative AI & LLM Workshop',
      message: 'Join us today at 4:00 PM in SRU Innovation Lab 301 for a hands-on RAG session!',
      type: 'info',
      category: 'event',
      isRead: false,
      createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      actionUrl: '/events',
    },
    {
      _id: 'local-notif-3',
      title: 'Activity Points Credited!',
      message: 'Your club activity points and daily quests are ready to claim from your Profile.',
      type: 'success',
      category: 'points',
      isRead: false,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
  ];

  const notificationHistory: LocalNotificationHistory[] = [
    {
      id: 'hist-1',
      title: 'Generative AI & LLM Workshop',
      message: 'Join us today at 4:00 PM in SRU Innovation Lab 301.',
      type: 'event',
      recipients: 8,
      sentAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      status: 'sent',
      readCount: 5,
      clickCount: 4,
    },
  ];

  const hackathons: Hackathon[] = [
    {
      id: 'local-hack-1',
      title: 'AI Innovation Challenge 2025',
      description: 'Build innovative AI solutions for real-world campus and industry problems',
      theme: 'Artificial Intelligence & Machine Learning',
      startDate: futureDateISO(12, 9, 0),
      endDate: futureDateISO(13, 18, 0),
      registrationDeadline: futureDateISO(10, 23, 59),
      status: 'upcoming',
      mode: 'hybrid',
      venue: 'SRU Campus',
      maxTeamSize: 4,
      minTeamSize: 2,
      prizePool: '₹50,000',
      prizes: [
        { position: '1st Place', prize: '₹25,000' },
        { position: '2nd Place', prize: '₹15,000' },
        { position: '3rd Place', prize: '₹10,000' },
      ],
      problemStatements: [
        {
          id: 'p1',
          title: 'Smart Campus Assistant',
          description: 'Develop a local AI assistant for student navigation and timetable support',
          category: 'AI/ML',
          difficulty: 'Hard',
          tags: ['LLM', 'RAG', 'Campus'],
          points: 150,
          resources: [],
          createdAt: pastDateISO(5),
          updatedAt: pastDateISO(5),
        },
      ],
      rules: [
        'Teams must have 2-4 members',
        'All code must be original',
        'Final submission by end date',
      ],
      contactEmail: 'aiml.club@sru.edu.in',
      createdBy: 'admin-mahesh-1',
      createdAt: pastDateISO(10),
      updatedAt: pastDateISO(5),
      registeredTeams: 15,
    },
  ];

  writeStorage(KEYS.accounts, accounts);
  writeStorage(KEYS.profiles, profiles);
  writeStorage(KEYS.activities, activities);
  writeStorage(KEYS.events, createSeedEvents());
  writeStorage(KEYS.redemptions, redemptions);
  writeStorage(KEYS.stock, {
    'amazon-gift-001': 2,
    'laptop-bag-001': 2,
  });
  writeStorage(KEYS.notifications, notifications);
  writeStorage(KEYS.notificationHistory, notificationHistory);
  writeStorage(KEYS.hackathons, hackathons);
  writeStorage(KEYS.contacts, []);
  writeStorage(KEYS.initialized, true);
}

function buildLocalUser(account: StoredAuthAccount): LocalUser {
  const uid = account.uid;
  return {
    uid: account.uid,
    email: account.email,
    displayName: account.displayName,
    emailVerified: account.emailVerified,
    photoURL: account.photoURL,
    providerData: [{ providerId: account.providerId || 'password' }],
    reload: async () => {
      ensureInitialized();
      const accounts = readStorage<StoredAuthAccount[]>(KEYS.accounts, []);
      const fresh = accounts.find((a) => a.uid === uid);
      if (fresh) {
        account.emailVerified = fresh.emailVerified;
        account.displayName = fresh.displayName;
      }
    },
  };
}

export const localStore = {
  // ===== AUTH =====
  getCurrentUser(): LocalUser | null {
    ensureInitialized();
    const uid = readStorage<string | null>(KEYS.currentUid, null);
    if (!uid) return null;
    const accounts = readStorage<StoredAuthAccount[]>(KEYS.accounts, []);
    const found = accounts.find((a) => a.uid === uid);
    return found ? buildLocalUser(found) : null;
  },

  login(email: string, password: string): LocalUser {
    ensureInitialized();
    const normalizedEmail = email.trim().toLowerCase();
    const accounts = readStorage<StoredAuthAccount[]>(KEYS.accounts, []);
    const account = accounts.find((a) => a.email.toLowerCase() === normalizedEmail);

    if (!account) {
      throw new Error('No account found with this email address.');
    }
    if (account.password !== password) {
      throw new Error('Incorrect password. Please try again.');
    }

    writeStorage(KEYS.currentUid, account.uid);
    const user = buildLocalUser(account);
    emit(LOCAL_EVENTS.auth);
    return user;
  },

  signup(email: string, password: string, displayName?: string): LocalUser {
    ensureInitialized();
    const normalizedEmail = email.trim().toLowerCase();
    const accounts = readStorage<StoredAuthAccount[]>(KEYS.accounts, []);

    if (accounts.some((a) => a.email.toLowerCase() === normalizedEmail)) {
      throw new Error('An account with this email already exists.');
    }
    if (!normalizedEmail.includes('@')) {
      throw new Error('Please enter a valid email address.');
    }
    if (password.length < 6) {
      throw new Error('Password should be at least 6 characters long.');
    }

    const newAccount: StoredAuthAccount = {
      uid: `local-user-${Date.now()}`,
      email: normalizedEmail,
      password,
      displayName: displayName?.trim() || normalizedEmail.split('@')[0],
      // Local mode verifies immediately so no external email server is needed
      emailVerified: true,
      photoURL: null,
      providerId: 'password',
    };

    accounts.push(newAccount);
    writeStorage(KEYS.accounts, accounts);
    writeStorage(KEYS.currentUid, newAccount.uid);

    const user = buildLocalUser(newAccount);
    emit(LOCAL_EVENTS.auth);
    return user;
  },

  signInWithGoogle(): { user: LocalUser; isNew: boolean } {
    ensureInitialized();
    const accounts = readStorage<StoredAuthAccount[]>(KEYS.accounts, []);
    const googleEmail = 'google.student@sru.edu.in';
    let account = accounts.find((a) => a.email.toLowerCase() === googleEmail);
    let isNew = false;

    if (!account) {
      isNew = true;
      account = {
        uid: `google-local-${Date.now()}`,
        email: googleEmail,
        password: 'google-local-oauth',
        displayName: 'Google Local Student',
        emailVerified: true,
        photoURL: null,
        providerId: 'google.com',
      };
      accounts.push(account);
      writeStorage(KEYS.accounts, accounts);
    }

    writeStorage(KEYS.currentUid, account.uid);
    const user = buildLocalUser(account);
    emit(LOCAL_EVENTS.auth);
    return { user, isNew };
  },

  logout(): void {
    ensureInitialized();
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(KEYS.currentUid);
    } else {
      memoryFallback.delete(KEYS.currentUid);
    }
    emit(LOCAL_EVENTS.auth);
  },

  resetPassword(email: string): void {
    ensureInitialized();
    const normalizedEmail = email.trim().toLowerCase();
    const accounts = readStorage<StoredAuthAccount[]>(KEYS.accounts, []);
    const exists = accounts.some((a) => a.email.toLowerCase() === normalizedEmail);
    if (!exists) {
      throw new Error('No account found with this email address.');
    }
  },

  updateUserDisplayName(uid: string, displayName: string): LocalUser | null {
    ensureInitialized();
    const accounts = readStorage<StoredAuthAccount[]>(KEYS.accounts, []);
    const idx = accounts.findIndex((a) => a.uid === uid);
    if (idx === -1) return null;
    accounts[idx] = { ...accounts[idx], displayName };
    writeStorage(KEYS.accounts, accounts);
    emit(LOCAL_EVENTS.auth);
    return buildLocalUser(accounts[idx]);
  },

  updateUserPassword(uid: string, currentPassword: string, newPassword: string): void {
    ensureInitialized();
    if (newPassword.length < 6) {
      throw new Error('New password should be at least 6 characters long.');
    }
    const accounts = readStorage<StoredAuthAccount[]>(KEYS.accounts, []);
    const idx = accounts.findIndex((a) => a.uid === uid);
    if (idx === -1) {
      throw new Error('User account not found.');
    }
    if (accounts[idx].password !== currentPassword) {
      throw new Error('Current password is incorrect.');
    }
    accounts[idx] = { ...accounts[idx], password: newPassword };
    writeStorage(KEYS.accounts, accounts);
  },

  verifyUserEmail(uid: string): LocalUser | null {
    ensureInitialized();
    const accounts = readStorage<StoredAuthAccount[]>(KEYS.accounts, []);
    const idx = accounts.findIndex((a) => a.uid === uid);
    if (idx === -1) return null;
    accounts[idx] = { ...accounts[idx], emailVerified: true };
    writeStorage(KEYS.accounts, accounts);
    emit(LOCAL_EVENTS.auth);
    return buildLocalUser(accounts[idx]);
  },

  // ===== PROFILES & ACTIVITY POINTS =====
  isHallTicketUnique(hallTicket: string, excludeUid?: string): boolean {
    ensureInitialized();
    const normalized = hallTicket.trim().toLowerCase();
    if (!normalized) return true;
    const profiles = readStorage<LocalProfile[]>(KEYS.profiles, []);
    return !profiles.some(
      (p) =>
        p.hallTicket &&
        p.hallTicket.trim().toLowerCase() === normalized &&
        (!excludeUid || p.uid !== excludeUid)
    );
  },

  getProfile(uid: string): LocalProfile | null {
    ensureInitialized();
    const profiles = readStorage<LocalProfile[]>(KEYS.profiles, []);
    return profiles.find((p) => p.uid === uid) || null;
  },

  getAllProfiles(): LocalProfile[] {
    ensureInitialized();
    return readStorage<LocalProfile[]>(KEYS.profiles, []);
  },

  createProfile(
    uid: string,
    email: string,
    displayName: string,
    isGoogleAuth: boolean = false,
    additionalData?: {
      fullName?: string;
      hallTicket?: string;
      phone?: string;
      department?: string;
      academicYear?: string;
    }
  ): LocalProfile {
    ensureInitialized();
    const profiles = readStorage<LocalProfile[]>(KEYS.profiles, []);
    const existing = profiles.find((p) => p.uid === uid);
    if (existing) return existing;

    if (additionalData?.hallTicket && !this.isHallTicketUnique(additionalData.hallTicket)) {
      throw new Error('Hall ticket number already exists. Please use a different hall ticket number.');
    }

    const isAdmin = ADMIN_EMAILS.has(email.trim().toLowerCase());
    const isProfileComplete = !isGoogleAuth && !!additionalData?.fullName;
    const now = new Date().toISOString();

    const newProfile: LocalProfile = {
      uid,
      email,
      displayName,
      fullName: additionalData?.fullName || displayName,
      hallTicket: additionalData?.hallTicket,
      phone: additionalData?.phone,
      department: additionalData?.department,
      academicYear: additionalData?.academicYear,
      activityPoints: 0,
      status: 'active',
      isProfileComplete,
      createdAt: now,
      lastLoginAt: now,
      isFirstTimeLogin: isGoogleAuth || !additionalData?.fullName,
      role: isAdmin ? 'admin' : 'student',
    };

    if (isProfileComplete) {
      const activities = readStorage<LocalActivityPoint[]>(KEYS.activities, []);
      const hasWelcome = activities.some(
        (a) => a.userId === uid && /welcome bonus/i.test(a.reason)
      );
      if (!hasWelcome) {
        activities.unshift({
          id: `bonus-${uid}-${Date.now()}`,
          userId: uid,
          points: 150,
          reason: 'Welcome bonus for complete profile',
          type: 'bonus',
          createdAt: now,
        });
        writeStorage(KEYS.activities, activities);
        newProfile.activityPoints = 150;
      }
    }

    profiles.push(newProfile);
    writeStorage(KEYS.profiles, profiles);
    emit(LOCAL_EVENTS.profile);
    return newProfile;
  },

  updateProfile(uid: string, updates: Partial<LocalProfile>): LocalProfile {
    ensureInitialized();
    const profiles = readStorage<LocalProfile[]>(KEYS.profiles, []);
    const idx = profiles.findIndex((p) => p.uid === uid);
    if (idx === -1) {
      throw new Error('Profile not found');
    }

    if (updates.hallTicket && !this.isHallTicketUnique(updates.hallTicket, uid)) {
      throw new Error('Hall ticket number already exists. Please use a different hall ticket number.');
    }

    const updated: LocalProfile = {
      ...profiles[idx],
      ...updates,
    };
    profiles[idx] = updated;
    writeStorage(KEYS.profiles, profiles);
    emit(LOCAL_EVENTS.profile);
    return updated;
  },

  completeProfile(
    uid: string,
    profileData: {
      fullName: string;
      hallTicket: string;
      phone?: string;
      department?: string;
      academicYear?: string;
    }
  ): LocalProfile {
    ensureInitialized();
    if (profileData.hallTicket && !this.isHallTicketUnique(profileData.hallTicket, uid)) {
      throw new Error('Hall ticket number already exists. Please use a different hall ticket number.');
    }

    const profiles = readStorage<LocalProfile[]>(KEYS.profiles, []);
    const idx = profiles.findIndex((p) => p.uid === uid);
    if (idx === -1) {
      throw new Error('Profile not found');
    }

    const now = new Date().toISOString();
    const profile: LocalProfile = {
      ...profiles[idx],
      ...profileData,
      isProfileComplete: true,
      isFirstTimeLogin: false,
      lastLoginAt: now,
    };

    const activities = readStorage<LocalActivityPoint[]>(KEYS.activities, []);
    const userActivities = activities.filter((a) => a.userId === uid);
    let bonusTotal = 0;

    if (!userActivities.some((a) => /welcome bonus/i.test(a.reason))) {
      activities.unshift({
        id: `bonus-welcome-${uid}-${Date.now()}`,
        userId: uid,
        points: 150,
        reason: 'Welcome bonus for complete profile',
        type: 'bonus',
        createdAt: now,
      });
      bonusTotal += 150;
    }

    if (!userActivities.some((a) => /profile completion/i.test(a.reason))) {
      activities.unshift({
        id: `bonus-complete-${uid}-${Date.now() + 1}`,
        userId: uid,
        points: 50,
        reason: 'Profile completion bonus',
        type: 'bonus',
        createdAt: now,
      });
      bonusTotal += 50;
    }

    if (bonusTotal > 0) {
      profile.activityPoints = (profile.activityPoints || 0) + bonusTotal;
      writeStorage(KEYS.activities, activities);
    }

    profiles[idx] = profile;
    writeStorage(KEYS.profiles, profiles);
    emit(LOCAL_EVENTS.profile);
    return profile;
  },

  addActivityPoint(point: LocalActivityPoint): void {
    ensureInitialized();
    const activities = readStorage<LocalActivityPoint[]>(KEYS.activities, []);
    const profiles = readStorage<LocalProfile[]>(KEYS.profiles, []);
    const profileIdx = profiles.findIndex((p) => p.uid === point.userId);

    const fiveSecondsAgo = Date.now() - 5000;
    const recentDup = activities.some(
      (a) =>
        a.userId === point.userId &&
        a.reason === point.reason &&
        new Date(a.createdAt).getTime() >= fiveSecondsAgo
    );
    if (recentDup) {
      throw new Error('Duplicate claim detected. Please wait before claiming again.');
    }

    if (point.reason.includes('Daily check-in') && profileIdx !== -1) {
      const checkInDate = profiles[profileIdx].dailyClaims?.checkIn;
      if (checkInDate && new Date(checkInDate).toDateString() === new Date().toDateString()) {
        throw new Error('Already claimed today');
      }
    }

    if (point.type === 'bonus' && point.reason.includes('One time reward')) {
      const alreadyClaimed = activities.some(
        (a) => a.userId === point.userId && a.reason === point.reason
      );
      if (alreadyClaimed) {
        throw new Error('One-time reward already claimed');
      }
    }

    const newActivity: LocalActivityPoint = {
      ...point,
      id: point.id || `act-${point.userId}-${Date.now()}`,
      createdAt: point.createdAt || new Date().toISOString(),
    };
    activities.unshift(newActivity);
    writeStorage(KEYS.activities, activities);

    if (profileIdx !== -1) {
      const current = profiles[profileIdx].activityPoints || 0;
      const delta =
        point.type === 'earned' || point.type === 'bonus' ? point.points : -point.points;
      profiles[profileIdx].activityPoints = Math.max(0, current + delta);
      writeStorage(KEYS.profiles, profiles);
    }

    emit(LOCAL_EVENTS.profile);
  },

  adminAddPoints(userId: string, points: number, reason: string, adminId: string = 'admin'): void {
    ensureInitialized();
    const profiles = readStorage<LocalProfile[]>(KEYS.profiles, []);
    const idx = profiles.findIndex((p) => p.uid === userId);
    if (idx === -1) throw new Error('User not found');

    const activities = readStorage<LocalActivityPoint[]>(KEYS.activities, []);
    activities.unshift({
      id: `admin-add-${userId}-${Date.now()}`,
      userId,
      points,
      reason: `[ADMIN] ${reason}`,
      type: 'bonus',
      createdAt: new Date().toISOString(),
      createdBy: adminId,
    });
    writeStorage(KEYS.activities, activities);

    profiles[idx].activityPoints = (profiles[idx].activityPoints || 0) + points;
    writeStorage(KEYS.profiles, profiles);
    emit(LOCAL_EVENTS.profile);
  },

  adminRemovePoints(userId: string, points: number, reason: string, adminId: string = 'admin'): void {
    ensureInitialized();
    const profiles = readStorage<LocalProfile[]>(KEYS.profiles, []);
    const idx = profiles.findIndex((p) => p.uid === userId);
    if (idx === -1) throw new Error('User not found');

    const activities = readStorage<LocalActivityPoint[]>(KEYS.activities, []);
    activities.unshift({
      id: `admin-rem-${userId}-${Date.now()}`,
      userId,
      points,
      reason: `[ADMIN] ${reason}`,
      type: 'penalty',
      createdAt: new Date().toISOString(),
      createdBy: adminId,
    });
    writeStorage(KEYS.activities, activities);

    profiles[idx].activityPoints = Math.max(0, (profiles[idx].activityPoints || 0) - points);
    writeStorage(KEYS.profiles, profiles);
    emit(LOCAL_EVENTS.profile);
  },

  deleteUser(uid: string): void {
    ensureInitialized();
    const profiles = readStorage<LocalProfile[]>(KEYS.profiles, []);
    const target = profiles.find((p) => p.uid === uid);
    if (!target) throw new Error('User not found');
    if (target.role === 'admin') throw new Error('Cannot delete admin users');

    writeStorage(
      KEYS.profiles,
      profiles.filter((p) => p.uid !== uid)
    );
    const activities = readStorage<LocalActivityPoint[]>(KEYS.activities, []);
    writeStorage(
      KEYS.activities,
      activities.filter((a) => a.userId !== uid)
    );
    const accounts = readStorage<StoredAuthAccount[]>(KEYS.accounts, []);
    writeStorage(
      KEYS.accounts,
      accounts.filter((a) => a.uid !== uid)
    );
    emit(LOCAL_EVENTS.profile);
  },

  getUserActivityHistory(uid: string): LocalActivityPoint[] {
    ensureInitialized();
    const activities = readStorage<LocalActivityPoint[]>(KEYS.activities, []);
    return activities
      .filter((a) => a.userId === uid)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  recordDailyClaim(
    uid: string,
    claimType: 'checkIn' | 'profileView' | 'activity' | 'event'
  ): void {
    ensureInitialized();
    const profiles = readStorage<LocalProfile[]>(KEYS.profiles, []);
    const idx = profiles.findIndex((p) => p.uid === uid);
    if (idx === -1) throw new Error('Profile not found');

    const lastClaim = profiles[idx].dailyClaims?.[claimType];
    if (lastClaim && new Date(lastClaim).toDateString() === new Date().toDateString()) {
      throw new Error('Already claimed today');
    }

    profiles[idx] = {
      ...profiles[idx],
      dailyClaims: {
        ...(profiles[idx].dailyClaims || {}),
        [claimType]: new Date().toISOString(),
      },
    };
    writeStorage(KEYS.profiles, profiles);
    emit(LOCAL_EVENTS.profile);
  },

  // ===== EVENTS =====
  getEvents(limit: number = 20): LocalEvent[] {
    ensureInitialized();
    const events = readStorage<LocalEvent[]>(KEYS.events, []);
    return [...events]
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
      .slice(0, limit);
  },

  getUpcomingEvents(limit: number = 10): LocalEvent[] {
    ensureInitialized();
    const now = Date.now();
    const events = readStorage<LocalEvent[]>(KEYS.events, []);
    return events
      .filter((e) => new Date(e.startDate || e.date).getTime() >= now - 6 * 60 * 60 * 1000)
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
      .slice(0, limit);
  },

  createEvent(eventData: Partial<LocalEvent> & { title: string; description: string }): LocalEvent {
    ensureInitialized();
    const events = readStorage<LocalEvent[]>(KEYS.events, []);
    const now = new Date().toISOString();
    const id = `local-event-${Date.now()}`;
    const startDate = eventData.startDate || eventData.date || now;
    const newEvent: LocalEvent = {
      _id: id,
      id,
      title: eventData.title,
      description: eventData.description,
      startDate,
      date: eventData.date || startDate,
      time: eventData.time || eventData.startTime || '10:00',
      startTime: eventData.startTime || eventData.time || '10:00',
      endDate: eventData.endDate || null,
      endTime: eventData.endTime || undefined,
      venue: eventData.venue || eventData.location || 'SRU Campus',
      location: eventData.location || eventData.venue || 'SRU Campus',
      category: eventData.category || 'academic',
      status: eventData.status || 'upcoming',
      maxParticipants: Number(eventData.maxParticipants) || 50,
      currentParticipants: 0,
      registrationLink: eventData.registrationLink || '',
      registeredParticipants: Array.isArray(eventData.registeredParticipants)
        ? eventData.registeredParticipants
        : [],
      createdBy: eventData.createdBy || 'admin',
      organizer: eventData.organizer || 'SRU × AIML Club',
      isActive: true,
      createdAt: now,
      updatedAt: now,
      isLocal: true,
    };
    events.unshift(newEvent);
    writeStorage(KEYS.events, events);
    emit(LOCAL_EVENTS.events);
    return newEvent;
  },

  updateEvent(eventId: string, eventData: Partial<LocalEvent>): LocalEvent {
    ensureInitialized();
    const events = readStorage<LocalEvent[]>(KEYS.events, []);
    const idx = events.findIndex((e) => e._id === eventId || e.id === eventId);
    if (idx === -1) {
      throw new Error(`Event with ID ${eventId} not found`);
    }
    const updated: LocalEvent = {
      ...events[idx],
      ...eventData,
      _id: events[idx]._id,
      id: events[idx].id,
      updatedAt: new Date().toISOString(),
    };
    events[idx] = updated;
    writeStorage(KEYS.events, events);
    emit(LOCAL_EVENTS.events);
    return updated;
  },

  deleteEvent(eventId: string): void {
    ensureInitialized();
    const events = readStorage<LocalEvent[]>(KEYS.events, []);
    const filtered = events.filter((e) => e._id !== eventId && e.id !== eventId);
    if (filtered.length === events.length) {
      throw new Error(`Event with ID ${eventId} not found`);
    }
    writeStorage(KEYS.events, filtered);
    emit(LOCAL_EVENTS.events);
  },

  registerForEvent(eventId: string, userInfo?: Record<string, unknown>) {
    ensureInitialized();
    const events = readStorage<LocalEvent[]>(KEYS.events, []);
    const idx = events.findIndex((e) => e._id === eventId || e.id === eventId);
    if (idx === -1) {
      throw new Error(`Event with ID ${eventId} not found`);
    }
    const event = events[idx];
    const participants = event.registeredParticipants || [];
    if (event.maxParticipants && participants.length >= event.maxParticipants) {
      throw new Error('Event is at full capacity');
    }

    const registration = {
      id: `reg_${Date.now()}`,
      registeredAt: new Date().toISOString(),
      ...(userInfo || {}),
    };

    const updatedEvent: LocalEvent = {
      ...event,
      registeredParticipants: [...participants, registration],
      currentParticipants: participants.length + 1,
      updatedAt: new Date().toISOString(),
    };
    events[idx] = updatedEvent;
    writeStorage(KEYS.events, events);
    emit(LOCAL_EVENTS.events);

    return {
      success: true,
      registration,
      event: updatedEvent,
      totalRegistrations: updatedEvent.registeredParticipants.length,
    };
  },

  resetEvents(): LocalEvent[] {
    ensureInitialized();
    const seeded = createSeedEvents();
    writeStorage(KEYS.events, seeded);
    emit(LOCAL_EVENTS.events);
    return seeded;
  },

  // ===== REDEMPTIONS & REWARD STOCK =====
  getStockCounts(): Record<string, number> {
    ensureInitialized();
    return readStorage<Record<string, number>>(KEYS.stock, {
      'amazon-gift-001': 2,
      'laptop-bag-001': 2,
    });
  },

  getRedemptions(): LocalRedemption[] {
    ensureInitialized();
    return readStorage<LocalRedemption[]>(KEYS.redemptions, []).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  createRedemption(payload: {
    userId: string;
    userName: string;
    userEmail: string;
    rewardId: string;
    rewardName: string;
    pointsCost: number;
    deliveryAddress: string;
    phoneNumber: string;
    notes?: string;
    isLimited?: boolean;
  }): LocalRedemption {
    ensureInitialized();
    const profiles = readStorage<LocalProfile[]>(KEYS.profiles, []);
    const profileIdx = profiles.findIndex((p) => p.uid === payload.userId);
    if (profileIdx === -1) {
      throw new Error('User not found');
    }
    if ((profiles[profileIdx].activityPoints || 0) < payload.pointsCost) {
      throw new Error('Insufficient points');
    }

    const stock = this.getStockCounts();
    if (payload.isLimited && (stock[payload.rewardId] ?? 0) <= 0) {
      throw new Error('Item is out of stock');
    }

    const now = new Date().toISOString();
    const id = `local-redemp-${Date.now()}`;
    const redemption: LocalRedemption = {
      _id: id,
      id,
      userId: payload.userId,
      userName: payload.userName || profiles[profileIdx].fullName || profiles[profileIdx].displayName,
      userEmail: payload.userEmail || profiles[profileIdx].email,
      rewardId: payload.rewardId,
      rewardName: payload.rewardName,
      pointsCost: payload.pointsCost,
      status: 'pending',
      deliveryAddress: payload.deliveryAddress,
      phoneNumber: payload.phoneNumber,
      notes: payload.notes,
      createdAt: now,
      updatedAt: now,
    };

    const redemptions = this.getRedemptions();
    redemptions.unshift(redemption);
    writeStorage(KEYS.redemptions, redemptions);

    if (payload.isLimited && payload.rewardId in stock) {
      stock[payload.rewardId] = Math.max(0, stock[payload.rewardId] - 1);
      writeStorage(KEYS.stock, stock);
    }

    // Deduct points and log transaction
    profiles[profileIdx].activityPoints = Math.max(
      0,
      (profiles[profileIdx].activityPoints || 0) - payload.pointsCost
    );
    writeStorage(KEYS.profiles, profiles);

    const activities = readStorage<LocalActivityPoint[]>(KEYS.activities, []);
    activities.unshift({
      id: `redeem-${id}`,
      userId: payload.userId,
      points: payload.pointsCost,
      reason: `Redeemed: ${payload.rewardName}`,
      type: 'spent',
      createdAt: now,
    });
    writeStorage(KEYS.activities, activities);

    emit(LOCAL_EVENTS.redemptions);
    emit(LOCAL_EVENTS.profile);
    return redemption;
  },

  updateRedemptionStatus(
    redemptionId: string,
    updates: {
      status?: LocalRedemption['status'];
      adminNotes?: string;
      trackingNumber?: string;
      processedBy?: string;
    }
  ): LocalRedemption {
    ensureInitialized();
    const redemptions = this.getRedemptions();
    const idx = redemptions.findIndex((r) => r._id === redemptionId || r.id === redemptionId);
    if (idx === -1) {
      throw new Error('Redemption not found');
    }

    const now = new Date().toISOString();
    const updated: LocalRedemption = {
      ...redemptions[idx],
      ...updates,
      processedDate:
        updates.status && updates.status !== 'pending' ? now : redemptions[idx].processedDate,
      updatedAt: now,
    };
    redemptions[idx] = updated;
    writeStorage(KEYS.redemptions, redemptions);
    emit(LOCAL_EVENTS.redemptions);
    return updated;
  },

  requestRefund(redemptionId: string, userId: string, refundReason: string): LocalRedemption {
    ensureInitialized();
    const redemptions = this.getRedemptions();
    const idx = redemptions.findIndex((r) => r._id === redemptionId || r.id === redemptionId);
    if (idx === -1) throw new Error('Redemption not found');

    const item = redemptions[idx];
    if (item.userId !== userId) throw new Error('Not authorized to request refund for this order');
    if (item.rewardId === 'amazon-gift-001' || item.rewardName.toLowerCase().includes('amazon')) {
      throw new Error('Amazon Gift Cards cannot be refunded');
    }
    if (!['pending', 'processing', 'shipped'].includes(item.status)) {
      throw new Error('Refund requests can only be made for pending, processing, or shipped orders');
    }

    const now = new Date().toISOString();
    const updated: LocalRedemption = {
      ...item,
      originalStatus: item.status,
      status: 'refund_requested',
      refundReason,
      refundRequestedAt: now,
      adminNotes: `Refund requested by user. Reason: ${refundReason}`,
      updatedAt: now,
    };
    redemptions[idx] = updated;
    writeStorage(KEYS.redemptions, redemptions);
    emit(LOCAL_EVENTS.redemptions);
    return updated;
  },

  approveRefund(
    redemptionId: string,
    options: { pointsRefund?: number; penaltyAmount?: number; processedBy?: string }
  ): LocalRedemption {
    ensureInitialized();
    const redemptions = this.getRedemptions();
    const idx = redemptions.findIndex((r) => r._id === redemptionId || r.id === redemptionId);
    if (idx === -1) throw new Error('Redemption not found');

    const item = redemptions[idx];
    if (item.status !== 'refund_requested') {
      throw new Error('This redemption is not requesting a refund');
    }

    const penaltyAmount = options.penaltyAmount ?? 0;
    const refundAmount =
      options.pointsRefund ?? Math.max(0, item.pointsCost - penaltyAmount);
    const now = new Date().toISOString();

    const updated: LocalRedemption = {
      ...item,
      status: 'refund_approved',
      adminNotes: `Refund approved by admin. Refunded: ${refundAmount} points.${
        penaltyAmount ? ` Penalty: ${penaltyAmount} points.` : ''
      }`,
      refundProcessedAt: now,
      refundProcessedBy: options.processedBy || 'Admin',
      refundAmount,
      penaltyAmount,
      updatedAt: now,
    };
    redemptions[idx] = updated;
    writeStorage(KEYS.redemptions, redemptions);

    // Return refunded points to user's profile & log transaction
    if (refundAmount > 0) {
      const profiles = readStorage<LocalProfile[]>(KEYS.profiles, []);
      const pIdx = profiles.findIndex((p) => p.uid === item.userId);
      if (pIdx !== -1) {
        profiles[pIdx].activityPoints = (profiles[pIdx].activityPoints || 0) + refundAmount;
        writeStorage(KEYS.profiles, profiles);
      }
      const activities = readStorage<LocalActivityPoint[]>(KEYS.activities, []);
      activities.unshift({
        id: `refund-${item.id}-${Date.now()}`,
        userId: item.userId,
        points: refundAmount,
        reason: `Refund approved: ${item.rewardName}`,
        type: 'bonus',
        createdAt: now,
        createdBy: options.processedBy || 'Admin',
      });
      writeStorage(KEYS.activities, activities);
      emit(LOCAL_EVENTS.profile);
    }

    emit(LOCAL_EVENTS.redemptions);
    return updated;
  },

  rejectRefund(
    redemptionId: string,
    processedBy: string,
    rejectionReason: string = 'No reason provided.'
  ): LocalRedemption {
    ensureInitialized();
    const redemptions = this.getRedemptions();
    const idx = redemptions.findIndex((r) => r._id === redemptionId || r.id === redemptionId);
    if (idx === -1) throw new Error('Redemption not found');

    const item = redemptions[idx];
    if (item.status !== 'refund_requested') {
      throw new Error('This redemption is not requesting a refund');
    }

    const now = new Date().toISOString();
    const updated: LocalRedemption = {
      ...item,
      status: 'refund_rejected',
      adminNotes: `Refund request rejected by ${processedBy}. ${rejectionReason}`,
      refundProcessedAt: now,
      refundProcessedBy: processedBy,
      updatedAt: now,
    };
    redemptions[idx] = updated;
    writeStorage(KEYS.redemptions, redemptions);
    emit(LOCAL_EVENTS.redemptions);
    return updated;
  },

  seedSampleRedemptions(): LocalRedemption[] {
    ensureInitialized();
    const now = new Date().toISOString();
    const existing = this.getRedemptions();
    const samples: LocalRedemption[] = [
      {
        _id: `sample-redemp-${Date.now()}-1`,
        id: `sample-redemp-${Date.now()}-1`,
        userId: 'demo-student-1',
        userName: 'Demo Student',
        userEmail: 'demo@campus.edu',
        rewardId: 'water-bottle-001',
        rewardName: 'Insulated Water Bottle',
        pointsCost: 10000,
        status: 'pending',
        deliveryAddress: 'Room 204, Hostel Block B, SR University',
        phoneNumber: '+91 9876543210',
        notes: 'Sample local redemption order',
        createdAt: now,
        updatedAt: now,
      },
      {
        _id: `sample-redemp-${Date.now()}-2`,
        id: `sample-redemp-${Date.now()}-2`,
        userId: 'student-kruthik-1',
        userName: 'G Kruthik Roshan',
        userEmail: 'kruthik@sru.edu.in',
        rewardId: 'pen-001',
        rewardName: 'SRUAIML Premium Pen',
        pointsCost: 3000,
        status: 'shipped',
        deliveryAddress: 'IT Block Lab 2, SR University',
        phoneNumber: '+91 9876505678',
        trackingNumber: 'SRU-LOCAL-1042',
        adminNotes: 'Dispatched via campus desk',
        processedBy: 'Admin',
        processedDate: now,
        createdAt: pastDateISO(1),
        updatedAt: now,
      },
    ];
    const updated = [...samples, ...existing];
    writeStorage(KEYS.redemptions, updated);
    emit(LOCAL_EVENTS.redemptions);
    return samples;
  },

  // ===== NOTIFICATIONS =====
  getNotifications(): LocalNotification[] {
    ensureInitialized();
    return readStorage<LocalNotification[]>(KEYS.notifications, []).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  markNotificationAsRead(id: string): LocalNotification[] {
    ensureInitialized();
    const list = this.getNotifications().map((n) =>
      n._id === id ? { ...n, isRead: true } : n
    );
    writeStorage(KEYS.notifications, list);
    emit(LOCAL_EVENTS.notifications);
    return list;
  },

  markAllNotificationsAsRead(): LocalNotification[] {
    ensureInitialized();
    const list = this.getNotifications().map((n) => ({ ...n, isRead: true }));
    writeStorage(KEYS.notifications, list);
    emit(LOCAL_EVENTS.notifications);
    return list;
  },

  deleteNotification(id: string): LocalNotification[] {
    ensureInitialized();
    const list = this.getNotifications().filter((n) => n._id !== id);
    writeStorage(KEYS.notifications, list);
    emit(LOCAL_EVENTS.notifications);
    return list;
  },

  getNotificationHistory(): LocalNotificationHistory[] {
    ensureInitialized();
    return readStorage<LocalNotificationHistory[]>(KEYS.notificationHistory, []);
  },

  sendAdminNotification(payload: {
    title: string;
    message: string;
    type: string;
    recipientsCount: number;
  }): LocalNotificationHistory {
    ensureInitialized();
    const now = new Date().toISOString();
    const categoryMap: Record<string, LocalNotification['category']> = {
      event: 'event',
      announcement: 'club',
      reminder: 'event',
      alert: 'system',
      achievement: 'points',
      academic: 'message',
    };
    const typeMap: Record<string, LocalNotification['type']> = {
      event: 'info',
      announcement: 'info',
      reminder: 'warning',
      alert: 'error',
      achievement: 'success',
      academic: 'info',
    };

    const userNotif: LocalNotification = {
      _id: `local-notif-${Date.now()}`,
      title: payload.title,
      message: payload.message,
      type: typeMap[payload.type] || 'info',
      category: categoryMap[payload.type] || 'club',
      isRead: false,
      createdAt: now,
    };
    const notifications = this.getNotifications();
    notifications.unshift(userNotif);
    writeStorage(KEYS.notifications, notifications);

    const historyEntry: LocalNotificationHistory = {
      id: `hist-${Date.now()}`,
      title: payload.title,
      message: payload.message,
      type: payload.type,
      recipients: payload.recipientsCount,
      sentAt: now,
      status: 'sent',
      readCount: 0,
      clickCount: 0,
    };
    const history = this.getNotificationHistory();
    history.unshift(historyEntry);
    writeStorage(KEYS.notificationHistory, history);

    emit(LOCAL_EVENTS.notifications);
    return historyEntry;
  },

  // ===== HACKATHONS =====
  getHackathons(): Hackathon[] {
    ensureInitialized();
    return readStorage<Hackathon[]>(KEYS.hackathons, []);
  },

  saveHackathons(hackathons: Hackathon[]): void {
    ensureInitialized();
    writeStorage(KEYS.hackathons, hackathons);
    emit(LOCAL_EVENTS.hackathons);
  },

  // ===== CONTACT MESSAGES =====
  submitContactMessage(msg: Omit<LocalContactMessage, 'id' | 'createdAt'>): LocalContactMessage {
    ensureInitialized();
    const messages = readStorage<LocalContactMessage[]>(KEYS.contacts, []);
    const newMessage: LocalContactMessage = {
      ...msg,
      id: `contact-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    messages.unshift(newMessage);
    writeStorage(KEYS.contacts, messages);
    return newMessage;
  },
};
