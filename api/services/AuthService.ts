import { createClient, SupabaseClient } from '@supabase/supabase-js';

export class AuthService {
  private supabase: SupabaseClient;

  constructor() {
    const supabaseUrl = process.env.SUPABASE_URL?.trim();
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env');
    }

    // Inicijalizujemo klijent koristeći service_role ključ
    // Ovo nam omogućava admin privilegije i bypass-uje Row Level Security (RLS)
    this.supabase = createClient(supabaseUrl, supabaseKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });
  }

  /**
   * Kreira novog (dummy) korisnika sa potvrđenim emailom koristeći admin API.
   */
  async provisionTestUser(password: string = 'StrongTestPassword123!') {
    const email = `testflow-auto-${Date.now()}@example.com`;
    
    const { data, error } = await this.supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true
    });

    if (error) {
      throw new Error(`Failed to provision test user: ${error.message}`);
    }

    if (!data.user) {
      throw new Error('User creation succeeded but no user data returned.');
    }

    return {
      user: data.user,
      email,
      password
    };
  }

  /**
   * Autentifikuje prosleđenog korisnika i vraća JWT access token.
   */
  async getAuthToken(email: string, password: string = 'StrongTestPassword123!'): Promise<string> {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      throw new Error(`Failed to authenticate test user: ${error.message}`);
    }

    if (!data.session?.access_token) {
      throw new Error('Authentication succeeded but no access token returned.');
    }

    return data.session.access_token;
  }

  /**
   * Briše korisnika iz baze pomoću njegovog ID-a (idealno za teardown fazu).
   */
  async cleanupTestUser(userId: string): Promise<void> {
    const { error } = await this.supabase.auth.admin.deleteUser(userId);

    if (error) {
      throw new Error(`Failed to cleanup test user: ${error.message}`);
    }
  }
}
