# Portal Web Application

Next.js 14+ frontend for the Internal Operations & Team Management Portal.

## 🚀 Quick Start

### Install Dependencies

```bash
npm install
```

### Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## 📱 Features

### Authentication
- Login page (no signup)
- JWT token management
- Automatic token refresh
- Role-based routing

### Employee App
- Mobile-first design with bottom tabs
- Dashboard with salary widgets
- Attendance marking
- Daily order submission
- Refund requests with file upload
- Coupon generation and honoring
- Warnings management

### Manager App
- Same mobile interface as employees
- Additional manager pages
- Team management features

### Admin Dashboard
- Desktop layout with sidebar
- Analytics and charts
- User management
- Data purge operations

## 🎨 UI Components

Built with:
- Tailwind CSS for styling
- Custom component library (shadcn/ui style)
- lucide-react for icons
- react-hot-toast for notifications

## 📦 Key Dependencies

- Next.js 14 (App Router)
- React Query for data fetching
- React Hook Form for forms
- Zod for validation
- Axios for API calls

## 🔐 Route Protection

All routes are protected by:
- Authentication check
- Role-based access control
- Automatic redirects

## 📱 Mobile Experience

- Bottom tab navigation on mobile
- Touch-friendly interfaces
- Full-screen layouts
- Responsive design

## 🖥️ Desktop Experience

- Admin sidebar navigation
- Wide data layouts
- Hover states
- Keyboard navigation



