// Emeris — all prototype data lives here

export type MemberStatus = 'Active' | 'Suspended' | 'Pending';
export type MemberType = 'Student' | 'Staff';

export interface Member {
  id: string;
  name: string;
  type: MemberType;
  status: MemberStatus;
  expires?: string;
  startDate?: string;
}

export interface GymClass {
  id: string;
  name: string;
  day: string;
  date: string;
  time: string;
  duration: string;
  trainer: string;
  location: string;
  capacity: number;
  booked: number;
  description: string;
}

export type EquipmentStatus = 'In service' | 'Out of service' | 'Due service';

export interface Equipment {
  id: string;
  name: string;
  zone: string;
  status: EquipmentStatus;
}

export type TicketPriority = 'High' | 'Medium' | 'Low';
export type TicketStatus = 'In progress' | 'Open' | 'Resolved';

export interface MaintenanceTicket {
  id: string;
  equipment: string;
  equipmentId: string;
  reportedBy: string;
  reportedAt: string;
  reportedDate: string; // ISO-style for downtime calc
  priority: TicketPriority;
  status: TicketStatus;
  faultDescription: string;
  zone: string;
}

export type Role = 'Member' | 'Trainer' | 'Maintenance' | 'Administrator' | 'Scanner';

// ── Members ──────────────────────────────────────────────────────────────────

export const members: Member[] = [
  { id: '2024118834', name: 'Thabo Dlamini',  type: 'Student', status: 'Active',    startDate: '1 Feb 2024',  expires: '30 Nov 2026' },
  { id: '2023094412', name: 'Nomsa Khumalo',  type: 'Student', status: 'Suspended', startDate: '1 Sep 2023',  expires: '30 Nov 2026' },
  { id: '40219',      name: 'Sarah Petersen', type: 'Staff',   status: 'Active',    startDate: '15 Jan 2022', expires: '31 Dec 2026' },
  { id: '2025007731', name: 'Liam Mbeki',     type: 'Student', status: 'Pending' },
  { id: '2024076650', name: 'Priya Naidoo',   type: 'Student', status: 'Active',    startDate: '1 Mar 2024',  expires: '15 Aug 2026' },
];

// ── Classes (week of 10 Aug 2026) ─────────────────────────────────────────────

export const classes: GymClass[] = [
  {
    id: 'cls-1', name: 'HIIT', day: 'Mon', date: '10 Aug', time: '06:30', duration: '45 min',
    trainer: 'Kabelo Mokoena', location: 'Studio 1', capacity: 20, booked: 16,
    description: 'High-intensity interval training with mixed cardio and bodyweight circuits. Suitable for all fitness levels — modifications provided throughout.',
  },
  {
    id: 'cls-2', name: 'Spin', day: 'Wed', date: '12 Aug', time: '12:00', duration: '50 min',
    trainer: 'Lerato Petersen', location: 'Cardio studio', capacity: 20, booked: 20,
    description: 'High-energy indoor cycling to a curated playlist. Intensity is self-paced — ideal for cardio endurance and calorie burn.',
  },
  {
    id: 'cls-3', name: 'Yoga', day: 'Wed', date: '12 Aug', time: '17:00', duration: '60 min',
    trainer: 'Ayanda Sithole', location: 'Studio 2', capacity: 20, booked: 11,
    description: 'Vinyasa flow yoga focusing on flexibility, breathwork and mindfulness. Props available. All levels welcome.',
  },
  {
    id: 'cls-4', name: 'Strength basics', day: 'Wed', date: '12 Aug', time: '18:30', duration: '55 min',
    trainer: 'Kabelo Mokoena', location: 'Weights floor', capacity: 15, booked: 12,
    description: 'Introduction to free weights and resistance machines. Focuses on correct form for compound lifts: squat, deadlift, press and row.',
  },
];

// Thabo bookings / waitlist
export const thaboBookings = ['cls-3'];
export const thaboWaitlist: Record<string, number> = { 'cls-2': 3 };

