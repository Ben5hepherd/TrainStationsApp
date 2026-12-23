export class StationModel {

    constructor(
        name: string,
        stepFreeAccess: string,
        crsCode: string = "",
        operatorCode: string = "",
        operatorName: string = "",
    ) {
        this.Name = name;
        this.StepFreeAccess = stepFreeAccess;
        this.CrsCode = crsCode;
        this.OperatorCode = operatorCode;
        this.OperatorName = operatorName;
    }

    Name: string;
    StepFreeAccess: string;
    CrsCode: string;
    OperatorCode: string;
    OperatorName: string;
}