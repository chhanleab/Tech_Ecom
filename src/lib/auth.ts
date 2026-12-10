import { NextAuthOptions } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import CredentialsProvider from "next-auth/providers/credentials";
import { createHash, timingSafeEqual } from "node:crypto";
import GoogleProvider from "next-auth/providers/google";
import EmailProvider from "next-auth/providers/email";
import { Resend } from "resend";
import { prisma } from "./prisma";
import { BRAND } from "@/config/brand";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as NextAuthOptions["adapter"],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/account"
  },
  providers: [
    CredentialsProvider({
      id: "owner",
      name: "Store owner",
      credentials: { email: { type: "email" }, password: { type: "password" } },
      async authorize(credentials) {
        const email = process.env.THYNET_OWNER_EMAIL?.toLowerCase();
        const hash = process.env.THYNET_OWNER_PASSWORD_HASH;
        if (!email || !hash || !/^[a-f0-9]{64}$/.test(hash) || credentials?.email?.trim().toLowerCase() !== email) return null;
        const provided = createHash("sha256").update(credentials.password || "").digest();
        if (!timingSafeEqual(provided, Buffer.from(hash, "hex"))) return null;
        return prisma.user.upsert({
          where: { email },
          create: { email, role: "ADMIN" },
          update: { role: "ADMIN" }
        });
      }
    }),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET
          })
        ]
      : []),
    EmailProvider({
      from: process.env.EMAIL_FROM || `${BRAND.name} <login@${BRAND.domain}>`,
      async sendVerificationRequest({ identifier, url }) {
        if (!process.env.RESEND_API_KEY) {
          if (process.env.NODE_ENV === "production") throw new Error("Email sign-in requires Resend");
          console.log(`[Magic Link for ${identifier}]: ${url}`);
          return;
        }
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: process.env.EMAIL_FROM || `${BRAND.name} <login@${BRAND.domain}>`,
          to: identifier,
          subject: `Sign in to ${BRAND.name}`,
          html: `<p>Click below to sign in to ${BRAND.name}:</p><p><a href="${url}">Sign in to ${BRAND.name}</a></p>`
        });
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role || "CUSTOMER";
      } else if (token.email) {
        const dbUser = await prisma.user.findUnique({
          where: { email: token.email },
          select: { id: true, role: true }
        });
        if (dbUser) {
          token.id = dbUser.id;
          token.role = dbUser.role;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string; role?: string }).id = token.id as string;
        (session.user as { id?: string; role?: string }).role = token.role as string;
      }
      return session;
    }
  }
};
