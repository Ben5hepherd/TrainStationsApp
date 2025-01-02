export class StationModel {

    constructor(name: string, stepFreeAccess: string) {
        this.Name = name;
        this.StepFreeAccess = stepFreeAccess;
    }

    Name: string;
    StepFreeAccess: string;
}