import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { environment } from "src/environments/environment";

@Injectable({
  providedIn: "root",
})
export class StationService {
  constructor(private httpClient: HttpClient) {}

  getAllStations(): Observable<any> {
    return this.httpClient.get(`${environment.apiBaseUrl}/stations`);
  }

  getByStationCode(crs: string): Observable<any> {
    return this.httpClient.get(
      `${environment.apiBaseUrl}/stations/${encodeURIComponent(crs)}`,
    );
  }

  getByTrainOperatorCode(toc: string): Observable<any> {
    return this.httpClient.get(
      `${environment.apiBaseUrl}/stations/tocs/${encodeURIComponent(toc)}`,
    );
  }
}
