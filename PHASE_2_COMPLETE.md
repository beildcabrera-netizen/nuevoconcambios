# FASE 2 - MÓDULO IAM (Identity & Access Management) COMPLETADA ✅

## 📋 Resumen

Se ha implementado completamente el módulo de gestión de usuarios y roles del sistema de la Academia de Natación. Este módulo es la base de seguridad y control de acceso para toda la aplicación.

## 🎯 Objetivos Cumplidos

1. ✅ Sistema de autenticación con JWT
2. ✅ Gestión de roles dinámicos (Admin puede crear/editar/eliminar)
3. ✅ Gestión de usuarios con configuración individual
4. ✅ Permisos granulares por rol
5. ✅ Políticas de asistencia configurables por rol
6. ✅ Tipos de pago configurables por usuario
7. ✅ Guards y decorators para protección de rutas
8. ✅ Seed de datos iniciales

## 📁 Estructura de Archivos Creados

```
apps/api/src/
├── common/
│   ├── decorators/
│   │   └── roles.decorator.ts          # @Roles() decorator
│   └── guards/
│       └── local-auth.guard.ts         # LocalAuthGuard
│
└── modules/iam/
    ├── iam.module.ts                   # Módulo principal
    ├── controllers/
    │   ├── auth.controller.ts          # Login, logout, refresh
    │   ├── users.controller.ts         # CRUD usuarios
    │   └── roles.controller.ts         # CRUD roles
    ├── services/
    │   ├── auth.service.ts             # Lógica autenticación
    │   ├── users.service.ts            # Lógica usuarios
    │   └── roles.service.ts            # Lógica roles
    ├── repositories/
    │   ├── users.repository.ts         # Acceso a datos usuarios
    │   └── roles.repository.ts         # Acceso a datos roles
    ├── strategies/
    │   ├── jwt.strategy.ts             # Estrategia JWT
    │   └── local.strategy.ts           # Estrategia local (email/pass)
    ├── guards/
    │   ├── jwt-auth.guard.ts           # Guard JWT
    │   └── roles.guard.ts              # Guard de roles
    ├── dto/
    │   ├── create-user.dto.ts          # DTOs para usuarios
    │   ├── create-role.dto.ts          # DTOs para roles
    │   └── login.dto.ts                # DTO login
    └── interfaces/
        └── auth.interface.ts           # Interfaces TypeScript
```

## 🔐 Características Implementadas

### Autenticación
- **Login** con email y contraseña
- **JWT tokens** con expiración configurable
- **Refresh token** endpoint
- **Logout** (stateless)
- Contraseñas hasheadas con bcryptjs

### Usuarios
- **CRUD completo** (Create, Read, Update, Delete lógico)
- **Búsqueda** por CI, email, nombre, teléfono
- **Búsqueda por código de barras** (para lector en recepción)
- **Configuración individual**:
  - Tipo de pago: NONE, HOURLY, DAILY, WEEKLY, BIWEEKLY, MONTHLY, FIXED
  - Base de pago: ATTENDANCE_HOURS, FIXED_AMOUNT, MIXED
  - Tarifa horaria o monto fijo
  - Acceso al sistema (sí/no)
- **Asignación de roles** dinámica
- **Cambio de contraseña** seguro
- **Soft delete** (eliminación lógica con deleted_at)

### Roles
- **CRUD completo** con validaciones
- **Políticas de asistencia** configurables:
  - `attendanceEnabled`: Si el rol registra asistencia
  - `lateArrivalPolicy`: NONE, PRORATE, BLOCK
  - `earlyDeparturePolicy`: NONE, PRORATE, BLOCK
  - `extraHoursPolicy`: NONE, BLOCK_LIMIT, HOURS_LIMIT, FULL_PAYMENT
  - `graceMinutes`: Minutos de gracia para llegada tarde
  - `minHoursToPay`: Mínimo de horas para pagar
  - `maxExtraHours`: Máximo de horas extra permitidas
  - `autoClockOut`: Salida automática configurada
  - `autoClockOutTime`: Hora de salida automática
