export type StringOpVMap = {
    '=': string;
    '!=': string,
    'in': string[],
    'not in': string[],
    'like': string,
    'ilike': string,
};

type NumberOpVMap = {
    '=': number;
    '!=': number,
    'in': number[],
    'not in': number[],
    '<': number,
    '<=': number,
    '>': number,
    '>=': number,
};

type DatetimeOpVMap = {
    '=': Date;
    '!=': Date,
    'in': Date[],
    'not in': Date[],
    '<': Date,
    '<=': Date,
    '>': Date,
    '>=': Date,
};

type SearchConditionOpVMap<OpVMap extends Record<string, any>> = {
    [Op in keyof OpVMap] : {
        operator: Op,
        value: OpVMap[Op]
    }
}[keyof OpVMap];

type SearchConditionOpV<Field> =
  Field extends string ? SearchConditionOpVMap<StringOpVMap> :
  Field extends number ? SearchConditionOpVMap<NumberOpVMap> :
  Field extends Date ? SearchConditionOpVMap<DatetimeOpVMap> :
  never;

export type SearchFieldByValue<SearchModel> = {
    [searchField in keyof SearchModel]: {
        field: searchField
    } & SearchConditionOpV<SearchModel[searchField]>
}[keyof SearchModel];

export type SearchCondition<SearchModel> = 'OR' | 'AND' | SearchFieldByValue<SearchModel>;
