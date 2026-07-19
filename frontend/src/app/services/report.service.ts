import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private baseUrl = `${environment.coreApiUrl}/api/reports`;
  private chatbotUrl = `${environment.chatbotApiUrl}/api/chatbot`;

  constructor(private http: HttpClient, private authService: AuthService) {}

  getReports(): Observable<any[]> {
    const sessionId = this.authService.getSessionId();
    let params = new HttpParams();
    if (sessionId) {
      params = params.set('session_id', sessionId);
    }
    return this.http.get<any[]>(this.baseUrl, { params });
  }

  createReport(reportData: any): Observable<any> {
    const sessionId = this.authService.getSessionId();
    let params = new HttpParams();
    if (sessionId) {
      params = params.set('session_id', sessionId);
    }
    return this.http.post<any>(this.baseUrl, reportData, { params });
  }

  updateReport(reportId: number, reportData: any): Observable<any> {
    const sessionId = this.authService.getSessionId();
    let params = new HttpParams();
    if (sessionId) {
      params = params.set('session_id', sessionId);
    }
    return this.http.put<any>(`${this.baseUrl}/${reportId}`, reportData, { params });
  }

  deleteReport(reportId: number): Observable<any> {
    const sessionId = this.authService.getSessionId();
    let params = new HttpParams();
    if (sessionId) {
      params = params.set('session_id', sessionId);
    }
    return this.http.delete<any>(`${this.baseUrl}/${reportId}`, { params });
  }

  getChatbotResponse(messages: any[], reportId?: number): Observable<any> {
    const sessionId = this.authService.getSessionId();
    let params = new HttpParams();
    if (sessionId) {
      params = params.set('session_id', sessionId);
    }
    if (reportId) {
      params = params.set('report_id', reportId.toString());
    }
    console.log(`Calling Chatbot API: ${this.chatbotUrl}?session_id=${sessionId}&report_id=${reportId}`);
    return this.http.post<any>(this.chatbotUrl, { messages }, { params });
  }
}