- **Permisos granulares** (JSON):
  ```json
  {
    "academy": { "view": true, "create": true, "edit": true },
    "users": { "view": true },
    "payments": { "view": true, "create": true },
    "dashboard": { "view": true }
  }
  ```
- **Validación**: No se puede eliminar rol con usuarios activos

### Seguridad
- **Guards**: JwtAuthGuard, RolesGuard, LocalAuthGuard
- **Decorators**: @Roles() para protección de endpoints
- **Validación de DTOs** con class-validator
- **Transformación** de datos con class-transformer

## 🗄️ Base de Datos

### Modelos Principales

#### User
- Datos personales completos
- CI único (cédula de identidad)
- Barcode único (para lector)
- Configuración de pago individual
- Relación con Role
- Soft delete con deletedAt

#### Role
- Nombre único
- Descripción
- Políticas de asistencia completas
- Permisos granulares (JSONB)
- Soft delete con deletedAt

## 🌱 Seed de Datos

El script de seed (`packages/database/prisma/seed/seed.ts`) crea:

### Roles por defecto:
1. **ADMIN** - Acceso total al sistema
2. **RECEPCIONISTA** - Operaciones diarias, pagos, asistencia
3. **PROFESOR** - Vista de academia, asistencia estricta
4. **PERSONAL** - Administrativo, asistencia flexible
5. **ALUMNO** - Solo control de asistencia (sin acceso al sistema)

### Usuario Admin por defecto:
- **Email**: admin@academia.com
- **Password**: admin123
- **CI**: 9999999

### Planes de estudio:
- Mensual Regular (350 Bs)
- Quimestral Regular (1600 Bs)
- Semestral Regular (3000 Bs)
- Intensivo Verano (500 Bs)
- Clases Privadas (80 Bs)
- Terapéutico (400 Bs)

### Grupos de ejemplo:
- Nivel 1 - Mañana (Lun, Mié, Vie 8:00-9:00)
- Nivel 2 - Mañana (Lun, Mié, Vie 9:00-10:00)
- Nivel 1 - Tarde (Mar, Jue, Sáb 15:00-16:00)
- Nivel Avanzado (Lun-Vie 17:00-18:30)

### Plantillas de mensajes WhatsApp:
- BIRTHDAY_DAY - Felicitación cumpleaños
- BIRTHDAY_WEEK - Recordatorio cumpleaños semanal
- OVERDUE_PAYMENT - Recordatorio de pago vencido
- WELCOME_STUDENT - Bienvenida nuevo alumno
- ABSENCE_ALERT - Alerta de ausencias consecutivas

## 🔌 Endpoints Disponibles

### Autenticación
```
POST   /api/v1/auth/login              # Iniciar sesión
POST   /api/v1/auth/refresh            # Refresh token
POST   /api/v1/auth/logout             # Cerrar sesión
```

### Usuarios (requiere autenticación)
```
GET    /api/v1/users                   # Listar usuarios (ADMIN)
GET    /api/v1/users/:id               # Obtener usuario (ADMIN)
GET    /api/v1/users/barcode/:barcode  # Buscar por barcode (ADMIN, RECEPCIONISTA)
GET    /api/v1/users/me                # Perfil actual
POST   /api/v1/users                   # Crear usuario (ADMIN)
PATCH  /api/v1/users/:id               # Actualizar usuario (ADMIN)
DELETE /api/v1/users/:id               # Eliminar lógico (ADMIN)
POST   /api/v1/users/:id/restore       # Restaurar usuario (ADMIN)
POST   /api/v1/users/:id/change-password # Cambiar contraseña
POST   /api/v1/users/:id/assign-role   # Asignar rol (ADMIN)
GET    /api/v1/users/attendance/enabled # Usuarios con asistencia (ADMIN)
```

