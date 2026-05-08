import { AuthOptions } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';

const BACKEND_URL = process.env.BACKEND_URL || 'http://backend:3001';

export const authOptions: AuthOptions = {
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const res = await fetch(`${BACKEND_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: credentials?.email, password: credentials?.password }),
        });
        if (!res.ok) return null;
        const data = await res.json();
        return {
          id: data.data.user.id,
          email: data.data.user.email,
          name: data.data.user.name,
          role: data.data.user.role,
          backendAccessToken: data.data.accessToken,
          refreshToken: data.data.refreshToken,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        return {
          ...token,
          backendAccessToken: (user as any).backendAccessToken,
          refreshToken: (user as any).refreshToken,
          role: (user as any).role,
          accessTokenExpiry: Date.now() + 14 * 60 * 1000,
        };
      }

      if (Date.now() < ((token.accessTokenExpiry as number) ?? 0)) {
        return token;
      }

      try {
        const res = await fetch(`${BACKEND_URL}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: token.refreshToken }),
        });
        if (!res.ok) throw new Error('refresh_failed');
        const data = await res.json();
        return {
          ...token,
          backendAccessToken: data.data.accessToken,
          refreshToken: data.data.refreshToken ?? token.refreshToken,
          accessTokenExpiry: Date.now() + 14 * 60 * 1000,
          error: undefined,
        };
      } catch {
        return { ...token, error: 'RefreshAccessTokenError' };
      }
    },
    async session({ session, token }) {
      session.backendAccessToken = token.backendAccessToken;
      session.refreshToken = token.refreshToken;
      session.user.role = token.role as 'ORGANIZER' | 'PARTICIPANT';
      if (token.error) {
        (session as any).error = token.error;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
  session: { strategy: 'jwt' as const },
};
