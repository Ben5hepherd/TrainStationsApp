import { AfterViewInit, Component, OnInit, ViewChild } from "@angular/core";
import { MatSort } from "@angular/material/sort";
import { MatTableDataSource } from "@angular/material/table";
import { StationModel } from "src/app/models/station.model";
import { StationService } from "src/app/services/station.service";
import { PieChartResults } from "src/app/models/pie-chart-results.model";

@Component({
  selector: "app-dashboard",
  templateUrl: "./dashboard.component.html",
  styleUrls: ["./dashboard.component.scss"],
})
export class DashboardComponent implements OnInit, AfterViewInit {
  isLoading = false;
  errorMessage = "";

  trainOperators: Array<{ code: string; name: string }> = [
    { code: "AW", name: "Transport for Wales" },
    { code: "CC", name: "c2c" },
    { code: "CH", name: "Chiltern Railways" },
    { code: "EM", name: "East Midlands Railway" },
    { code: "GN", name: "Great Northern" },
    { code: "TL", name: "Thameslink" },
    { code: "GW", name: "Great Western Railway" },
    { code: "LE", name: "Greater Anglia" },
    { code: "HX", name: "Heathrow Express" },
    { code: "IL", name: "Island Lines" },
    { code: "LO", name: "London Overground" },
    { code: "LT", name: "London Underground" },
    { code: "ME", name: "Merseyrail" },
    { code: "NT", name: "Northern" },
    { code: "SR", name: "ScotRail" },
    { code: "SW", name: "South Western Railway" },
    { code: "SE", name: "Southeastern" },
    { code: "SN", name: "Southern" },
    { code: "XR", name: "Elizabeth line (GTS)" },
    { code: "TP", name: "TransPennine Express" },
    { code: "VT", name: "Avanti West Coast" },
    { code: "GR", name: "London North Eastern Railway" },
  ].sort((a, b) => a.name.localeCompare(b.name));

  trainOperatorCode = "";
  stepFreeDescriptions = [
    "Compliant step-free access to all platform(s)",
    "Step-free access to every platform, typically via ramps or short street links rather than lifts.",
    "Step-free access to all platforms comes with caveats, such as time limits, crossings, or awkward transfers",
    "Step-free access only to some platforms",
    "No step-free access to any platform",
  ];
  stepFreeDescriptionColors = [
    "#5AA454",
    "#A10A28",
    "#C7B42C",
    "#4F81BD",
    "#8E44AD",
  ];
  selectedStepFreeDescriptions: Array<string> = [];

  stations: Array<StationModel> = [];
  stationsData = new MatTableDataSource<StationModel>();
  stationColumns = [
    "name",
    "stepFreeAccess",
    "operatorName",
  ];
  @ViewChild(MatSort) stationSort: MatSort;
  pieChartData: Array<PieChartResults> = [];
  private sourceStations: Array<StationModel> = [];

  constructor(private stationService: StationService) {
    this.stationsData.filterPredicate = (station, filter) => {
      const search = filter.trim().toLowerCase();
      return (
        (station.Name ?? "").toLowerCase().includes(search) ||
        (station.CrsCode ?? "").toLowerCase().includes(search)
      );
    };
    this.stationsData.sortingDataAccessor = (station, property) => {
      const values: { [key: string]: string } = {
        name: station.Name ?? "",
        crsCode: station.CrsCode ?? "",
        stepFreeAccess: station.StepFreeAccess ?? "",
        operatorCode: station.OperatorCode ?? "",
        operatorName: station.OperatorName ?? "",
      };
      return values[property] ?? "";
    };
  }

  ngOnInit(): void {
    this.loadStations();
  }

  ngAfterViewInit(): void {
    this.stationsData.sort = this.stationSort;
  }

  loadStations(): void {
    this.isLoading = true;
    this.errorMessage = "";
    this.sourceStations = [];
    this.stations = [];

    const toc = this.trainOperatorCode.trim().toUpperCase();
    const request = toc
      ? this.stationService.getByTrainOperatorCode(toc)
      : this.stationService.getAllStations();

    request.subscribe(
      (result) => {
        this.addStations(result);
        const uniqueStations = new Map<string, StationModel>();
        this.sourceStations.forEach((station) => {
          uniqueStations.set(
            `${station.CrsCode || station.Name}`.toLowerCase(),
            station,
          );
        });
        this.sourceStations = Array.from(uniqueStations.values()).sort((a, b) =>
          a.Name.localeCompare(b.Name),
        );
        this.applyFilters();
      },
      (error) => {
        this.errorMessage =
          error?.message ?? "Unable to load station data from National Rail.";
        this.isLoading = false;
      },
      () => (this.isLoading = false),
    );
  }

