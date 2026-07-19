import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // ============================================
  // 1. CREAR ROLES POR DEFECTO
  // ============================================
  console.log('📋 Creating default roles...');

  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: {
      name: 'ADMIN',
      description: 'Administrador del sistema con acceso total',
      attendanceEnabled: false,
      permissions: {
        academy: { full: true },
        users: { full: true },
        roles: { full: true },
        payments: { full: true },
        costs: { full: true },
        dashboard: { full: true },
        settings: { full: true },
      },
    },
  });

  const recepcionistaRole = await prisma.role.upsert({
    where: { name: 'RECEPCIONISTA' },
    update: {},
    create: {
      name: 'RECEPCIONISTA',
      description: 'Recepcionista con acceso a operaciones diarias',
      attendanceEnabled: true,
      lateArrivalPolicy: 'PRORATE',
      earlyDeparturePolicy: 'PRORATE',
      extraHoursPolicy: 'NONE',
      graceMinutes: 5,
      minHoursToPay: 4,
      permissions: {
        academy: { view: true, create: true, edit: true },
        users: { view: true },
        payments: { view: true, create: true },
        dashboard: { view: true },
      },
    },
  });

  const profesorRole = await prisma.role.upsert({
    where: { name: 'PROFESOR' },
    update: {},
    create: {
      name: 'PROFESOR',
      description: 'Profesor de natación',
      attendanceEnabled: true,
      lateArrivalPolicy: 'BLOCK',
      earlyDeparturePolicy: 'BLOCK',
      extraHoursPolicy: 'HOURS_LIMIT',
      graceMinutes: 0,
      minHoursToPay: 1,
      maxExtraHours: 2,
      permissions: {
        academy: { view: true },
        dashboard: { view: true },
      },
    },
  });

  const personalRole = await prisma.role.upsert({
    where: { name: 'PERSONAL' },
    update: {},
    create: {
      name: 'PERSONAL',
      description: 'Personal administrativo',
      attendanceEnabled: true,
      lateArrivalPolicy: 'PRORATE',
      earlyDeparturePolicy: 'PRORATE',
      extraHoursPolicy: 'NONE',
      graceMinutes: 10,
      minHoursToPay: 4,
      permissions: {
        academy: { view: true },
        dashboard: { view: true },
      },
    },
  });

  const alumnoRole = await prisma.role.upsert({
    where: { name: 'ALUMNO' },
    update: {},
    create: {
      name: 'ALUMNO',
      description: 'Alumno de la academia (solo para control de asistencia)',
      attendanceEnabled: false,
      hasSystemAccess: false,
      permissions: {},
    },
  });

  console.log(`✅ Created ${await prisma.role.count()} roles`);

  // ============================================
  // 2. CREAR USUARIO ADMIN POR DEFECTO
  // ============================================
  console.log('👤 Creating default admin user...');

  const hashedPassword = await bcrypt.hash('admin123', 10);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@academia.com' },
    update: {},
    create: {
      ci: '9999999',
      firstName: 'Administrador',
      lastName: 'Principal',
      email: 'admin@academia.com',
      password: hashedPassword,
      barcode: '9999999',
      roleId: adminRole.id,
      hasSystemAccess: true,
      isActive: true,
      paymentType: 'FIXED',
      paymentBase: 'FIXED_AMOUNT',
      fixedAmount: 0,
    },
  });

  console.log(`✅ Admin user created: admin@academia.com / admin123`);

  // ============================================
  // 3. CREAR PLANES DE ESTUDIO POR DEFECTO
  // ============================================
  console.log('📚 Creating default plans...');

  const plans = [
    {
      name: 'Mensual Regular',
      description: 'Plan mensual estándar',
      type: 'REGULAR',
      duration: 'MONTHLY',
      price: 350,
      durationDays: 30,
    },
    {
      name: 'Quimestral Regular',
      description: 'Plan quimestral con descuento',
      type: 'REGULAR',
      duration: 'QUIMESTRAL',
      price: 1600,
      durationDays: 150,
    },
    {
      name: 'Semestral Regular',
      description: 'Plan semestral con mayor descuento',
      type: 'REGULAR',
      duration: 'SEMESTRAL',
      price: 3000,
      durationDays: 180,
    },
    {
      name: 'Intensivo Verano',
      description: 'Curso intensivo de verano',
      type: 'SPECIAL',
      duration: 'INTENSIVE',
      price: 500,
      durationDays: 20,
    },
    {
      name: 'Clases Privadas',
      description: 'Clases individuales',
      type: 'SPECIAL',
      duration: 'PRIVATE',
      price: 80,
      durationDays: 1,
    },
    {
      name: 'Terapéutico',
      description: 'Natación terapéutica',
      type: 'SPECIAL',
      duration: 'THERAPEUTIC',
      price: 400,
      durationDays: 30,
    },
  ];

  for (const plan of plans) {
    await prisma.academyPlan.upsert({
      where: { name: plan.name },
      update: {},
      create: plan,
    });
  }

  console.log(`✅ Created ${await prisma.academyPlan.count()} plans`);

  // ============================================
  // 4. CREAR GRUPOS DE EJEMPLO
  // ============================================
  console.log('🏊 Creating sample groups...');

  const groups = [
    {
      name: 'Nivel 1 - Mañana',
      scheduleStart: new Date('2024-01-01T08:00:00'),
      scheduleEnd: new Date('2024-01-01T09:00:00'),
      toleranceMinutes: 10,
      maxCapacity: 15,
      level: 'Principiante',
      daysOfWeek: [1, 3, 5], // Lunes, Miércoles, Viernes
    },
    {
      name: 'Nivel 2 - Mañana',
      scheduleStart: new Date('2024-01-01T09:00:00'),
      scheduleEnd: new Date('2024-01-01T10:00:00'),
      toleranceMinutes: 10,
      maxCapacity: 15,
      level: 'Intermedio',
      daysOfWeek: [1, 3, 5],
    },
    {
      name: 'Nivel 1 - Tarde',
      scheduleStart: new Date('2024-01-01T15:00:00'),
      scheduleEnd: new Date('2024-01-01T16:00:00'),
      toleranceMinutes: 10,
      maxCapacity: 15,
      level: 'Principiante',
      daysOfWeek: [2, 4, 6],
    },
    {
      name: 'Nivel Avanzado',
      scheduleStart: new Date('2024-01-01T17:00:00'),
      scheduleEnd: new Date('2024-01-01T18:30:00'),
      toleranceMinutes: 5,
      maxCapacity: 10,
      level: 'Avanzado',
      daysOfWeek: [1, 2, 3, 4, 5],
    },
  ];

  for (const group of groups) {
    await prisma.academyGroup.upsert({
      where: { name: group.name },
      update: {},
      create: {
        ...group,
        currentEnrollment: 0,
        isActive: true,
      },
    });
  }

  console.log(`✅ Created ${await prisma.academyGroup.count()} groups`);

  // ============================================
  // 5. CREAR PLANTILLAS DE MENSAJES
  // ============================================
  console.log('💬 Creating message templates...');

  const templates = [
    {
      code: 'BIRTHDAY_DAY',
      name: 'Cumpleaños - Día',
      message: '¡Feliz cumpleaños {name}! 🎉🎂 Que tengas un día maravilloso lleno de alegría. ¡Te esperamos en la piscina!',
      isActive: true,
    },
    {
      code: 'BIRTHDAY_WEEK',
      name: 'Cumpleaños - Semana',
      message: 'Hola {name}! 🎈 En estos próximos 7 días celebramos tu cumpleaños. ¡Prepárate para una clase especial!',
      isActive: true,
    },
    {
      code: 'OVERDUE_PAYMENT',
      name: 'Pago Vencido',
      message: 'Estimado tutor de {name}, recordamos que tiene un pago pendiente de {days} días. Regularice su situación para continuar con las clases. Gracias.',
      isActive: true,
    },
    {
      code: 'WELCOME_STUDENT',
      name: 'Bienvenida Alumno',
      message: '¡Bienvenido/a {name} a nuestra Academia de Natación! 🏊‍♂️ Estamos emocionados de ser parte de tu aprendizaje. Tu grupo es {group}.',
      isActive: true,
    },
    {
      code: 'ABSENCE_ALERT',
      name: 'Alerta de Ausencia',
      message: 'Hola! Notamos que {name} ha faltado 3 clases consecutivas. ¿Todo bien? Estamos aquí para ayudarte. Contáctanos.',
      isActive: true,
    },
  ];

  for (const template of templates) {
    await prisma.messageTemplate.upsert({
      where: { code: template.code },
      update: {},
      create: template,
    });
  }

  console.log(`✅ Created ${await prisma.messageTemplate.count()} message templates`);

  // ============================================
  // RESUMEN FINAL
  // ============================================
  console.log('\n========================================');
  console.log('✅ Database seeded successfully!');
  console.log('========================================');
  console.log(`Roles: ${await prisma.role.count()}`);
  console.log(`Users: ${await prisma.user.count()}`);
  console.log(`Plans: ${await prisma.academyPlan.count()}`);
  console.log(`Groups: ${await prisma.academyGroup.count()}`);
  console.log(`Message Templates: ${await prisma.messageTemplate.count()}`);
  console.log('\n📝 Default credentials:');
  console.log('   Email: admin@academia.com');
  console.log('   Password: admin123');
  console.log('========================================\n');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
