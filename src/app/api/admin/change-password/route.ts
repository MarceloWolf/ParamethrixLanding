import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]/route';
import { prisma } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  try {
    // 1. Session verification
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const { currentPassword, newPassword } = await request.json();

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: 'Por favor complete todos los campos.' },
        { status: 400 }
      );
    }

    // 2. Strength validation: 8-12 characters, upper, lower, digit, special character
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[#$@!%*?&])[A-Za-z\d#$@!%*?&]{8,12}$/;
    if (!passwordRegex.test(newPassword)) {
      return NextResponse.json(
        { error: 'La contraseña debe tener entre 8 y 12 caracteres, incluyendo al menos una mayúscula, una minúscula, un número y un carácter especial.' },
        { status: 400 }
      );
    }

    // 3. Retrieve user from db
    const user = await prisma.adminUser.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return NextResponse.json({ error: 'Usuario no encontrado.' }, { status: 404 });
    }

    // 4. Verify current password matches
    const isCurrentValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isCurrentValid) {
      return NextResponse.json(
        { error: 'La contraseña actual ingresada es incorrecta.' },
        { status: 400 }
      );
    }

    // 5. Historial de contraseñas: Check that new password doesn't match any past hash
    const history = await prisma.passwordHistory.findMany({
      where: { userId }
    });

    const results = await Promise.all(
      history.map((entry) => bcrypt.compare(newPassword, entry.passwordHash))
    );

    if (results.some((isRepeated) => isRepeated)) {
      return NextResponse.json(
        { error: 'No puedes reutilizar contraseñas anteriores ni la clave temporal provista por el sistema. Por favor introduzca una contraseña nueva.' },
        { status: 400 }
      );
    }

    // 6. Hash new password and update database
    const newHash = await bcrypt.hash(newPassword, 10);

    // Run in transaction to guarantee consistency
    await prisma.$transaction([
      // Add to password history
      prisma.passwordHistory.create({
        data: {
          userId,
          passwordHash: newHash
        }
      }),
      // Update user password and reset mustChangePassword flag
      prisma.adminUser.update({
        where: { id: userId },
        data: {
          passwordHash: newHash,
          mustChangePassword: false,
          passwordChangedAt: new Date()
        }
      })
    ]);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    console.error('Change Password API Error:', err);
    return NextResponse.json(
      { error: 'Ocurrió un error interno en el servidor.' },
      { status: 500 }
    );
  }
}
