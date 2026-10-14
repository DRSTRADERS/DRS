import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import bcrypt from 'bcryptjs'
import { prisma } from './prisma'

const authSecret = process.env.NEXTAUTH_SECRET || 'drs-traders-auth-secret-key-prod-2026-secure-32chars'

const providers: any[] = [
  CredentialsProvider({
    name: 'credentials',
    credentials: {
      email: { label: 'Email or Phone', type: 'text' },
      password: { label: 'Password', type: 'password' },
    },
    async authorize(credentials) {
      if (!credentials?.email || !credentials?.password) return null
      
      // Find by email or phone
      const user = await prisma.user.findFirst({
        where: {
          OR: [
            { email: credentials.email },
            { phone: credentials.email }
          ]
        }
      })
      
      if (!user) return null
      const isValid = await bcrypt.compare(credentials.password, user.password)
      if (!isValid) return null
      return { id: user.id, email: user.email, name: user.name, role: user.role }
    },
  }),
]

// Only activate Google OAuth when client ID and Secret are configured
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.unshift(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  )
}

export const authOptions: NextAuthOptions = {
  providers,
  session: { strategy: 'jwt' },
  callbacks: {
    async signIn({ user, account }) {
      const adminEmails = ['admin@drstraders.com', 'rameshganesan338@gmail.com']
      if (process.env.ADMIN_EMAIL) adminEmails.push(process.env.ADMIN_EMAIL.toLowerCase())
      const isOwner = user.email && adminEmails.includes(user.email.toLowerCase())

      if (account?.provider === 'google') {
        const existingUser = await prisma.user.findUnique({
          where: { email: user.email as string }
        })
        if (!existingUser) {
          const randomPassword = await bcrypt.hash(Math.random().toString(36).slice(-10), 10)
          const newUser = await prisma.user.create({
            data: {
              email: user.email as string,
              name: user.name,
              password: randomPassword,
              role: isOwner ? 'admin' : 'customer'
            }
          })
          user.id = newUser.id;
          (user as any).role = isOwner ? 'admin' : 'customer';
        } else {
          user.id = existingUser.id;
          (user as any).role = isOwner ? 'admin' : existingUser.role;
        }
      } else if (isOwner) {
        (user as any).role = 'admin';
      }
      return true
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role
        token.id = user.id
      }
      const adminEmails = ['admin@drstraders.com', 'rameshganesan338@gmail.com']
      if (process.env.ADMIN_EMAIL) adminEmails.push(process.env.ADMIN_EMAIL.toLowerCase())
      if (token.email && adminEmails.includes((token.email as string).toLowerCase())) {
        token.role = 'admin'
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role
        ;(session.user as any).id = token.id
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  secret: authSecret,
}
