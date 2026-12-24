# Green Flyers - Environment Configuration Guide

## Overview
This project requires environment variables to be configured for proper functionality. These variables control API endpoints, third-party service integrations, and application settings.

## Environment Variables

### API & Backend Configuration

#### `VITE_API_URL`
- **Current**: `/green-flyers-backend.../Redux` (Production)
- **Purpose**: Base URL for backend API endpoints
- **Status**: Configured for production environment
- **Example**: `https://your-backend-domain.com.../Redux` or `.../Redux` (if running on same server)

#### `VITE_IMAGE_API_URL`
- **Current**: `/green-flyers-backend/storage/app/public/` (Production)
- **Purpose**: URL for accessing stored images and media files
- **Status**: Configured for production environment
- **Example**: `https://your-backend-domain.com/storage/app/public/` or `/storage/app/public/`

#### `VITE_BACKEND_URL`
- **Current**: `/green-flyers-backend` (Production)
- **Purpose**: Main backend server URL (used for general backend communication)
- **Status**: Configured for production environment
- **Example**: `https://your-backend-domain.com` or `/api`

#### `VITE_BASE_URL`
- **Current**: `/` (Production - Root Path)
- **Purpose**: Base path/context for the application routing
- **Status**: Configured for production environment (deployed at root)
- **Example**: `/` (root), `/green-flyers/` or `/app/`

#### `VITE_DOMAIN_URL`
- **Current**: `https://greenflyers.club/` (Production)
- **Purpose**: Production domain URL of the application
- **Status**: Configured for production environment
- **Example**: `https://yourdomain.com/`

### Third-Party Service Credentials

#### `VITE_GOOGLE_CLIENT_ID`
- **Purpose**: Google OAuth 2.0 Client ID for Google authentication
- **Action Required**: Replace with your own Google Client ID
- **How to get**: [Google Cloud Console](https://console.cloud.google.com/)

#### `VITE_GOOGLE_TIM_API_KEY`
- **Purpose**: Google Maps/Travel API Key for mapping and travel features
- **Action Required**: Replace with your own Google API key
- **How to get**: [Google Cloud Console](https://console.cloud.google.com/)

#### `VITE_SITE_KEY`
- **Purpose**: reCAPTCHA Site Key for form protection
- **Action Required**: Replace with your own reCAPTCHA Site Key
- **How to get**: [Google reCAPTCHA](https://www.google.com/recaptcha/admin)

### Contact Configuration

#### `VITE_CONTACT_TO_EMAIL`
- **Current**: `greenflyersclub.India@gmail.com`
- **Purpose**: Email address where contact form submissions are sent
- **Action Required**: Update to your contact email address
- **Example**: `your-email@yourdomain.com`

## Setup Instructions

1. **Create a `.env` file** in the project root (if not already present)

2. **Copy the environment variables** from the example above and update each value:
   ```bash
   cp .env.example .env  # If .env.example exists
   ```

3. **Update all variables** based on your specific setup:
   - API endpoints (development, staging, or production)
   - Third-party service credentials
   - Domain configuration
   - Contact email

4. **For Development:**
   - Update API URLs to point to your local/dev backend
   - Use development credentials for OAuth and reCAPTCHA

5. **For Production:**
   - Update all URLs to production endpoints
   - Use production credentials for OAuth, APIs, and reCAPTCHA
   - Ensure `VITE_DOMAIN_URL` matches your production domain

## Important Notes

⚠️ **Security:**
- Never commit `.env` file with real credentials to version control
- Keep API keys and credentials secure
- Use different credentials for development, staging, and production environments

⚠️ **Testing:**
- Ensure all API endpoints are accessible and responding correctly
- Test OAuth flows with configured credentials
- Verify reCAPTCHA keys are properly configured

## Technology Stack

- **Frontend Framework**: React with Vite
- **State Management**: Redux
- **Styling**: CSS
- **Build Tool**: Vite
- **Authentication**: Google OAuth, LinkedIn OAuth
- **Maps**: Google Maps API
- **Form Protection**: Google reCAPTCHA

## Project Structure

```
src/
├── api/                    # API service configurations
├── components/             # React components
├── dashboard/              # User and Admin dashboards
├── Pages/                  # Page components
├── slices/                 # Redux slices
└── utils/                  # Utility functions
```

## Running the Application

```bash
# Install dependencies
npm install

# Development server with configured .env
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Troubleshooting

- **API Connection Issues**: Verify `VITE_API_URL` and `VITE_BACKEND_URL` are correct
- **Image Loading Issues**: Check `VITE_IMAGE_API_URL` configuration
- **Authentication Failures**: Verify OAuth credentials match your configured domain
- **reCAPTCHA Issues**: Ensure `VITE_SITE_KEY` is correct and domain is whitelisted
- **Routing Issues**: Verify `VITE_BASE_URL` matches your deployment setup

## Support

For issues or questions about environment configuration, please check:
- Backend API documentation
- Google Cloud Console settings
- OAuth provider configurations
- Deployment platform documentation



npm uninstall swiper dayjs file-saver jwt-decode node-fetch vite-plugin-mkcert tailwindcss-animate baseline-browser-mapping autoprefixer postcss
