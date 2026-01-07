import z, { ZodError } from "zod";

const StringOperators = [
    '=',
    '!=',
    'in',
    'not in',
    'like',
    'ilike',
];

const NumberOperators = [
    '=',
    '!=',
    'in',
    'not in',
    '<',
    '<=',
    '>',
    '>=',
];

const DateOperators = [
    '=',
    '!=',
    'in',
    'not in',
    '<',
    '<=',
    '>',
    '>=',
];

const datetimeRegExp: RegExp = /^20[0-9][0-9]-(0[1-9]|1[0-2])-([0-2][1-9]|3[0-1]) ([0-1][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/;

const isString = (val: any) => typeof val === 'string';
const isNumber = (val: any) => typeof val === 'number';
const isDate = (val: any) => typeof val === 'string' && datetimeRegExp.test(val);

const OperatorMapping: Record<string, string[]> = {
    'string': StringOperators,
    'number': NumberOperators,
    'date': DateOperators,
};

const ValueCheckMapping: Record<string, any> = {
    'string': isString,
    'number': isNumber,
    'date': isDate,
};

const validatePredicateZodSchema = z.custom((val: any) => {
    if(!(val.type in OperatorMapping))
        throw new Error('Unsupported zod type in SearchCondition! Check your SearchModel.');

    if(!OperatorMapping[val.type]?.includes(val.operator)) return false;

    let isValueOfArray = ['in', 'not in'].includes(val.operator);
    
    if(isValueOfArray && !(
        (val.value instanceof Array)
        &&
        (val.value.every((v: any) => ValueCheckMapping[val.type](v)))
    )) return false;
    
    if(!isValueOfArray && !(ValueCheckMapping[val.type](val.value))) return false;
    
    return true;
});

const validatePredicate = (val: any) => {
    try{
        validatePredicateZodSchema.parse(val);
    }catch(err){
        if(err instanceof ZodError) return false;
        throw err;
    }
    return true;
};

export const getSearchConditionZodSchema = (searchModel: Record<string, any>) => {
    return z.custom((val) => {
        if(!(val instanceof Array)) return false;
        var flag = true;
        for(var index=0; index < val.length; index++){
            if(['AND', 'OR'].includes(val[index])) continue;
            let vType = searchModel[val[index].field];
            if(!vType) return false;
            if(!(
                validatePredicate({
                    type: vType,
                    operator: val[index].operator,
                    value: val[index].value,
                })
            )){ flag = false; break; }
        }
        return flag;
    });
};
