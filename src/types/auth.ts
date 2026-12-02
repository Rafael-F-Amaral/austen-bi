export type Theme = 'dark' | 'light';

export type UserRole = 'admin' | 'user';

export interface User {
  uid: string;
  email: string;
  displayName?: string;
  role?: UserRole;
  createdAt: string;
  isMock?: boolean;
}

export interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

export interface SupabasePermissionRow {
  perfil?: string | null;
  modulos_permitidos?: string[] | null;
  acesso_total?: boolean | null;
  ativo?: boolean | null;
}
