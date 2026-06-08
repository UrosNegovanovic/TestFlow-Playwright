import { APIRequestContext, APIResponse } from '@playwright/test';

export class ApiClient {
  private request: APIRequestContext;
  private token?: string;

  constructor(request: APIRequestContext, token?: string) {
    this.request = request;
    this.token = token;
  }

  /**
   * Helper metoda za generisanje odgovarajućih headera
   */
  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
    
    // Dodajemo Authorization header ako je prosleđen Bearer token
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    
    return headers;
  }

  /**
   * Pomoćna metoda za validaciju i generisanje apsolutnog URL-a
   * pomoću native Node.js URL klase.
   */
  private getAbsoluteUrl(endpoint: string): string {
    // Agresivno čišćenje env varijable od navodnika i whitespace-a
    let baseUrl = process.env.PLAYWRIGHT_TEST_BASE_URL?.replace(/['"]/g, '').trim();
    
    if (!baseUrl) {
      throw new Error("PLAYWRIGHT_TEST_BASE_URL is undefined or empty after cleanup.");
    }

    // Node.js URL klasa striktno zahteva prisustvo protokola (http:// ili https://)
    if (!/^https?:\/\//i.test(baseUrl)) {
      baseUrl = baseUrl.includes('localhost') ? `http://${baseUrl}` : `https://${baseUrl}`;
    }
    
    // Konstruisanje apsolutnog URL-a
    return new URL(endpoint, baseUrl).toString();
  }

  /**
   * Standardizovani GET request
   */
  async get(endpoint: string, params?: Record<string, string | number | boolean>): Promise<APIResponse> {
    const absoluteUrl = this.getAbsoluteUrl(endpoint);
    console.log(`[API] Sending request to: ${absoluteUrl}`);
    
    return this.request.get(absoluteUrl, {
      headers: this.getHeaders(),
      params
    });
  }

  /**
   * Standardizovani POST request
   */
  async post(endpoint: string, data?: any): Promise<APIResponse> {
    const absoluteUrl = this.getAbsoluteUrl(endpoint);
    console.log(`[API] Sending request to: ${absoluteUrl}`);
    
    return this.request.post(absoluteUrl, {
      headers: this.getHeaders(),
      data
    });
  }

  /**
   * Standardizovani PUT request
   */
  async put(endpoint: string, data?: any): Promise<APIResponse> {
    const absoluteUrl = this.getAbsoluteUrl(endpoint);
    console.log(`[API] Sending request to: ${absoluteUrl}`);
    
    return this.request.put(absoluteUrl, {
      headers: this.getHeaders(),
      data
    });
  }

  /**
   * Standardizovani DELETE request
   */
  async delete(endpoint: string, data?: any): Promise<APIResponse> {
    const absoluteUrl = this.getAbsoluteUrl(endpoint);
    console.log(`[API] Sending request to: ${absoluteUrl}`);
    
    return this.request.delete(absoluteUrl, {
      headers: this.getHeaders(),
      data
    });
  }
}
