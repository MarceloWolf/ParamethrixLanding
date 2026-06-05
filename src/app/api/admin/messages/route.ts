import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    // 1. Authenticate session
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
    }

    const userSession = session.user as any;
    if (userSession.mustChangePassword === true) {
      return NextResponse.json({ error: 'Debe cambiar su contraseña temporal.' }, { status: 403 });
    }

    if (userSession.passwordChangedAt) {
      const passwordChangedAt = new Date(userSession.passwordChangedAt);
      const daysSinceChange = (Date.now() - passwordChangedAt.getTime()) / (1000 * 60 * 60 * 24);
      if (daysSinceChange > 365) {
        return NextResponse.json({ error: 'Su contraseña ha expirado. Por favor actualícela.' }, { status: 403 });
      }
    }

    // 2. Parse search and filter parameters
    const { searchParams } = new URL(request.url);
    const statusFilter = searchParams.get('status'); // 'unread', 'read', 'replied' or null/all
    const searchQuery = searchParams.get('search'); // search term

    // Construct Prisma query options
    const whereClause: any = {};

    if (statusFilter && statusFilter !== 'all') {
      whereClause.status = statusFilter;
    }

    if (searchQuery) {
      whereClause.OR = [
        { firstName: { contains: searchQuery } },
        { lastName: { contains: searchQuery } },
        { email: { contains: searchQuery } },
        { phoneNumber: { contains: searchQuery } }
      ];
    }

    // Retrieve messages sorted by creation date descending
    const messages = await prisma.contactMessage.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(messages, { status: 200 });
  } catch (err) {
    console.error('Admin Messages API Error:', err);
    return NextResponse.json(
      { error: 'Ocurrió un error al obtener la bandeja de entrada.' },
      { status: 500 }
    );
  }
}
