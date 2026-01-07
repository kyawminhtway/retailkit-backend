import config from './config/config';
import express from 'express';
import helmet from 'helmet';
import cors from "cors";
import compression from "compression";

import { prisma } from './db/client';

import globalErrorHandler from './middlewares/global-error-handler';
import logger from './utils/logger';

import AppUserRoute from './modules/app-user/routes';
import { logAPICalls } from './middlewares/log-apis';
import { validateToken } from './middlewares/validate-token';

(async () => {

try{
    await prisma.$connect();

    const app: express.Express = express();
    
    // CORS
    const corsOptions: cors.CorsOptions = {
        credentials: true,
        origin: function (origin: any, callback: any ) {
            if (config.CORS_WHITELISTS.includes(origin) || !origin) {
                callback(null, true);
            } else {
                console.log('error', `Unallowed origin ${origin} is making an attempt to access your APIs.`);
                callback(new Error('Not allowed by CORS'));
            }
        }
    };
    app.use(cors(corsOptions));

    // Compression
    app.use(compression());

    // Helmet
    app.use(helmet());

    // JSON
    app.use(express.json());

    // Form Data
    app.use(express.urlencoded({ extended: false }));
    
    // Log API Calls
    app.use(logAPICalls);

    // ------------------ PUBLIC ROUTES ----------------------------
    app.use('/auth/', AppUserRoute.authRoutes);

    // ------------------ VALIDATE TOKEN MIDDLEWARE ----------------
    app.use(validateToken);

    // ------------------ AUTH ROUTES ------------------------------
    // App-User
    app.use('/app-user/', AppUserRoute.appUserRoutes);

    // Global Error Handler
    app.use(globalErrorHandler);

    // Uncaught Errors
    process.on('uncaughtException', (err) => {
        console.error('error', `\nUncaught Exception occurred...`);
        console.error('error', err.stack);
    });
    
    // Initialize Server
    const APP_PORT: number = config.PORT || 3000;
    app.listen(APP_PORT, () => logger.info(`Application is running on localhost:${config.PORT}.`));
}catch(err){
    logger.error('Failed to start server........');
    logger.error(err);
    process.exit(1);
}

})();