// Past classes for My Bookings
export const thaboPastBookings = [
  { id: 'cls-p1', name: 'HIIT', day: 'Mon', date: '3 Aug', time: '06:30', location: 'Studio 1', trainer: 'Kabelo Mokoena' },
  { id: 'cls-p2', name: 'Yoga', day: 'Wed', date: '5 Aug', time: '17:00', location: 'Studio 2', trainer: 'Ayanda Sithole' },
];

// Class attendees (register data)
export interface ClassAttendee {
  id: string;
  name: string;
  type: MemberType;
}

export const classAttendees: Record<string, ClassAttendee[]> = {
  'cls-1': [
    { id: '2024118834', name: 'Thabo Dlamini',    type: 'Student' },
    { id: '40219',      name: 'Sarah Petersen',   type: 'Staff'   },
    { id: '2024076650', name: 'Priya Naidoo',     type: 'Student' },
    { id: 'A001',       name: 'Sipho Mokoena',    type: 'Student' },
    { id: 'A002',       name: 'Zanele Dube',      type: 'Student' },
    { id: 'A003',       name: 'Keegan Adams',     type: 'Staff'   },
    { id: 'A004',       name: 'Fatima Osman',     type: 'Student' },
    { id: 'A005',       name: 'James van der Berg', type: 'Student' },
    { id: 'A006',       name: 'Lerato Sithole',   type: 'Student' },
    { id: 'A007',       name: 'Mpho Khumalo',     type: 'Student' },
    { id: 'A008',       name: 'Ayesha Gani',      type: 'Student' },
    { id: 'A009',       name: 'Ross McLaren',     type: 'Staff'   },
    { id: 'A010',       name: 'Nandi Zulu',       type: 'Student' },
    { id: 'A011',       name: 'David Coetzee',    type: 'Student' },
    { id: 'A012',       name: 'Tumi Nkosi',       type: 'Student' },
    { id: 'A013',       name: 'Zoe Petersen',     type: 'Student' },
  ],
  'cls-4': [
    { id: '2025007731', name: 'Liam Mbeki',       type: 'Student' },
    { id: '40219',      name: 'Sarah Petersen',   type: 'Staff'   },
    { id: 'B001',       name: 'Ama Owusu',        type: 'Student' },
    { id: 'B002',       name: 'Chris van Wyk',    type: 'Student' },
    { id: 'B003',       name: 'Naledi Moagi',     type: 'Student' },
    { id: 'B004',       name: 'Tariq Mahomed',    type: 'Student' },
    { id: 'B005',       name: 'Hannah Steyn',     type: 'Student' },
    { id: 'B006',       name: 'Siyanda Mthembu',  type: 'Student' },
    { id: 'B007',       name: 'Kim Botha',        type: 'Staff'   },
    { id: 'B008',       name: 'Ntombi Vilakazi',  type: 'Student' },
    { id: 'B009',       name: 'Ruan Nel',         type: 'Student' },
    { id: 'B010',       name: 'Grace Okafor',     type: 'Student' },
  ],
};

// ── Equipment ─────────────────────────────────────────────────────────────────

export const equipment: Equipment[] = [
  { id: 'EQ-0142', name: 'Treadmill 4',     zone: 'Cardio',        status: 'Out of service' },
  { id: 'EQ-0088', name: 'Leg press',       zone: 'Weights floor', status: 'In service' },
  { id: 'EQ-0121', name: 'Rower 2',         zone: 'Cardio',        status: 'Due service' },
  { id: 'EQ-0155', name: 'Cable crossover', zone: 'Weights floor', status: 'Out of service' },
];

// ── Maintenance tickets ───────────────────────────────────────────────────────

