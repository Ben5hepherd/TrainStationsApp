import { Component, OnInit } from '@angular/core';
import { StationModel } from 'src/app/models/station.model';
import { StationService } from 'src/app/services/station.service';
import _ from "lodash";
import { PieChartResults } from 'src/app/models/pie-chart-results.model';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {

  promises: Array<Promise<string>> = [];
  isLoading: boolean = false;

  allTrainOperatorCodes: Array<string> = [
    'EU',
    'AR',
    'NT',
    'AW',
    'CC',
    'CS',
    'CH',
    'XC',
    'ZZ',
    'EM',
    'ES',
    'FC',
    'HT',
    'GX',
    'ZZ',
    'GN',
    'TL',
    'GC',
    'GW',
    'LE',
    'HC',
    'HX',
    'IL',
    'LS',
    'LM',
    'LO',
    'LT',
    'ME',
    'TW',
    'NY',
    'SR',
    'SW',
    'SJ',
    'SE',
    'SN',
    'SP',
    'XR',
    'TP',
    'VT',
    'GR',
    'WR'
  ]

  stationCode: string = 'HRH';
  trainOperatorCode: string = 'NT';

  stationName: string;
  stepFreeCoverage: string;

  wholeStationCoverage: number = 0;
  noStationCoverage: number = 0;

  stations: Array<StationModel> = new Array<StationModel>();

  pieChartData: Array<PieChartResults> = new Array<PieChartResults>();

  constructor(private stationService: StationService) { }

  ngOnInit(): void {
    if (this.stations.length === 0) {
      this.getAllStations();
    }
  }

  getAllStations() {
    this.isLoading = true;
    this.stations = [];
    this.allTrainOperatorCodes.forEach(code => {
      this.getByTrainOperatorCode(code);
    })
    Promise.all(this.promises).then(() => {
      this.stations = _.orderBy(this.stations, 'Name', 'asc');
      this.handleData();
      this.isLoading = false;
    })
  }

  handleData() {
    this.wholeStationCoverage = this.stations.filter(s => s.StepFreeAccess === "wholeStation").length;
    this.noStationCoverage = this.stations.filter(s => s.StepFreeAccess === "noPartOfStation").length;

    this.pieChartData.push(
      new PieChartResults(
        "Whole Station Coverage",
        this.wholeStationCoverage
      )
    );
    this.pieChartData.push(
      new PieChartResults(
        "No Coverage",
        this.noStationCoverage
      )
    );
  }

  getByTrainOperatorCode(trainOperatorCode: string) {
    let prom = this.stationService.getByTrainOperatorCode(trainOperatorCode);
    this.promises.push(prom);
    prom.then(xmlResult => {
      let parseString = require('xml2js').parseString;
      let stations = [];;
      parseString(xmlResult, function (err, result) {
        stations = result["StationList"].Station;
      });

      if (stations && stations.length > 0) {
        stations.forEach(station => {
          if (station.Name[0] && station.Accessibility[0] && station.Accessibility[0].StepFreeAccess && station.Accessibility[0].StepFreeAccess[0].Coverage) {
            let stepFreeAccessCoverage = station.Accessibility[0].StepFreeAccess[0].Coverage[0];
            this.stations.push(new StationModel(station.Name[0], stepFreeAccessCoverage));
          }
        });
      }
    })
  }

}
