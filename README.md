# 🏊‍♂️ Academia de Natación - Plataforma de Gestión

Sistema profesional para la gestión integral de una academia de natación.

## 📋 Tabla de Contenidos

- [Arquitectura](#arquitectura)
- [Fases del Proyecto](#fases-del-proyecto)
- [Tecnologías](#tecnologías)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Instalación](#instalación)
- [Documentación por Módulo](#documentación-por-módulo)

## 🏗️ Arquitectura

El proyecto sigue una arquitectura **monorepo** con los siguientes principios:

### Contextos Delimitados (Bounded Contexts)
1. **IAM** - Identity & Access Management (Usuarios, Roles, Permisos)
2. **Academy** - Gestión académica (Alumnos, Grupos, Planes, Asistencia)
3. **Access Control** - Control de acceso por código de barras (ACL)
4. **Dashboard** - Read Model para indicadores (CQRS)

### Patrones de Diseño Implementados
- **Repository**: Aislamiento del acceso a datos
- **Strategy**: Políticas de asistencia y descuentos
- **Observer/Event Bus**: Eventos desacoplados (inscripciones, pagos)
- **Factory**: Creación de usuarios según rol
- **DTO + Mapper**: Separación entre API y dominio

### Principios SOLID
- Responsabilidad única en servicios
- Abierto/cerrado para nuevos descuentos y políticas
- Segregación de interfaces por módulo
- Inversión de dependencias con repositorios

## 📅 Fases del Proyecto

### Fase 1: Configuración e Infraestructura ✅
- [x] Estructura monorepo
- [ ] Docker Compose (PostgreSQL, Redis)
- [ ] Configuración de NestJS
- [ ] Configuración de Prisma ORM
- [ ] Setup de TypeScript

### Fase 2: Módulo IAM (Usuarios y Roles)
- [ ] Entidades: User, Role, Permission
- [ ] Autenticación JWT
- [ ] Gestión dinámica de roles
- [ ] Permisos granulares
- [ ] Políticas de asistencia por rol

### Fase 3: Módulo Academy - Alumnos
- [ ] Entidades: Student, Enrollment, Plan, Group
- [ ] Ficha del alumno
- [ ] Inscripciones con wizard
- [ ] Descuentos por antigüedad
- [ ] Tarjetas con código de barras

### Fase 4: Módulo Academy - Grupos y Planes
- [ ] Gestión de planes (regulares y especiales)
- [ ] Gestión de grupos con horarios
- [ ] Control de cupos y ocupación
- [ ] Validación de superposición de horarios

### Fase 5: Control de Acceso (Escáner)
- [ ] BarcodeProvider (frontend)
- [ ] Endpoint unificado /access/scan
- [ ] Validación por horario y tolerancia
- [ ] Eventos globales sin interrupción
- [ ] Registro manual fallback

### Fase 6: Turno y Pagos
- [ ] Apertura/cierre de turno
- [ ] Registro de pagos con descuentos
- [ ] Generación asíncrona de recibos PDF
- [ ] Arqueo y discrepancias
- [ ] Gestión de adeudos

### Fase 7: Costos Operativos y Liquidaciones
- [ ] Registro de gastos operativos
- [ ] Liquidación de personal
- [ ] Políticas de horas extra/tardanza
- [ ] Tipos de pago configurables

### Fase 8: Dashboard y Reportes
- [ ] Widgets de indicadores clave
- [ ] Cumpleaños (día y semana)
- [ ] Alertas de morosos
- [ ] Personal en instalaciones
- [ ] Reportes exportables (Excel/PDF)

### Fase 9: Fidelización y WhatsApp
- [ ] Plantillas de mensajes configurables
- [ ] Integración con WhatsApp Business API
- [ ] Botones directos desde widgets
- [ ] Mensajes personalizados con placeholders

### Fase 10: Testing y Despliegue
- [ ] Tests unitarios (Jest)
- [ ] Tests E2E
- [ ] Dockerización completa
- [ ] Documentación final

## 🛠️ Tecnologías

### Backend
- **NestJS** (TypeScript) - Framework modular
- **Prisma** - ORM type-safe
- **PostgreSQL** - Base de datos relacional
- **Redis** - Caché y colas
- **BullMQ** - Procesamiento asíncrono
- **Socket.io** - Tiempo real
- **PDFKit** - Generación de PDFs

### Frontend
- **React** + **TypeScript**
- **Vite** - Build tool
- **TanStack Query** - Gestión de estado del servidor
- **Zustand** - Estado local
- **React Hook Form** - Formularios
- **Toastify** - Notificaciones

### Infraestructura
- **Docker** + **Docker Compose**
- **Git** - Control de versiones

## 📁 Estructura del Proyecto

```
swimming-academy/
├── apps/
│   ├── api/              # Backend NestJS
│   │   ├── src/
│   │   │   ├── modules/  # Módulos por contexto
│   │   │   │   ├── iam/         # Usuarios y roles
│   │   │   │   ├── academy/     # Alumnos, grupos, planes
│   │   │   │   ├── access/      # Control de acceso
│   │   │   │   ├── payments/    # Turno y pagos
│   │   │   │   ├── costs/       # Costos operativos
│   │   │   │   └── dashboard/   # Read models
│   │   │   ├── common/   # Guards, interceptors, filters
│   │   │   └── main.ts
│   │   └── package.json
│   │
│   └── web/              # Frontend React
│       ├── src/
│       │   ├── components/
│       │   ├── pages/
│       │   ├── providers/  # BarcodeProvider
│       │   └── hooks/
│       └── package.json
│
├── packages/
│   ├── database/         # Prisma schema y migraciones
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   └── package.json
│   │
│   └── common/           # Utilidades compartidas
│       ├── types/
│       ├── utils/
│       └── package.json
│
├── docker/
│   ├── Dockerfile.api
│   ├── Dockerfile.web
│   └── docker-compose.yml
│
├── package.json          # Root package.json (workspaces)
├── turbo.json            # Configuración Turborepo
└── README.md
```

## 🚀 Instalación

### Prerrequisitos
- Node.js >= 20.0.0
- npm >= 10.0.0
- Docker y Docker Compose

### Pasos

1. **Clonar el repositorio**
```bash
git clone <repository-url>
cd swimming-academy
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Levantar servicios Docker**
```bash
npm run docker:up
```

4. **Ejecutar migraciones**
```bash
npm run db:migrate
```

5. **Sembrar datos iniciales (opcional)**
```bash
npm run db:seed
```

6. **Iniciar desarrollo**
```bash
npm run dev
```

El backend estará disponible en `http://localhost:3000`  
El frontend estará disponible en `http://localhost:5173`

## 📊 Reglas de Negocio Clave

### Asistencia
- Validación en ventana de horario (schedule ± tolerancia)
- 3 faltas consecutivas → alerta de retención
- Registro global por código de barras (CI o único)
- Fallback a registro manual

### Pagos
- Descuento automático por antigüedad
- Mes corre independientemente de faltas
- Adeudos sin recargos automáticos
- Recibos PDF generados asíncronamente

### Congelaciones
- Solo Admin/permiso aprueba
- Pausa vencimiento y acumula días
- Límite de días configurable

### Liquidaciones
- Múltiples tipos de pago (hora/día/semana/quincena/mes)
- Políticas configurables por rol
- Horas registradas vs esperadas

## 🔐 Seguridad

- Autenticación JWT
- Autorización basada en roles y permisos
- Encriptación de contraseñas (bcrypt)
- Validación de datos con class-validator
- Interceptor de auditoría (created_by, updated_by)

## 📝 Licencia

Propietario - Todos los derechos reservados

---

**Nota**: Este proyecto no incluye node_modules en el repositorio. Ejecutar `npm install` después de clonar.
