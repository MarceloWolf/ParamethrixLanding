import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { firstName, lastName, email, phoneCountryCode, phoneNumber, message } = body;

    // 1. Strict Backend Validations
    if (!firstName || !lastName || !email || !phoneCountryCode || !phoneNumber) {
      return NextResponse.json(
        { error: 'Todos los campos obligatorios deben completarse.' },
        { status: 400 }
      );
    }

    // Name regex validation
    const nameRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑçÇüÜïÏ\s\-\']+$/;
    if (
      firstName.length < 2 || firstName.length > 50 || !nameRegex.test(firstName) ||
      lastName.length < 2 || lastName.length > 50 || !nameRegex.test(lastName)
    ) {
      return NextResponse.json(
        { error: 'El formato de Nombre o Apellido es inválido. Solo se admiten letras y espacios.' },
        { status: 400 }
      );
    }

    // Email regex validation (xxx@ccc.com)
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (email.length > 100 || !emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'El formato de Correo Electrónico es inválido.' },
        { status: 400 }
      );
    }

    // Phone digits check (only numbers)
    const phoneDigits = phoneNumber.replace(/\D/g, '');
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      return NextResponse.json(
        { error: 'El número de teléfono tiene una longitud inválida.' },
        { status: 400 }
      );
    }

    // Message limit validation
    if (message && message.length > 2000) {
      return NextResponse.json(
        { error: 'El mensaje supera el límite máximo de 2000 caracteres.' },
        { status: 400 }
      );
    }

    // 2. Persist in SQLite Database
    const newMessage = await prisma.contactMessage.create({
      data: {
        firstName,
        lastName,
        email,
        phoneCountryCode,
        phoneNumber: phoneDigits,
        message: message || '',
        status: 'unread'
      }
    });

    return NextResponse.json(
      { success: true, id: newMessage.id },
      { status: 200 }
    );
  } catch (err) {
    console.error('API Contact Error:', err);
    return NextResponse.json(
      { error: 'Ocurrió un error en el servidor al registrar tu consulta.' },
      { status: 500 }
    );
  }
}
