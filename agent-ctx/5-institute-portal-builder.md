# Task 5: InstitutePortal Rebuild

## Summary
Completely rewrote `/home/z/my-project/src/components/teachus/InstitutePortal.tsx` from 1008 lines to 1284 lines with comprehensive mock data and full functionality for all 8 tabs.

## Changes Made

### Mock Data Expanded
- **10 students** with full details (name, email, phone, grade, section, attendance, fees, rollNo, parentName, address, joinDate)
- **5 teachers** with subjects, ratings, qualifications, experience, schedules
- **6 courses** with enrollment data, categories, levels, fees
- **3 batches** with timing, grades, days info
- **5-day timetable** with 6 slots per day (subject, teacher, room)
- **4 fee items** with collection progress, applicable classes, due dates
- **6 billing records** for subscription history
- **6 recent activities** for the dashboard
- Verification status set to **verified** (with CBSE affiliation)
- Branding settings with color pickers

### All 8 Tabs Fully Functional

1. **Dashboard** - Stat cards, enrollment trend chart (CSS bars with hover), recent activities, quick actions, fee collection summary with progress bar
2. **Students** - Search + grade filter + fee filter, student list table, add student form with validation & toast, student detail with enrolled courses, promote/transfer screens
3. **Teachers** - Teacher cards, add teacher form with validation, teacher detail (subjects, courses, schedule), assign course action
4. **Academic** - Sub-tab navigation (courses/batches/timetable), create course dialog, create batch dialog, assign teacher, visual timetable grid with room info
5. **Fees** - Fee structure table with progress bars, create fee form (title, amount, due date, applicable classes, description), collections with receipts, pending payments with remind action
6. **Verification** - Verified status display with CBSE affiliation, document upload with status tracking, verification ID and review date
7. **Subscription** - Professional plan with usage stats (students, teachers, courses, storage), plan features, upgrade screen, billing history with download
8. **Settings** - Institute profile, branding (logo, colors, domain), notification preferences with switches, integrations (Google Classroom, Zoom, WhatsApp, Tally), user management table, danger zone

### Interactive Elements
- All forms validate required fields and show toast feedback
- Add Student/Teacher forms use controlled local state
- Fee creation form has title, amount, due date, applicable classes, description
- Toast notifications for all actions (add, create, save, upload, remind)
- Filters for student list (search, grade, fee status)
- Document upload toggles with status badges
- Branding color pickers with live preview

### Technical Details
- Uses `useAppStore` for navigation (`setCurrentTab`, `setCurrentScreen`)
- Uses `useToast` for all user feedback
- No recharts - all charts are Tailwind CSS div-based
- Indian education context (INR, Indian names, CBSE, roll numbers)
- Emerald/teal color scheme throughout
- Responsive design with mobile-first approach
- File size: 1284 lines (under 1600 line limit)
- Zero lint errors