  applyFilters(): void {
    const toc = this.trainOperatorCode.trim().toUpperCase();

    this.stations = this.sourceStations.filter((station) => {
      const matchesOperator =
        !toc ||
        station.OperatorCode.toUpperCase() === toc ||
        station.OperatorName.toUpperCase().includes(toc);
      const matchesStepFree =
        this.selectedStepFreeDescriptions.length === 0 ||
        this.selectedStepFreeDescriptions.some(
          (description) =>
            station.StepFreeAccess.trim().toUpperCase() ===
            description.toUpperCase(),
        );

      return matchesOperator && matchesStepFree;
    });
    this.stationsData.data = this.stations;
    this.handleData();
  }

  isStepFreeDescriptionSelected(description: string): boolean {
    return this.selectedStepFreeDescriptions.includes(description);
  }

  getStepFreeDescriptionColor(description: string): string {
    const index = this.stepFreeDescriptions.indexOf(description);
    return this.stepFreeDescriptionColors[index >= 0 ? index : 0];
  }

  toggleStepFreeDescription(description: string, selected: boolean): void {
    if (selected) {
      if (!this.selectedStepFreeDescriptions.includes(description)) {
        this.selectedStepFreeDescriptions.push(description);
      }
    } else {
      this.selectedStepFreeDescriptions =
        this.selectedStepFreeDescriptions.filter(
          (selectedDescription) => selectedDescription !== description,
        );
    }
    this.applyFilters();
  }

  resetFilters(): void {
    this.trainOperatorCode = "";
    this.selectedStepFreeDescriptions = [];
    this.loadStations();
  }

  handleData(): void {
    this.pieChartData = this.stepFreeDescriptions.map(
      (description) =>
        new PieChartResults(
          description,
          this.stations.filter(
            (station) =>
              station.StepFreeAccess.trim().toUpperCase() ===
              description.toUpperCase(),
          ).length,
        ),
    );
  }

  private getStepFreeDescription(rawValue: any): string {
    const value = (Array.isArray(rawValue) ? rawValue[0] : rawValue)
      .toString()
      .trim()
      .toUpperCase();

    if (!value || value === "UNKNOWN") {
      return "Unknown";
    }

    const descriptionsByCode: { [code: string]: string } = {
      A: "Compliant step-free access to all platform(s)",
      B1: "Step-free access to every platform, typically via ramps or short street links rather than lifts.",
      B2: "Step-free access to all platforms comes with caveats, such as time limits, crossings, or awkward transfers",
      B3: "Step-free access only to some platforms",
      C: "No step-free access to any platform",
    };

    const code = value.includes(",") ? value.split(",", 1)[0].trim() : value;
    if (descriptionsByCode[code]) {
      return descriptionsByCode[code];
    }

    const fallback = value.includes(",")
      ? value.substring(value.indexOf(",") + 1).trim()
      : value;
    if (!fallback) {
      return "Unknown";
    }

    return fallback.charAt(0).toUpperCase() + fallback.slice(1).toLowerCase();
  }

  private addStations(result: any): void {
    let stations: any[];

    if (Array.isArray(result)) {
      stations = result;
    } else if (result?.stations && Array.isArray(result.stations)) {
      stations = result.stations;
    } else if (result?.Stations && Array.isArray(result.Stations)) {
      stations = result.Stations;
    } else if (result?.Station && Array.isArray(result.Station)) {
      stations = result.Station;
    } else if (result?.station && Array.isArray(result.station)) {
      stations = result.station;
    } else if (result?.StationList?.Station) {
      stations = Array.isArray(result.StationList.Station)
        ? result.StationList.Station
        : [result.StationList.Station];
    } else if (result && typeof result === "object") {
      stations = [result];
    } else {
      stations = [];
    }

    stations.forEach((station: any) => {
      const name = station.name ?? station.Name ?? station.stationName;
      const accessibility =
        station.stationAccessibility ??
        station.accessibility ??
        station.Accessibility;
      const stepFreeCategory =
        accessibility?.stepFreeCategory ?? accessibility?.StepFreeCategory;
      const rawCategory = stepFreeCategory?.category ?? "Unknown";
      const stepFreeDescription = this.getStepFreeDescription(rawCategory);
      const stationOperator =
        station.stationOperator ?? station.operator ?? station.Operator;
      const crsCode =
        station.crsCode ?? station.CrsCode ?? station.crs_code ?? "";
      const operatorCode =
        stationOperator?.operatorCode ??
        stationOperator?.OperatorCode ??
        station.operatorCode ??
        "";
      const operatorName =
        stationOperator?.name ??
        stationOperator?.Name ??
        station.operatorName ??
        "";
      const normalizedOperatorCode = (
        Array.isArray(operatorCode) ? operatorCode[0] : operatorCode
      )
        .toString()
        .trim()
        .toUpperCase();
      const normalizedOperatorName = (
        Array.isArray(operatorName) ? operatorName[0] : operatorName
      )
        .toString()
        .trim();

      if (name) {
        this.sourceStations.push(
          new StationModel(
            Array.isArray(name) ? name[0] : name,
            stepFreeDescription,
            (Array.isArray(crsCode) ? crsCode[0] : crsCode).toString(),
            normalizedOperatorCode,
            normalizedOperatorName,
          ),
        );
      }
    });
  }
}
