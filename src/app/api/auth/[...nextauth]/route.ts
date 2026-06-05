import NextAuth, { AuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { prisma } from '@/lib/db';
import bcrypt from 'bcryptjs';

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          throw new Error('Por favor ingrese usuario y contraseña.');
        }

        const user = await prisma.adminUser.findUnique({
          where: { username: credentials.username }
        });

        if (!user) {
          throw new Error('Credenciales incorrectas.');
        }

        // Check if locked out
        if (user.lockoutUntil && new Date(user.lockoutUntil) > new Date()) {
          const timeLeft = Math.ceil((new Date(user.lockoutUntil).getTime() - Date.now()) / 1000 / 60);
          throw new Error(`Cuenta bloqueada temporalmente. Intente de nuevo en ${timeLeft} minutos.`);
        }

        const isValid = await bcrypt.compare(credentials.password, user.passwordHash);

        if (!isValid) {
          const attempts = user.loginAttempts + 1;
          const updateData: any = { loginAttempts: attempts };
          
          if (attempts >= 5) {
            updateData.lockoutUntil = new Date(Date.now() + 30 * 60 * 1000);
            updateData.loginAttempts = 0; // Reset counter for after lockout expires
          }
          
          await prisma.adminUser.update({
            where: { id: user.id },
            data: updateData
          });

          if (attempts >= 5) {
            throw new Error('Cuenta bloqueada por múltiples intentos fallidos. Intente en 30 minutos.');
          } else {
            throw new Error('Credenciales incorrectas.');
          }
        }

        // Successful login, reset attempts and lockout
        if (user.loginAttempts > 0 || user.lockoutUntil) {
          await prisma.adminUser.update({
            where: { id: user.id },
            data: {
              loginAttempts: 0,
              lockoutUntil: null
            }
          });
        }

        // Return user data for session
        return {
          id: user.id,
          name: user.username,
          email: user.username,
          role: user.role,
          mustChangePassword: user.mustChangePassword,
          passwordChangedAt: user.passwordChangedAt.toISOString()
        } as any;
      }
    })
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = (user as any).id;
        token.role = (user as any).role;
        token.mustChangePassword = (user as any).mustChangePassword;
        token.passwordChangedAt = (user as any).passwordChangedAt;
      }
      
      // Allow updates to session dynamically (e.g. after password change)
      if (trigger === "update" && session) {
        token.mustChangePassword = session.mustChangePassword;
        token.passwordChangedAt = session.passwordChangedAt;
      }
      
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
        (session.user as any).mustChangePassword = token.mustChangePassword;
        (session.user as any).passwordChangedAt = token.passwordChangedAt;
      }
      return session;
    }
  },
  pages: {
    signIn: '/admin/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 2 * 60 * 60, // 2 hours as specified in functional specs
  },
  secret: process.env.NEXTAUTH_SECRET || 'supersecretkeyforparametrixnextauthjwt123',
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
