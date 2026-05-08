import 'next-auth';
import 'next-auth/jwt';

declare module 'next-auth' {
  interface Session {
    backendAccessToken: string;
    refreshToken: string;
    user: {
      id: string;
      email: string;
      name: string;
      role: 'ORGANIZER' | 'PARTICIPANT';
    };
    error?: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    backendAccessToken: string;
    refreshToken: string;
    expiresAt: number;
    user: {
      id: string;
      email: string;
      name: string;
      role: 'ORGANIZER' | 'PARTICIPANT';
    };
    error?: string;
  }
}
