# Shared Dashboard

A modern admin dashboard built with Astro, React, and TypeScript. This application provides a secure authentication system and administrative interface for managing data and users.

## Features

- **Modern Tech Stack**: Built with Astro 5, React 19, and TypeScript
- **Authentication System**: Secure login with JWT token management
- **Admin Dashboard**: Protected admin interface with sidebar navigation
- **Form Management**: React Hook Form with Zod validation
- **UI Components**: shadcn/ui components with Tailwind CSS styling
- **API Integration**: Axios-based API client with interceptors and error handling
- **Responsive Design**: Mobile-first responsive layout

## Tech Stack

- **Framework**: Astro 5.14.1
- **Frontend**: React 19.1.1 with TypeScript
- **Styling**: Tailwind CSS 4.1.13
- **Forms**: React Hook Form 7.63.0 with Zod validation
- **UI Components**: Radix UI primitives with custom shadcn/ui components
- **HTTP Client**: Axios 1.12.2
- **Icons**: Lucide React & React Icons

## Project Structure

```
src/
├── api/           # API service layer
│   ├── auth.ts    # Authentication services
│   └── index.ts   # Axios configuration
├── components/    # React components
│   ├── forms/     # Form components
│   └── ui/        # shadcn/ui components
├── layouts/       # Astro layouts
├── pages/         # Astro pages and API routes
├── styles/        # Global styles
└── middleware.ts  # Authentication middleware
```

## Environment Variables

Create a `.env` file with the following variables:

```env
API_URL=https://your-backend-api.com/api
PUBLIC_API_BASE_URL=https://your-backend-api.com/api
filestack=your-filestack-key
```

**Note**: Use `PUBLIC_` prefix for client-side accessible variables in Astro.

## Getting Started

1. **Install dependencies**:
   ```bash
   pnpm install
   ```

2. **Start development server**:
   ```bash
   pnpm dev
   ```

3. **Build for production**:
   ```bash
   pnpm build
   ```

## Authentication Flow

1. User submits login form with email/password
2. AuthService makes API call to backend `/login` endpoint
3. On success, JWT token is stored in secure HTTP-only cookies
4. Middleware protects admin routes and validates authentication
5. Authenticated users can access `/admin` dashboard

## API Integration

The application uses a layered API architecture:

- **AuthService**: Handles authentication operations
- **API Client**: Configured axios instance with interceptors
- **Middleware**: Server-side authentication checks
- **Error Handling**: Centralized error processing and user feedback

## Todo

- [ ] **Add Nano Store**: Implement @nanostores/react for global state management
- [ ] **Fix Authentication Store**: Set authenticated user data to the store after successful login
