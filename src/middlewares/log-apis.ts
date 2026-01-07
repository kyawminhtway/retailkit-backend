import type { Request, Response, NextFunction } from "express";
import logger from "../utils/logger";



const formatRuntime = (miliseconds: number) => {

    const pad = (v: number) => String(v).padStart(2, '0');

    let ms = miliseconds % 1000;
    let remaining = (miliseconds - ms) / 1000;
    let ss = remaining % 60;
    remaining = (remaining - ss) / 60;
    let mm = remaining % 60;
    remaining = (remaining - mm) / 60;
    let hh = remaining;
    return `${pad(hh)}:${pad(mm)}:${pad(ss)}.${ms}`;
};
export const logAPICalls = (req: Request, res: Response, next: NextFunction) => {
    var start = new Date();
    res.on('finish', () => {
        var duration = new Date().getTime() - start.getTime();
        logger.info(`${req.method}\t${req.originalUrl} ${res.statusCode} ${formatRuntime(duration)}`);
    });
    next();
};
