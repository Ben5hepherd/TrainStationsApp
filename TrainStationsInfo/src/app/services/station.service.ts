import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { StationModel } from '../models/station.model';
import { ROUTER_CONFIGURATION } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class StationService {

  constructor(private httpClient: HttpClient) { }

  getByStationCode(stationCode: string) {
    return this.httpClient.get(`https://internal.nationalrail.co.uk/xml/4.0/station-${stationCode}.xml`, { responseType: 'text' });
  }

  getByTrainOperatorCode(trainOperatorCode: string): Promise<string> {
    return this.httpClient.get(`https://internal.nationalrail.co.uk/xml/4.0/stations-${trainOperatorCode}.xml`, { responseType: 'text' }).toPromise();
  }
}
