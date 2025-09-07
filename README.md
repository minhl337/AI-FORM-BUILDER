# Form Builder

A full-stack web application for creating custom forms with sections and fields. Admins can create forms and share them via public URLs for anyone to fill out.

## Features

### Admin Features

- **Authentication**: Login with hardcoded credentials (admin/password123)
- **Form Creation**: Create forms with up to 2 sections and up to 3 fields per section
- **Field Types**: Support for 10 different field types (text, email, number, phone, date, textarea, select, checkbox, radio, URL)
- **Form Management**: View all created forms with submission counts and public links
- **Form Deletion**: Delete forms and all associated data

### Public Features

- **Public Forms**: Access forms via unique public URLs (`/form/[uuid]`)
- **Form Submission**: Fill out and submit forms with validation
- **Confirmation**: Success message after form submission

### AI Integration (Ready for Implementation)

- **AI Form Generation**: Placeholder for OpenAI integration to auto-generate section and field ideas
- **Structured Output**: Ready to parse AI responses into form structure

## Tech Stack

- **Frontend**: Next.js 15 with App Router, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Prisma ORM with SQLite
- **Authentication**: Session-based with cookies
- **Styling**: Tailwind CSS for responsive design

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. **Clone and navigate to the project**:

   ```bash
   cd form-builder
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Set up the database**:

   ```bash
   npx prisma generate
   npx prisma db push
   npm run seed
   ```

4. **Start the development server**:

   ```bash
   npm run dev
   ```

5. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

### Demo Credentials

- **Username**: `admin`
- **Password**: `password123`

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── admin/             # Admin dashboard pages
│   │   ├── forms/         # Form management
│   │   └── layout.tsx     # Admin layout with auth
│   ├── api/               # API routes
│   │   ├── admin/         # Admin-only endpoints
│   │   ├── auth/          # Authentication endpoints
│   │   └── forms/         # Public form endpoints
│   ├── form/[uuid]/       # Public form pages
│   ├── login/             # Login page
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── FormBuilder.tsx    # Form creation interface
│   └── PublicForm.tsx     # Public form display
├── lib/                   # Utilities
│   ├── auth.ts           # Authentication helpers
│   └── db.ts             # Database connection
└── middleware.ts          # Route protection

prisma/
├── schema.prisma         # Database schema
└── dev.db               # SQLite database

scripts/
└── seed.ts              # Database seeding
```

## Database Schema

The application uses the following main entities:

- **Admin**: User accounts for form management
- **Form**: Form definitions with title, description, and UUID
- **Section**: Form sections (max 2 per form)
- **Field**: Form fields (max 3 per section) with various types
- **Submission**: Form submissions from public users
- **Response**: Individual field responses

## API Endpoints

### Authentication

- `POST /api/auth/login` - Admin login
- `POST /api/auth/logout` - Admin logout

### Admin Forms

- `GET /api/admin/forms` - List all forms
- `POST /api/admin/forms` - Create new form
- `DELETE /api/admin/forms/[id]` - Delete form

### Public Forms

- `GET /api/forms/[uuid]` - Get form by UUID
- `POST /api/forms/[uuid]/submit` - Submit form responses

## Field Types

The form builder supports 10 different field types:

1. **TEXT** - Single line text input
2. **EMAIL** - Email input with validation
3. **NUMBER** - Numeric input
4. **PHONE** - Phone number input
5. **DATE** - Date picker
6. **TEXTAREA** - Multi-line text input
7. **SELECT** - Dropdown selection
8. **CHECKBOX** - Single checkbox
9. **RADIO** - Radio button group
10. **URL** - URL input with validation

## AI Integration Points

The application is prepared for OpenAI integration with the following structure:

### Ready for Implementation

- **AI Generation Button**: Placeholder in FormBuilder component
- **API Endpoint**: Ready for `/api/admin/forms/generate` endpoint
- **Structured Parsing**: Ready to parse AI responses into form structure
- **Environment Variable**: Ready for `OPENAI_API_KEY`

### Implementation Plan

1. Add OpenAI API integration to generate form suggestions
2. Parse AI responses into section and field structures
3. Integrate with existing form builder interface
4. Add error handling and fallback options

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run seed` - Seed database with admin user

### Database Management

- `npx prisma generate` - Generate Prisma client
- `npx prisma db push` - Push schema changes to database
- `npx prisma studio` - Open Prisma Studio (database GUI)

## Deployment

The application can be deployed to any platform that supports Next.js:

1. **Vercel** (recommended):

   ```bash
   npm run build
   # Deploy to Vercel
   ```

2. **Other platforms**:
   - Ensure Node.js 18+ is available
   - Set up SQLite database or migrate to PostgreSQL
   - Configure environment variables if needed

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).
