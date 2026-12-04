import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import {
  AdminStats,
  Badge,
  Category,
  CuratorAskResponse,
  Exhibition,
  FutureScenario,
  ImpactIndicator,
  Invention,
  Quiz,
  QuizSubmissionResponse,
  TimeCapsuleMessage,
  TimelineEvent,
  UserSummary
} from '../models/museum.models';

@Injectable({ providedIn: 'root' })
export class MuseumApiService {
  private readonly http = inject(HttpClient);

  getCategories() {
    return this.http.get<Category[]>('/api/categories');
  }

  getExhibitions() {
    return this.http.get<Exhibition[]>('/api/exhibitions');
  }

  getExhibition(slug: string) {
    return this.http.get<{ exhibition: Exhibition; inventions: Invention[]; quizzes: Quiz[] }>(
      `/api/exhibitions/${slug}`
    );
  }

  getInventions(filters?: { category?: string; era?: string; q?: string }) {
    let params = new HttpParams();
    if (filters?.category) params = params.set('category', filters.category);
    if (filters?.era) params = params.set('era', filters.era);
    if (filters?.q) params = params.set('q', filters.q);
    return this.http.get<Invention[]>('/api/inventions', { params });
  }

  getInvention(slug: string) {
    return this.http.get<Invention>(`/api/inventions/${slug}`);
  }

  getTimeline(filters?: { category?: string; era?: string; startYear?: number; endYear?: number }) {
    let params = new HttpParams();
    if (filters?.category) params = params.set('category', filters.category);
    if (filters?.era) params = params.set('era', filters.era);
    if (filters?.startYear) params = params.set('startYear', filters.startYear);
    if (filters?.endYear) params = params.set('endYear', filters.endYear);
    return this.http.get<TimelineEvent[]>('/api/timeline', { params });
  }

  getScenarios() {
    return this.http.get<FutureScenario[]>('/api/simulator/scenarios');
  }

  getImpactIndicators(domain?: string) {
    let params = new HttpParams();
    if (domain) params = params.set('domain', domain);
    return this.http.get<ImpactIndicator[]>('/api/impact/indicators', { params });
  }

  getQuizzes() {
    return this.http.get<Quiz[]>('/api/quizzes');
  }

  getQuiz(slug: string) {
    return this.http.get<Quiz>(`/api/quizzes/${slug}`);
  }

  submitQuiz(slug: string, selectedIndices: number[]) {
    return this.http.post<QuizSubmissionResponse>(`/api/quizzes/${slug}/submit`, {
      selectedIndices
    });
  }

  getBadges() {
    return this.http.get<Badge[]>('/api/badges');
  }

  getCapsuleMessages() {
    return this.http.get<TimeCapsuleMessage[]>('/api/capsule');
  }

  postCapsuleMessage(payload: { authorAlias: string; focusTheme: string; message: string }) {
    return this.http.post<TimeCapsuleMessage>('/api/capsule', payload);
  }

  askCurator(payload: {
    question: string;
    currentRoomSlug?: string | null;
    currentInventionSlug?: string | null;
  }) {
    return this.http.post<CuratorAskResponse>('/api/curator/ask', payload);
  }

  // Admin APIs
  getAdminStats() {
    return this.http.get<AdminStats>('/api/admin/stats');
  }

  getAdminUsers() {
    return this.http.get<UserSummary[]>('/api/admin/users');
  }

  updateUserRole(id: number, role: 'VISITOR' | 'ADMIN') {
    return this.http.patch<UserSummary>(`/api/admin/users/${id}/role`, { role });
  }

  createInvention(payload: Record<string, unknown>) {
    return this.http.post<Invention>('/api/admin/inventions', payload);
  }

  updateInvention(id: number, payload: Record<string, unknown>) {
    return this.http.put<Invention>(`/api/admin/inventions/${id}`, payload);
  }

  deleteInvention(id: number) {
    return this.http.delete<void>(`/api/admin/inventions/${id}`);
  }

  createExhibition(payload: Record<string, unknown>) {
    return this.http.post<Exhibition>('/api/admin/exhibitions', payload);
  }

  deleteExhibition(id: number) {
    return this.http.delete<void>(`/api/admin/exhibitions/${id}`);
  }

  createCategory(payload: Record<string, unknown>) {
    return this.http.post<Category>('/api/admin/categories', payload);
  }

  createQuiz(payload: { slug: string; title: string; description: string; difficulty: string; exhibitionId: number | null }) {
    return this.http.post<Quiz>('/api/admin/quizzes', payload);
  }

  toggleCapsuleFeature(id: number) {
    return this.http.patch<TimeCapsuleMessage>(`/api/admin/capsule/${id}/feature`, {});
  }

  deleteCapsuleMessage(id: number) {
    return this.http.delete<void>(`/api/admin/capsule/${id}`);
  }
}
