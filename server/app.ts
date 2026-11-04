import express from 'express';
import dotenv from 'dotenv';
import { logger, globalErrorHandler } from "./utils";
import {connectToDB} from "./utils/dbConnection";
import router from './routes/router';
import cors from 'cors';
import {env} from "./config/env";
import cookieParser from "cookie-parser";
import {NotFoundError} from "./utils/AppError";

dotenv.config();
const app = express();

const allowedOrigins = env.ALLOWED_ORIGINS?.split(',');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));
app.use(cookieParser());
app.use(router);
app.use((_req, _res, next) => next(new NotFoundError('Route not found')))
app.use(globalErrorHandler);

(async () => {
    try {
        const PORT = env.PORT || 5501;
        app.listen(PORT, () => {
            logger.info(`server is listening on port ${PORT}`)
        })
        await connectToDB();
        logger.info(`Connection to DB ${env.DB_NAME || ''} is established`);
    }
    catch (e) {
        logger.error('Error occurred while starting server:', (e as Error)?.message);
    }
})()