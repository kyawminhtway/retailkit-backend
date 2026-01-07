import type { Request, Response } from "express";

export abstract class BaseController {

    constructor(){
        this.getRecordByID = this.getRecordByID.bind(this);
        this.getRecords = this.getRecords.bind(this);
        this.createSingleRecord = this.createSingleRecord.bind(this);
        this.updateSingleRecord = this.updateSingleRecord.bind(this);
        this.deleteSingleRecord = this.deleteSingleRecord.bind(this);
        this.createMultipleRecords = this.createMultipleRecords.bind(this);
        this.updateMultipleRecords = this.updateMultipleRecords.bind(this);
        this.deleteMultipleRecords = this.deleteMultipleRecords.bind(this);
    }

    abstract getRecordByID(req: Request, res: Response):Promise<any>;
    abstract getRecords(req: Request, res: Response):Promise<any>;
    abstract createSingleRecord(req: Request, res: Response):Promise<any>;
    abstract updateSingleRecord(req: Request, res: Response):Promise<any>;
    abstract deleteSingleRecord(req: Request, res: Response):Promise<any>;
    abstract createMultipleRecords(req: Request, res: Response):Promise<any>;
    abstract updateMultipleRecords(req: Request, res: Response):Promise<any>;
    abstract deleteMultipleRecords(req: Request, res: Response):Promise<any>;

}
