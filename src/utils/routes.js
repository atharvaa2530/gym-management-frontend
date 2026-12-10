export const ROUTES = {
  HOME: '/',
  PROGRAMS: '/programs',
  TRAINERS: '/trainers',
  TRAINER_DETAIL: '/trainers/:trainerId',
  MEMBERSHIP: '/membership',
  SCHEDULE: '/schedule',
  EVENTS: '/events',
  EVENT_DETAIL: '/events/:eventId',
  FACILITIES: '/facilities',
  JOIN: '/join',
  FIND_MY_PATH: '/find-my-path',
  AUTH: '/auth',
  PAYMENTS: '/payments',
  MEMBER_DASHBOARD: '/member',
  ADMIN_DASHBOARD: '/admin',
};

export const PRIMARY_NAV_ITEMS = [
  { label: 'Home', to: ROUTES.HOME, end: true },
  { label: 'Programs', to: ROUTES.PROGRAMS },
  { label: 'Trainers', to: ROUTES.TRAINERS },
  { label: 'Membership', to: ROUTES.MEMBERSHIP },
  { label: 'Schedule', to: ROUTES.SCHEDULE },
  { label: 'Events', to: ROUTES.EVENTS },
  { label: 'Facilities', to: ROUTES.FACILITIES },
  { label: 'Payments', to: ROUTES.PAYMENTS },
];

export const PORTAL_NAV_ITEMS = [
  {
    label: 'Member Portal',
    sub: 'Athletes & Subscribers',
    to: ROUTES.MEMBER_DASHBOARD,
    tag: 'MEMBER',
  },
  {
    label: 'Staff Portal',
    sub: 'Trainers, Dietitians, Reception & Staff',
    to: ROUTES.ADMIN_DASHBOARD,
    tag: 'STAFF',
  },
];

export const PATH_NODES = [
  { key: 'goal', label: 'Goal', code: '01' },
  { key: 'plan', label: 'Plan', code: '02' },
  { key: 'trainer', label: 'Trainer', code: '03' },
  { key: 'schedule', label: 'Schedule', code: '04' },
];
