import type { Prisma } from "../../../generated/prisma/client";
import { BadRequest } from "../../exceptions/bad-request";
import { ErrorCode } from "../../exceptions/error-codes";
import type { SearchCondition } from "../../types/search-conditions";

const prismaOperatorMapping = {
    '=': 'equals',
    '!=': 'not',
    'in': 'in',
    'not in': 'notIn',
    '<': 'lt',
    '<=': 'lte',
    '>': 'gt',
    '>=': 'gte',
    'like': 'startsWith',
    'ilike': 'startsWith',
};

export abstract class BaseService<
    SearchModel, 
    ModelWhereInput,
> {

    prismaWhereBuilder = (conditions: SearchCondition<SearchModel>[]): ModelWhereInput => {
        let whereClause: any[] = [];
        let count: number = conditions.length;
        while(count > 0){
            var predicate: SearchCondition<SearchModel> = conditions[count - 1] as SearchCondition<SearchModel>;
            if(predicate === 'AND' || predicate === 'OR'){
                if(whereClause.length < 2){
                    throw new BadRequest(`Invalid where clause!\n${JSON.stringify(conditions)}`, ErrorCode.INVALID_WHERE_CLAUSE, undefined);
                }
                let leftCondition = whereClause.pop();
                let rightCondition = whereClause.pop();
                let condition = { [predicate]: [leftCondition, rightCondition] };
                whereClause.push(condition);
            }else{
                let prismaOperator = prismaOperatorMapping[predicate.operator];
                if(prismaOperator === 'ilike'){
                    var condition: ModelWhereInput = { [predicate.field]: { [prismaOperator]: predicate.value } } as ModelWhereInput;
                }else{
                    var condition: ModelWhereInput = { [predicate.field]: { [prismaOperator]: predicate.value, mode: 'insensitive' } } as ModelWhereInput;
                }
                whereClause.push(condition);
            }
            count -= 1;
        }
        return (whereClause.length > 0 ? whereClause[0] : {}) as ModelWhereInput;
    };

    public abstract getRecordByID(ID: number): Promise<any>;
    public abstract getRecords(params: SearchCondition<SearchModel>[], offset?: number, limit?: number): Promise<any>;
    public abstract createSingleRecord(values: any): Promise<any>;
    public abstract updateSingleRecord(ID: number, values: any): Promise<any>;
    public abstract deleteSingleRecord(ID: number): Promise<any>;
    public abstract createMultipleRecords(values: any): Promise<any>;
    public abstract updateMultipleRecords(IDs: number[], values: any): Promise<any>;
    public abstract deleteMultipleRecords(IDs: number[]): Promise<any>;
};
