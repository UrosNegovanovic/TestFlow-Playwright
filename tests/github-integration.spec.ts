import { test, expect, request, APIRequestContext } from '@playwright/test';
import { AuthService } from '../api/services/AuthService';
import { ApiClient } from '../api/core/ApiClient';
import { GitHubService } from '../api/services/GitHubService';

let authService: AuthService;
let apiClient: ApiClient;
let apiContext: APIRequestContext;
let testUser: { user: any; email: string; password?: string };

test.describe('GitHub Integration API Tests', () => {

  test.beforeAll(async () => {
    // Fail fast if .env variable is not populated to avoid silent "Invalid URL" errors
    const baseUrl = process.env.PLAYWRIGHT_TEST_BASE_URL?.trim();
    if (!baseUrl) {
      throw new Error("PLAYWRIGHT_TEST_BASE_URL is undefined in .env");
    }

    // 1. Inicijalizujemo AuthService koji direktno komunicira sa Supabase
    authService = new AuthService();
    
    // 2. Kreiramo fresh dummy user-a pre pokretanja testa
    testUser = await authService.provisionTestUser();
    
    // 3. Autentifikujemo tog user-a da bismo dobili aktivni JWT access_token
    const token = await authService.getAuthToken(testUser.email, testUser.password);
    
    // 4. Ručno kreiramo APIRequestContext koristeći factory globalni 'request' objekat,
    // oslanjajući se na native baseURL prop iz Playwright-a umesto manualne konkatenacije.
    apiContext = await request.newContext({
      baseURL: baseUrl
    });
    
    // 5. Kreiramo ApiClient i prosleđujemo novokreirani globalni context i token
    apiClient = new ApiClient(apiContext, token);
  });

  test.afterAll(async () => {
    // 1. Očistimo user-a iz baze nakon što se test execution završi
    if (testUser?.user?.id) {
      await authService.cleanupTestUser(testUser.user.id);
    }

    // 2. Ručno uništavamo context kako bismo oslobodili konekcije i resurse
    if (apiContext) {
      await apiContext.dispose();
    }
  });

  test('Should successfully fetch GitHub repositories for authenticated user', async () => {
    // Instanciramo GitHubService sa prethodno konfigurisanim klijentom
    const gitHubService = new GitHubService(apiClient);
    
    // Gađamo endpoint i čuvamo raw response
    const response = await gitHubService.getRepositories();
    
    // 1. Asertacija: Status code treba da bude 200 OK
    expect(response.status()).toBe(200);
    
    // Parsiramo JSON body iz response-a
    const body = await response.json();
    
    // 2. Asertacije: Struktura tela odgovora
    expect(body).toBeDefined();
    
    // Pretpostavljamo da backend vraća običan niz repozitorijuma
    expect(Array.isArray(body)).toBeTruthy();
  });

});
