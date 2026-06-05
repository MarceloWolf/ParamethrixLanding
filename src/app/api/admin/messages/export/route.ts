import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../auth/[...nextauth]/route';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    // 1. Authenticate session
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return new Response('No autorizado.', { status: 401 });
    }

    const userSession = session.user as any;
    if (userSession.mustChangePassword === true) {
      return new Response('Debe cambiar su contraseña temporal.', { status: 403 });
    }

    if (userSession.passwordChangedAt) {
      const passwordChangedAt = new Date(userSession.passwordChangedAt);
      const daysSinceChange = (Date.now() - passwordChangedAt.getTime()) / (1000 * 60 * 60 * 24);
      if (daysSinceChange > 365) {
        return new Response('Su contraseña ha expirado. Por favor actualícela.', { status: 403 });
      }
    }

    // 2. Fetch all messages
    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' }
    });

    // 3. Generate CSV content
    const headers = [
      'ID',
      'Fecha Registro',
      'Nombre',
      'Apellido',
      'Email',
      'Codigo Pais',
      'Telefono',
      'Mensaje',
      'Estado'
    ];

    const rows = messages.map(msg => [
      msg.id,
      msg.createdAt.toISOString().split('T')[0],
      // Double quote wrap to handle commas and double quotes in fields
      `"${msg.firstName.replace(/"/g, '""')}"`,
      `"${msg.lastName.replace(/"/g, '""')}"`,
      msg.email,
      msg.phoneCountryCode,
      msg.phoneNumber,
      `"${msg.message.replace(/"/g, '""').replace(/\n/g, ' ')}"`, // replace newlines with space
      msg.status
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    // Add UTF-8 BOM so Excel displays accents and special characters correctly
    const bom = '\uFEFF';
    
    return new Response(bom + csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="leads_parametrix.csv"'
      }
    });
  } catch (err) {
    console.error('Export CSV Error:', err);
    return new Response('Error interno al exportar los datos.', { status: 500 });
  }
}