export const tickets: MaintenanceTicket[] = [
  {
    id: 'MT-3081', equipment: 'Treadmill 4', equipmentId: 'EQ-0142',
    reportedBy: 'Thabo Dlamini', reportedAt: '5 Aug 14:12', reportedDate: '2026-08-05',
    priority: 'High', status: 'In progress', zone: 'Cardio',
    faultDescription: 'Motor making grinding sound, belt slipping on incline. Error code E-03 displayed on the console. Unit unsafe to use.',
  },
  {
    id: 'MT-3079', equipment: 'Cable crossover', equipmentId: 'EQ-0155',
    reportedBy: 'Nomsa Khumalo', reportedAt: '4 Aug 09:40', reportedDate: '2026-08-04',
    priority: 'Medium', status: 'Open', zone: 'Weights floor',
    faultDescription: 'Cable has snapped on the right-hand pulley. Cannot perform cable exercises safely. Left-hand side still operational.',
  },
  {
    id: 'MT-3074', equipment: 'Rower 2', equipmentId: 'EQ-0121',
    reportedBy: 'Sarah Petersen', reportedAt: '2 Aug 16:05', reportedDate: '2026-08-02',
    priority: 'Low', status: 'Open', zone: 'Cardio',
    faultDescription: 'Unusual resistance when pulling on recovery stroke. Monitor flickering intermittently at high intensity settings.',
  },
];

// ── Facility ──────────────────────────────────────────────────────────────────

export const facility = {
  capacity: 180,
  current: 148,
  alertThreshold: 160,
};

export const areaOccupancy = [
  { area: 'Cardio',        status: 'Quiet',             pct: 30 },
  { area: 'Weights floor', status: 'Busy',              pct: 78 },
  { area: 'Studio 1',     status: 'Class in progress',  pct: 80 },
  { area: 'Studio 2',     status: 'Quiet',              pct: 15 },
];

export const hourlyOccupancy = [
  { hour: '6',  label: '6am',  pct: 45 },
  { hour: '7',  label: '7am',  pct: 65 },
  { hour: '8',  label: '8am',  pct: 55 },
  { hour: '9',  label: '9am',  pct: 40 },
  { hour: '10', label: '10am', pct: 30 },
  { hour: '11', label: '11am', pct: 35 },
  { hour: '12', label: '12pm', pct: 62 },
  { hour: '13', label: '1pm',  pct: 72 },
  { hour: '14', label: '2pm',  pct: 48 },
  { hour: '15', label: '3pm',  pct: 36 },
  { hour: '16', label: '4pm',  pct: 52 },
  { hour: '17', label: '5pm',  pct: 82 },
  { hour: '18', label: '6pm',  pct: 88 },
  { hour: '19', label: '7pm',  pct: 66 },
  { hour: '20', label: '8pm',  pct: 38 },
  { hour: '21', label: '9pm',  pct: 18 },
];

// ── Management totals ─────────────────────────────────────────────────────────

export const managementStats = {
  activeMembers: 1284,
  checkInsToday: 312,
  classFillRate: 86,
  outOfService: 4, // base value — computed dynamically in Admin from equipmentStatus
};

// ── Workouts ──────────────────────────────────────────────────────────────────

export interface Exercise {
  name: string;
  sets: number;
  reps: number;
  weight: number;
}

export interface WorkoutEntry {
  id: string;
  date: string;
  type: string;
  exercises: Exercise[];
  notes: string;
}

