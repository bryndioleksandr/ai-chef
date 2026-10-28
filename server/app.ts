import express from 'express';
import dotenv from 'dotenv';
import { logger, globalErrorHandler } from "./utils";
import {connectToDB} from "./utils/dbConnection";

const app = express();

dotenv.config();
app.use(globalErrorHandler);

(async () => {
    try {
        const PORT = process.env.PORT || 5505;
        app.listen(PORT, () => {
            logger.info(`server is listening on port ${PORT}`)
        })
        await connectToDB();
        logger.info(`Connection to DB ${process.env.DB_NAME || ''} is established`);
    }
    catch (e) {
        logger.error('Error occurred while starting server:', (e as Error)?.message);
    }
})()