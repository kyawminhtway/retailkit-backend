import 'dotenv/config';

interface Config {
    PORT: number,
    CORS_WHITELISTS: string[],
    DB_URL: string,
    nodeEnv: string,
};

const config: Config = {
    PORT: Number(process.env.PORT) || 4000,
    CORS_WHITELISTS: process.env.CORS_WHITELISTS ? process.env.CORS_WHITELISTS.split(',') : [],
    DB_URL: process.env.DB_URL || '',
    nodeEnv: process.env.NODE_ENV || 'development',
};

export default config;
