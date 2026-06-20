# Task 11 - Common Entry/Auth/Error Screens

## Summary
Built comprehensive common screens for TeachUs Connect including OTP verification, password recovery, legal pages, about page, and error states.

## Files Created
- `/src/components/teachus/CommonScreens.tsx` - Main component with all common/system screens

## Files Updated
- `/src/components/teachus/AuthForm.tsx` - Added forgot password link, terms/privacy links, role-specific benefits panel
- `/src/components/teachus/LandingPage.tsx` - Added Hidayah Connect, Secure Learning, Student/Tutor Benefits sections, footer legal links
- `/src/app/page.tsx` - Added handling for new views (otp, forgot-password, reset-password, terms, privacy, refund-policy, community-guidelines, about, error)
- `/src/components/teachus/ParentPortal.tsx` - Fixed conditional useState hooks
- `/src/components/teachus/InstitutePortal.tsx` - Fixed conditional useState hook, added MapPin import

## Architecture
- CommonScreens uses a switch on `currentView` to render the appropriate sub-screen
- Each sub-screen is a standalone functional component
- ScrollableContentScreen is a shared layout for legal/policy pages
- Error screen dynamically renders based on `errorType` from the store
- Navigation uses `navigate()` from useAppStore for all view transitions

## Key Decisions
- Derived `canResend` from `countdown === 0` instead of separate state to avoid setState-in-effect
- Used InputOTP shadcn/ui component for OTP input
- Password strength calculated from 5 criteria (length x2, uppercase, numbers, special chars)
- Role benefits panel shown only in register mode on desktop (hidden on mobile)
- Footer legal links navigate to dedicated views via store navigation
