import * as dotenv from 'dotenv';
dotenv.config();

export const envConfig = {
  database: {
    host: process.env.DB_HOST ?? 'localhost',
    port: process.env.DB_PORT ?? 5432,
    username: process.env.DB_USER ?? 'halon',
    password: process.env.DB_PASSWORD ?? 'halon',
    database: process.env.DB_DATABASE ?? 'halon',
  },
  jwt: {
    secret: process.env.JWT_SECRET ?? 'default_secret',
    expiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
  },
  app: {
    port: process.env.PORT ?? 3000,
    // lista de origens separadas por vírgula ou '*' (reflete qualquer origem)
    corsOrigin: process.env.CORS_ORIGIN ?? '*',
  },
  storage: {
    uploadsDir: process.env.UPLOADS_DIR ?? 'uploads',
    maxFileSizeBytes: +(process.env.UPLOAD_MAX_BYTES ?? 5 * 1024 * 1024), // 5MB padrão
  },
};
