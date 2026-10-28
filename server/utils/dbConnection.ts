import mongoose from "mongoose";
import dotenv from "dotenv";
import {logger} from "./logger";

dotenv.config();

export const connectToDB = async() => {
    try {
        if(process.env.DB_URL)
        await mongoose.connect(
            process.env.DB_URL, {
                dbName: process.env.DB_NAME
            }
        )
    }
    catch (e) {
        logger.error('Could not establish connection to DB:', (e as Error)?.message);
    }
}