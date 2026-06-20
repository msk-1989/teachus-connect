# Task 9+10 - Frontend Builder: Parent + Institute Portals

## Task
Create ParentPortal and InstitutePortal components for TeachUs Connect.

## Work Completed

### Files Created
1. `/home/z/my-project/src/components/teachus/ParentPortal.tsx` (~1000 lines)
2. `/home/z/my-project/src/components/teachus/InstitutePortal.tsx` (~1100 lines)

### ParentPortal.tsx - 6 Tabs
- **Dashboard**: Welcome, 4 stat cards (Children, Avg Progress, Pending Fees, Events), children overview cards, recent notifications
- **Progress**: Child selector, course progress bars, radar chart, grades/assignments table
- **Attendance**: Child selector, 4 stat cards, monthly calendar grid (color-coded), attendance history table
- **Fees**: 4 summary cards, fee details table with Pay button, payment history
- **Messages**: Embedded ChatPanel component
- **Profile**: Personal info form, children management with Add Child dialog, notification preferences

### InstitutePortal.tsx - 6 Tabs
- **Dashboard**: Welcome, 4 stat cards, enrollment trend LineChart, recent activities, quick action cards
- **Students**: Search, Import dialog, Add Student dialog, student table with avatar/actions
- **Teachers**: Search, Add Teacher dialog, teacher table with rating/status/assign subject
- **Academic**: Sub-tabs (Courses grid, Timetable weekly grid, Batches with progress bars)
- **Finance**: 4 financial cards, revenue/payouts AreaChart, Create Fee dialog, fee collection table, payout history
- **Settings**: Institute info form with logo, subscription plan with capacity bars, integration settings

### Technical Approach
- Sub-components defined OUTSIDE main component to satisfy `react-hooks/static-components` lint rule
- Shared data interfaces (`ParentData`, `InstituteData`) passed as props to sub-components
- Lazy useState initializer for forms (no setState in useEffect)
- All data fetching via `useEffect` + `fetch()` with loading skeletons
- Emerald/teal color scheme (NO indigo/blue)
- Responsive design with sm/md/lg breakpoints
- recharts for all charts (RadarChart, LineChart, AreaChart)

### Lint Results
- 0 errors, 0 warnings

### API Integrations
- `/api/students`, `/api/attendance`, `/api/fees`, `/api/enrollments`, `/api/notifications` (ParentPortal)
- `/api/students?instituteId=`, `/api/teachers`, `/api/fees?instituteId=`, `/api/payouts`, `/api/courses?instituteId=` (InstitutePortal)