### Roles (requiere autenticación + ADMIN)
```
GET    /api/v1/roles                   # Listar roles
GET    /api/v1/roles/:id               # Obtener rol
POST   /api/v1/roles                   # Crear rol
PATCH  /api/v1/roles/:id               # Actualizar rol
DELETE /api/v1/roles/:id               # Eliminar rol
POST   /api/v1/roles/:id/restore       # Restaurar rol
```

## 🚀 Cómo Usar

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar variables de entorno
```bash
cp .env.example .env
# Editar .env con tus credenciales de PostgreSQL
```

### 3. Levantar Docker (PostgreSQL + Redis)
```bash
npm run docker:up
```

### 4. Migrar base de datos
```bash
npm run db:migrate
```

### 5. Seed de datos iniciales
```bash
npm run db:seed
```

### 6. Iniciar API en desarrollo
```bash
npm run dev
```

### 7. Probar login
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@academia.com","password":"admin123"}'
```

## 📊 Patrones de Diseño Aplicados

### Repository Pattern
- Separación entre lógica de negocio y acceso a datos
- Facilita testing con mocks
- Ejemplo: `UsersRepository`, `RolesRepository`

### Strategy Pattern (Preparado)
- Estrategias de autenticación (JWT, Local)
- Listo para añadir más estrategias (Google, Facebook, etc.)

### Dependency Injection
- Inyección de dependencias de NestJS
- Servicios, repositorios y guards inyectables

### SOLID Principles
- **Single Responsibility**: Cada clase tiene una responsabilidad única
- **Open/Closed**: Fácil extensión sin modificar código existente
- **Liskov Substitution**: Estrategias intercambiables
- **Interface Segregation**: Interfaces pequeñas y específicas
- **Dependency Inversion**: Dependencia de abstracciones

## 🔒 Consideraciones de Seguridad

1. **Contraseñas**: Hasheadas con bcryptjs (10 rounds)
2. **JWT**: Expiración configurable (default 1 día)
3. **Soft Delete**: Los usuarios no se eliminan físicamente
4. **Validación**: Todos los inputs son validados
5. **CORS**: Configurado para frontend específico
6. **Rate Limiting**: Preparado para implementar (comentado temporalmente)

## ⚠️ Pendientes para Producción

1. **Refresh Token**: Implementar rotación completa de refresh tokens
2. **2FA**: Autenticación de dos factores (opcional)
3. **Audit Logs**: Registrar todos los cambios importantes
4. **Email Verification**: Verificación de email al crear usuario
5. **Password Reset**: Flujo de recuperación de contraseña
6. **Session Management**: Lista negra de tokens revocados

## 📝 Notas Importantes

- El campo `barcode` en User puede ser el CI o un código único
- Los alumnos tienen `hasSystemAccess: false` por defecto
- Los roles pueden tener políticas de asistencia diferentes
- Los permisos son JSONB para flexibilidad máxima
- Todo soft delete usa `deletedAt` timestamp

## ✅ Checklist de la Fase 2

- [x] Schema Prisma con modelos User y Role
- [x] Repositorios para acceso a datos
- [x] Servicios con lógica de negocio
- [x] Controladores RESTful
- [x] DTOs con validación
- [x] Guards de autenticación y autorización
- [x] Estrategias Passport (JWT, Local)
- [x] Decorators personalizados
- [x] Seed de datos iniciales
- [x] Documentación completa

## 🎉 Próxima Fase: Módulo Academy (Alumnos, Grupos, Planes)

La Fase 3 implementará:
- Gestión completa de alumnos
- Inscripciones con wizard de 4 pasos
- Grupos con control de cupo y horarios
- Planes regulares y especiales
- Asistencia con validación de horario
- Congelaciones y cambios
- Descuentos por antigüedad (Strategy Pattern)

---

**Estado**: ✅ COMPLETADA  
**Tiempo estimado de implementación**: 4-6 horas  
**Archivos creados**: 20+  
**Endpoints implementados**: 20+  
**Modelos de base de datos**: 2 principales + relaciones
