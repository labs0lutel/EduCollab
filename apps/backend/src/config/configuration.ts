export default () => ({
  port: parseInt(process.env.PORT ?? '3000', 10),
  database: {
    url: process.env.DATABASE_URL ?? 'mysql://root:root@mysql:3306/educollab'
  },
  jwt: {
    accessTokenTtl: process.env.JWT_ACCESS_TTL ?? '15m',
    refreshTokenTtl: process.env.JWT_REFRESH_TTL ?? '7d',
    secret: process.env.JWT_SECRET ?? 'change-me'
  },
  frontendOrigin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173',
  email: {
    host: process.env.EMAIL_HOST ?? 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT ?? '587', 10),
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
      user: process.env.EMAIL_USER ?? '',
      pass: process.env.EMAIL_PASS ?? ''
    },
    from: process.env.EMAIL_FROM ?? 'noreply@educollab.com'
  }
});

