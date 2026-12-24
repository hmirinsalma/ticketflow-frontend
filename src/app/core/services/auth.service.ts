// Re-export the single canonical AuthService to eliminate split-brain auth state
export { AuthService, type AuthResponse, type ProfileData } from '../../features/auth/services/auth.service';
