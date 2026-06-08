import { ApiClient } from '../core/ApiClient';
import { APIResponse } from '@playwright/test';

export class GitHubService {
  private apiClient: ApiClient;

  constructor(apiClient: ApiClient) {
    this.apiClient = apiClient;
  }

  /**
   * Poziva TestFlow backend endpoint zadužen za vraćanje GitHub repozitorijuma.
   * Vraća raw API response radi fleksibilnijih asertacija unutar testa.
   */
  async getRepositories(): Promise<APIResponse> {
    // Pretpostavljeni endpoint na backendu koji servira podatke za GitHub integraciju
    return await this.apiClient.get('/api/github/repos');
  }
}