export const workoutHistory: WorkoutEntry[] = [
  {
    id: 'w1', date: '8 Aug 2026', type: 'Strength',
    exercises: [
      { name: 'Squat', sets: 4, reps: 8, weight: 80 },
      { name: 'Bench press', sets: 3, reps: 10, weight: 60 },
      { name: 'Deadlift', sets: 3, reps: 6, weight: 100 },
    ],
    notes: 'Good session — hit a new PB on deadlift',
  },
  {
    id: 'w2', date: '6 Aug 2026', type: 'HIIT',
    exercises: [
      { name: 'Burpees', sets: 5, reps: 12, weight: 0 },
      { name: 'Box jumps', sets: 4, reps: 10, weight: 0 },
      { name: 'Mountain climbers', sets: 4, reps: 20, weight: 0 },
    ],
    notes: '',
  },
  {
    id: 'w3', date: '4 Aug 2026', type: 'Strength',
    exercises: [
      { name: 'Pull-ups', sets: 4, reps: 8, weight: 0 },
      { name: 'Barbell row', sets: 3, reps: 10, weight: 55 },
      { name: 'Overhead press', sets: 3, reps: 8, weight: 45 },
    ],
    notes: '',
  },
];

export const weeklySessionData = [
  { week: 'w/c 30 Jun', sessions: 3 },
  { week: 'w/c 7 Jul',  sessions: 4 },
  { week: 'w/c 14 Jul', sessions: 2 },
  { week: 'w/c 21 Jul', sessions: 4 },
  { week: 'w/c 28 Jul', sessions: 3 },
  { week: 'w/c 4 Aug',  sessions: 3 },
];

// ── Fitness goals ─────────────────────────────────────────────────────────────

export const fitnessGoals = [
  { id: 'g1', name: 'Weekly sessions', target: 4, current: 3, unit: 'sessions/wk' },
  { id: 'g2', name: 'Squat 1RM',       target: 120, current: 80, unit: 'kg' },
  { id: 'g3', name: 'Run 5 km',        target: 5,   current: 3.2, unit: 'km' },
];

// ── Campus challenges ─────────────────────────────────────────────────────────

export const challenges = [
  {
    id: 'ch1',
    name: '30-Day Streak',
    description: 'Check in to the gym every weekday for 30 days',
    closes: '31 Aug 2026',
    participants: 47,
    leaderboard: [
      { name: 'Sipho Dlamini',  score: 28, me: false },
      { name: 'Ayanda Nkosi',   score: 26, me: false },
      { name: 'Thabo Dlamini',  score: 24, me: true },
      { name: 'Lerato Khumalo', score: 22, me: false },
      { name: 'Priya Naidoo',   score: 21, me: false },
    ],
    rules: 'Must scan in at the turnstile. Missed weekdays reset your streak. Top 3 win gym merchandise vouchers worth R500.',
  },
  {
    id: 'ch2',
    name: 'October Fitness Month',
    description: 'Log 20 workouts during October. Any workout type counts.',
    closes: '31 Oct 2026',
    participants: 132,
    leaderboard: [
      { name: 'Priya Naidoo',   score: 18, me: false },
      { name: 'Kabelo Sithole', score: 17, me: false },
      { name: 'Nomsa Khumalo',  score: 15, me: false },
      { name: 'Thabo Dlamini',  score: 12, me: true },
      { name: 'Sarah Petersen', score: 11, me: false },
    ],
    rules: 'Each logged workout earns 1 point. Maximum 1 point per day. Prizes for top 10 finishers at month end.',
  },
  {
    id: 'ch3',
    name: 'Campus 5K',
    description: 'Complete a 5 km run logged via the app any time this month',
    closes: '31 Aug 2026',
    participants: 89,
    leaderboard: [
      { name: 'Ayanda Nkosi',   score: 24, me: false },
      { name: 'Sipho Dlamini',  score: 26, me: false },
      { name: 'Sarah Petersen', score: 28, me: false },
      { name: 'Thabo Dlamini',  score: 32, me: true },
    ],
    rules: 'Log a cardio workout of 5 km or more. Best time wins. Ties broken by date of run.',
  },
];

// ── Signed-in users per role ──────────────────────────────────────────────────

export const signedInUsers: Record<Role, string> = {
  Member:        'Thabo Dlamini',
  Trainer:       'Kabelo Mokoena',
  Maintenance:   'Kagiso Sithole',
  Administrator: 'Ayesha Ndlovu',
  Scanner:       'Turnstile',
};
