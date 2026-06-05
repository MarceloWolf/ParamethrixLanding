import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../auth/[...nextauth]/route';
import { prisma } from '@/lib/db';

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // 1. Authenticate session
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
    }

    const messageId = params.id;
    const { status: newStatus } = await request.json();

    if (!newStatus || !['unread', 'read', 'replied'].includes(newStatus)) {
      return NextResponse.json(
        { error: 'Estado de mensaje inválido.' },
        { status: 400 }
      );
    }

    // 2. Check if message exists
    const message = await prisma.contactMessage.findUnique({
      where: { id: messageId }
    });

    if (!message) {
      return NextResponse.json(
        { error: 'Mensaje no encontrado.' },
        { status: 404 }
      );
    }

    // 3. Update status in database
    const updated = await prisma.contactMessage.update({
      where: { id: messageId },
      data: { status: newStatus }
    });

    return NextResponse.json(updated, { status: 200 });
  } catch (err) {
    console.error('Update Message Status Error:', err);
    return NextResponse.json(
      { error: 'Error al cambiar el estado del mensaje.' },
      { status: 500 }
    );
  }
}
