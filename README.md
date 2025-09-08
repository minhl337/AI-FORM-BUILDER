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

  **Configure Environment**:

  ```bash
  # Create .env.local file
  cp .env.example .env.local

  # Add your OpenAI API key
  OPENAI_API_KEY=your_openai_api_key_here
  ```

- **Invalid Responses**: Fallback to safe defaults for malformed AI responses

## Next Steps

To complete the AI integration setup:

1. **Get OpenAI API Key**:

   - Sign up at [OpenAI Platform](https://platform.openai.com/)
   - Navigate to API Keys section
   - Create a new secret key
   - Copy the key (starts with `sk-`)

2. **Configure Environment Variables**:

   ```bash
   # Create .env.local file in your project root
   echo "OPENAI_API_KEY=your_actual_api_key_here" > .env.local
   ```

3. **Test the Integration**:

   - Start your development server: `npm run dev`
   - Go to `/admin/forms/new`
   - Try generating a form with prompts like:
     - "A job application form"
     - "A customer feedback survey"
     - "An event registration form"
     - "A contact form for a restaurant"

4. **Monitor Usage**:
   - Check your OpenAI dashboard for API usage and costs
   - Each form generation typically costs $0.001-0.002
   - Consider implementing usage limits for production

This project is open source and available under the [MIT License](LICENSE).
