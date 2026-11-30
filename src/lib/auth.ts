import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text", placeholder: "test@example.com" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email) return null;
        
        let user = await prisma.user.findUnique({
          where: { email: credentials.email }
        });

        if (!user) {
          user = await prisma.user.create({
            data: {
              email: credentials.email,
              name: credentials.email.split('@')[0],
            }
          });
        }

        return { id: user.id, email: user.email, name: user.name };
      }
    })
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async session({ session, token }) {
      if (session.user && token.sub) {
        (session.user as { id?: string }).id = token.sub;
      }
      return session;
    }
  },
  pages: {
    signIn: "/login",
  }
};

import { getServerSession } from "next-auth/next";

export async function getSessionOrGuest() {
  const session = await getServerSession(authOptions);
  if (session && session.user) {
    return session;
  }

  let guestUser = await prisma.user.findUnique({
    where: { email: "guest@example.com" }
  });

  if (!guestUser) {
    guestUser = await prisma.user.create({
      data: {
        email: "guest@example.com",
        name: "Guest User"
      }
    });
  }

  return {
    user: {
      id: guestUser.id,
      name: guestUser.name,
      email: guestUser.email
    }
  };
}

