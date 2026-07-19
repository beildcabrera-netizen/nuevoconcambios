# ============================================
# FASE 1: Configuración e Infraestructura
# ============================================

## Objetivo
Establecer la base técnica del proyecto con todas las herramientas necesarias para el desarrollo.

## Entregables

### 1. Estructura Monorepo ✅
- [x] Root package.json con workspaces
- [x] Carpetas apps/ y packages/
- [x] TypeScript base config
- [x] README con documentación inicial

### 2. Backend NestJS
- [ ] Configurar NestJS en apps/api/
- [ ] Módulos base: IAM, Academy, Access, Payments, Costs, Dashboard
- [ ] Interceptors globales (auditoría, logging)
- [ ] Guards de autenticación y autorización
- [ ] Filters de excepciones
- [ ] Event Bus para eventos desacoplados

### 3. Base de Datos Prisma
- [x] Schema completo con todos los modelos
- [ ] Migraciones iniciales
- [ ] Seed data para desarrollo
- [ ] Scripts de utilidad (db:migrate, db:seed, db:studio)

### 4. Docker Compose
- [x] PostgreSQL configurado
- [x] Redis configurado
- [ ] Dockerfile para API
- [ ] Dockerfile para Web
- [ ] Volúmenes persistentes
- [ ] Health checks

### 5. Variables de Entorno
- [x] .env.example completo
- [ ] Documentación de configuración

## Criterios de Aceptación
1. Ejecutar `npm run docker:up` levanta PostgreSQL y Redis
2. Ejecutar `npm run db:migrate` crea todas las tablas
3. API responde en http://localhost:3000
4. Schema de Prisma refleja todos los modelos del requerimiento

---

# ============================================
# FASE 2: Módulo IAM (Usuarios y Roles)
# ============================================

## Objetivo
Implementar sistema de autenticación, gestión de usuarios y roles dinámicos.

## Historias de Usuario

### US-2.1: Gestión de Roles
**Como** Admin  
**Quiero** crear, editar y eliminar roles dinámicamente  
**Para** adaptar el sistema a diferentes cargos sin cambiar código

**Criterios:**
- CRUD completo de roles
- Configuración de asistencia por rol (políticas de tardanza, horas extra)
- Permisos granulares por módulo (ver, crear, editar, eliminar, exportar)
- Soft delete (deletedAt)
- No se puede eliminar rol con usuarios activos

### US-2.2: Gestión de Usuarios
**Como** Admin  
**Quiero** crear usuarios asignando roles y configuraciones individuales  
**Para** controlar acceso al sistema y modalidad de pago

**Criterios:**
- CRUD de usuarios con CI único
- Asignación de rol dinámico
- Configuración individual de pago (none/hourly/daily/weekly/biweekly/monthly/fixed)
- Base de pago (attendance_hours/fixed_amount/mixed)
- Generación de código de barras (CI o único)
- Toggle hasSystemAccess (solo asistencia o también sistema)
- Hash de contraseña con bcrypt

### US-2.3: Autenticación JWT
**Como** Usuario registrado  
**Quiero** iniciar sesión con email y contraseña  
**Para** acceder al sistema según mis permisos

**Criterios:**
- Login con email/password
- Generación de JWT con refresh token
- Middleware de autenticación
- Decorador @CurrentUser()
- Logout invalidando token

### US-2.4: Horarios de Personal/Profesores
**Como** Admin  
**Quiero** asignar bloques horarios variables por día  
**Para** controlar asistencia de personal con horarios flexibles

**Criterios:**
- Múltiples bloques por día
- Configuración por día de semana (0-6)
- Asociación opcional a grupo (profesores)
- Horas esperadas calculadas desde bloques

## Endpoints

```
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/auth/refresh

GET    /api/roles
POST   /api/roles
PUT    /api/roles/:id
DELETE /api/roles/:id

GET    /api/users
POST   /api/users
PUT    /api/users/:id
DELETE /api/users/:id
POST   /api/users/:id/barcode/regenerate

GET    /api/users/:id/time-blocks
POST   /api/users/:id/time-blocks
PUT    /api/users/:id/time-blocks/:blockId
DELETE /api/users/:id/time-blocks/:blockId
```

## Modelos Involucrados
- User
- Role
- TimeBlock
- Attendance (parcial)

---

# ============================================
# FASE 3: Módulo Academy - Alumnos e Inscripciones
# ============================================

## Objetivo
Gestionar el ciclo de vida del alumno: ficha, inscripciones, planes, grupos.

## Historias de Usuario

### US-3.1: Ficha del Alumno
**Como** Recepcionista  
**Quiero** registrar y mantener actualizada la ficha del alumno  
**Para** tener información completa de contacto y emergencia

**Criterios:**
- Datos personales completos
- Información del tutor (nombre, teléfono, email)
- Contacto de emergencia
- Información médica (alergias, condiciones)
- Estado activo/inactivo
- Relación 1:1 con User

### US-3.2: Planes
**Como** Admin  
**Quiero** crear planes regulares y especiales  
**Para** ofrecer diferentes opciones de matrícula

**Criterios:**
- Tipos: Regular (mensual, quimestral, semestral) y Especial (intensivos, verano, privados, terapéuticos)
- Precio y duración en días
- Activar/desactivar sin eliminar
- Soft delete

### US-3.3: Grupos
**Como** Admin  
**Quiero** crear grupos con horario y cupo  
**Para** organizar alumnos por nivel y disponibilidad

**Criterios:**
- Nombre, nivel, profesor asignado
- Horario (inicio, fin) con tolerance_minutes
- Días de la semana (array 0-6)
- Cupo máximo y ocupación actual
- Validación de no superposición de horarios para mismo profesor

### US-3.4: Inscripción con Wizard
**Como** Recepcionista  
**Quiero** inscribir un alumno en 4 pasos  
**Para** asegurar que todos los datos estén completos

**Pasos:**
1. Datos del alumno (crear o seleccionar existente)
2. Selección de plan (con precios y duración)
3. Selección de grupo (valida cupo disponible)
4. Pago inicial (con cálculo de descuento por antigüedad)

**Criterios:**
- Transaccional (si falla un paso, rollback)
- Generación automática de enrollment
- Impresión de tarjeta con código de barras
- Cálculo de fecha de vencimiento

### US-3.5: Descuento por Antigüedad
**Como** Sistema  
**Debo** calcular descuento automático según antigüedad  
**Para** fidelizar alumnos de larga data

**Regla:**
- Patrón Strategy para permitir múltiples estrategias
- Estrategia AntiquityDiscountCalculator
- Configurable desde settings
- Se muestra en recibo: original, descuento, motivo, total

### US-3.6: Cambios (Grupo, Horario, Plan)
**Como** Admin  
**Quiero** realizar cambios de grupo, horario o plan  
**Para** adaptar la inscripción a necesidades del alumno

**Criterios:**
- Cambio de grupo: valida cupo y no cruce de horarios
- Cambio de horario: dentro del mismo grupo, valida superposición
- Cambio de plan: prorrateo automático, cobro diferencia o crédito
- Todos los cambios quedan registrados en AcademyEnrollmentChange
- Sin costo para cambio de grupo/horario

### US-3.7: Congelaciones
**Como** Admin  
**Quiero** congelar una inscripción por licencia médica  
**Para** pausar el vencimiento sin perder la vacante

**Criterios:**
- Solo Admin o rol con permiso aprueba
- Pausa vencimiento
- Acumula días consumidos
- Límite configurable de días
- Reactivación recupera grupo o según disponibilidad

## Endpoints

```
GET    /api/students
POST   /api/students
PUT    /api/students/:id
DELETE /api/students/:id

GET    /api/plans
POST   /api/plans
PUT    /api/plans/:id
DELETE /api/plans/:id

GET    /api/groups
POST   /api/groups
PUT    /api/groups/:id
DELETE /api/groups/:id
GET    /api/groups/:id/occupancy

POST   /api/enrollments/wizard
PUT    /api/enrollments/:id/change-group
PUT    /api/enrollments/:id/change-schedule
PUT    /api/enrollments/:id/change-plan

POST   /api/enrollments/:id/freeze
POST   /api/enrollments/:id/reactivate
```

## Modelos Involucrados
- AcademyStudent
- AcademyPlan
- AcademyGroup
- AcademyEnrollment
- AcademyEnrollmentChange
- AcademyFreeze

---

# ============================================
# FASE 4: Control de Acceso (Escáner)
# ============================================

## Objetivo
Implementar sistema de escaneo global por código de barras sin interrumpir flujo.

## Arquitectura por Eventos

### Frontend: BarcodeProvider
- Componente de alto nivel wrapping toda la app
- Input oculto con autofoco perpetuo
- Captura Enter del lector
- Envía a endpoint unificado
- Muestra toast con sonido
- Limpia input inmediatamente

### Backend: Endpoint Unificado
```
POST /api/access/scan
Body: { barcode: string }
Response: { success, type, action, name, group?, message, sound }
```

### Flujo
1. Lector escribe código + Enter en input oculto
2. BarcodeProvider captura y envía a /access/scan
3. Backend busca usuario por barcode (cache en Redis)
4. Si es alumno → valida enrollment activo, día, ventana de horario
5. Si es personal → deriva a servicio de asistencia con políticas
6. Retorna JSON estandarizado
7. Frontend muestra toast y reproduce sonido
8. Recepcionista sigue operando sin cambio de pantalla

## Historias de Usuario

### US-4.1: Escaneo de Alumno
**Como** Alumno  
**Quiero** escanear mi tarjeta al llegar  
**Para** registrar mi asistencia en tiempo real

**Criterios:**
- Valida enrollment activo
- Valida día de clase según grupo.daysOfWeek
- Valida ventana de horario (schedule ± tolerance)
- Evita doble registro mismo día
- Alerta tras 3 faltas consecutivas
- Toast verde si exitoso, rojo si rechazado
- Sonido diferenciado (ding/dong)

### US-4.2: Registro Manual (Olvidó Tarjeta)
**Como** Recepcionista  
**Quiero** registrar manualmente si olvidó tarjeta  
**Para** no denegar el acceso

**Criterios:**
- Botón flotante visible en todas las pantallas
- Buscador por CI/nombre/teléfono
- Muestra datos del usuario
- Botones "Registrar ENTRADA manual" y "Registrar SALIDA manual"
- Queda marcado como method: MANUAL
- Requiere verificación posterior

### US-4.3: Escaneo de Personal/Profesor
**Como** Personal  
**Quiero** escanear mi tarjeta al entrar y salir  
**Para** registrar mis horas trabajadas

**Criterios:**
- Registra entrada/salida
- Calcula horas reales vs esperadas (según TimeBlocks)
- Aplica políticas del rol (tardanza, horas extra)
- Determina horas a pagar según tipo de pago

## Endpoints

```
POST   /api/access/scan
POST   /api/access/manual-entry
POST   /api/access/manual-exit
GET    /api/access/inside-count (Socket.io para tiempo real)
```

## Servicios
- BarcodeService (búsqueda con cache Redis)
- StudentAttendanceService (validación horario)
- StaffAttendanceService (cálculo con políticas)
- AttendancePolicyStrategy (patrón Strategy)

## Modelos Involucrados
- User
- Attendance
- AcademyAttendance
- AcademyEnrollment
- TimeBlock
- Role (políticas)

---

# ============================================
# FASE 5: Turno y Pagos
# ============================================

## Objetivo
Gestionar apertura/cierre de turno, pagos de mensualidades y arqueo.

## Historias de Usuario

### US-5.1: Apertura de Turno
**Como** Recepcionista  
**Quiero** abrir turno con monto inicial  
**Para** comenzar mi jornada laboral

**Criterios:**
- Registro de monto inicial en efectivo
- Timestamp de apertura
- Responsable (usuario que abre)
- Solo un turno activo por vez

### US-5.2: Registro de Pago
**Como** Recepcionista  
**Quiero** cobrar mensualidades con descuento automático  
**Para** gestionar pagos de alumnos

**Criterios:**
- Múltiples métodos de pago (cash, card, transfer)
- Descuento por antigüedad calculado automáticamente
- Generación asíncrona de recibo PDF (BullMQ)
- Vinculación a enrollment activa
- Idempotency key para evitar dobles cobros
- Recibo muestra: original, descuento, motivo, total

### US-5.3: Movimientos de Turno
**Como** Recepcionista  
**Quiero** registrar retiros y gastos menores  
**Para** mantener control de caja

**Criterios:**
- Retiros con motivo
- Gastos menores categorizados
- Timestamp y responsable

### US-5.4: Cierre de Turno
**Como** Recepcionista  
**Quiero** cerrar turno con arqueo  
**Para** verificar cuadratura de caja

**Criterios:**
- Cálculo de efectivo esperado: opening + payments - withdrawals
- Comparación con efectivo físico
- Reporte de discrepancias
- Turno queda inactivo
- Historial preservado

### US-5.5: Gestión de Adeudos
**Como** Recepcionista  
**Quiero** ver listado de morosos  
**Para** contactar y recordar pagos

**Criterios:**
- Listado con adeudos y días de retraso
- Alerta visual en dashboard
- Sin recargos automáticos
- Mes corre independientemente de faltas
- Botón WhatsApp para recordatorio

## Endpoints

```
POST   /api/shifts/open
GET    /api/shifts/active
POST   /api/shifts/:id/close
GET    /api/shifts/history

POST   /api/payments
GET    /api/payments/student/:studentId

POST   /api/withdrawals
GET    /api/overdue/list
```

## Jobs (BullMQ)
- GenerateReceiptJob (PDF asíncrono)
- OverdueAlertJob (alerta >7 días)

## Modelos Involucrados
- AcademyShift
- AcademyPayment
- AcademyWithdrawal
- AcademyEnrollment

---

# ============================================
# FASE 6: Costos Operativos y Liquidaciones
# ============================================

## Objetivo
Registrar gastos operativos y liquidar personal según políticas.

## Historias de Usuario

### US-6.1: Registro de Gastos Operativos
**Como** Admin  
**Quiero** registrar pagos de servicios  
**Para** controlar costos de la academia

**Categorías:**
- Agua, luz, mantenimiento, químicos, alquiler
- Configurables

**Criterios:**
- Descripción, monto, método de pago
- Responsable del gasto
- Fecha del gasto
- Exportable por categoría/fecha

### US-6.2: Liquidación de Personal
**Como** Admin  
**Quiero** liquidar sueldos según tipo de pago  
**Para** pagar correctamente a cada trabajador

**Tipos de Pago:**
- **NONE**: Sin pago (ej. alumno solo control)
- **HOURLY**: Por hora registrada con políticas
- **DAILY**: Por día trabajado
- **WEEKLY**: Por semana
- **BIWEEKLY**: Quincenal
- **MONTHLY**: Mensual
- **FIXED**: Monto fijo (horas solo control)

**Base de Pago:**
- **ATTENDANCE_HOURS**: Se paga según horas registradas aplicando políticas
- **FIXED_AMOUNT**: Monto fijo predefinido
- **MIXED**: Fijo base + horas extras

**Cálculo con Políticas:**
1. Obtener asistencias del periodo
2. Sumar horas reales
3. Calcular horas esperadas según TimeBlocks
4. Aplicar políticas del rol:
   - Late arrival: none/prorate/block
   - Early departure: none/prorate/block
   - Extra hours: none/block_limit/hours_limit/full_payment
   - Min hours to pay
5. Resultado: horas a pagar × tarifa horaria

**Criterios:**
- Periodo configurable (semana, quincena, mes)
- Incluye adelantos y descuentos
- Historial de liquidaciones
- Impacta utilidad neta

## Endpoints

```
GET    /api/expenses
POST   /api/expenses
GET    /api/expenses/by-category

GET    /api/payroll/:userId/liquidation
POST   /api/payroll/:userId/process
GET    /api/payroll/history
```

## Modelos Involucrados
- OperationalExpense
- Attendance
- TimeBlock
- User (paymentType, paymentBase)
- Role (policies)

---

# ============================================
# FASE 7: Dashboard y Reportes
# ============================================

## Objetivo
Consolidar indicadores clave para toma de decisiones.

## Arquitectura
- **Read Model** (CQRS): El dashboard solo lee, nunca escribe
- **Vistas Materializadas** en PostgreSQL para queries pesados
- **Raw SQL** para agregaciones complejas (no Prisma)

## Widgets

### W-7.1: Alumnos Activos
- Total alumnos con enrollment.isActive = true
- Comparativa con mes anterior

### W-7.2: Tasa de Asistencia
- Promedio % asistencia por grupo
- Alerta grupos con baja asistencia (<60%)

### W-7.3: Morosos
- Count de alumnos con pagos pendientes
- Días promedio de retraso

### W-7.4: Turnos del Mes
- Turnos abiertos/cerrados
- Total recaudado

### W-7.5: Costos Operativos
- Gastos totales del mes
- Desglose por categoría

### W-7.6: Utilidad Neta
- Ingresos - Costos
- Margen %

### W-7.7: Cumpleaños de la Semana
- Lista alumnos próximos 7 días
- Nombre, edad, grupo, contacto
- Botón WhatsApp con mensaje configurable

### W-7.8: Cumpleañero del Día
- Banner destacado
- Foto si tiene
- Botón WhatsApp saludo personalizado

### W-7.9: Personal en Instalaciones
- Usuarios con checkIn sin checkOut
- Tiempo dentro

## Reportes

| Reporte | Filtros | Formato |
|---------|---------|---------|
| Ingresos por Periodo | Fecha, método pago | Tabla, Gráfico, Excel |
| Alumnos Activos/Inactivos | Estado, grupo, mora | Tabla, Excel |
| Asistencia por Grupo | Grupo, fecha | %, Gráfico |
| Asistencia por Alumno | Alumno, fecha | Historial, puntualidad |
| Morosos | Días retraso | Lista, WhatsApp |
| Crecimiento de Alumnos | Mes, año comparativo | Gráfico evolución |
| Ocupación de Grupos | Grupo, nivel | %, Alertas |
| Horarios Profesores | Profesor, fecha | Calendario, bloques |
| Asistencia Personal | Usuario, periodo | Entrada/salida, horas |
| Liquidación Personal | Usuario, periodo | Horas, monto |
| Costos Operativos | Categoría, fecha | Desglose |
| Utilidad Neta | Periodo | Ingresos-costos |
| Congelaciones | Estado, fecha | Días pausados |
| Cambios | Tipo, fecha | Historial, prorrateo |
| Turnos | Fecha, responsable | Apertura/cierre |
| Cumpleaños | Mes | Lista, WhatsApp |

## Endpoints

```
GET    /api/dashboard/summary
GET    /api/dashboard/birthdays/today
GET    /api/dashboard/birthdays/week
GET    /api/dashboard/overdue
GET    /api/dashboard/inside-count

GET    /api/reports/income
GET    /api/reports/students
GET    /api/reports/attendance
GET    /api/reports/overdue
GET    /api/reports/payroll
GET    /api/reports/expenses
```

---

# ============================================
# FASE 8: Fidelización y WhatsApp
# ============================================

## Objetivo
Automatizar mensajes de fidelización vía WhatsApp.

## Módulo Settings

### US-8.1: Plantillas de Mensajes
**Como** Admin  
**Quiero** configurar plantillas de mensajes  
**Para** personalizar comunicación con padres

**Criterios:**
- Código único (BIRTHDAY_DAY, BIRTHDAY_WEEK, OVERDUE)
- Nombre descriptivo
- Mensaje con placeholders: {name}, {age}, {group}, {days}
- Activar/desactivar
- Vista previa con datos de ejemplo

**Plantillas Default:**
```
BIRTHDAY_DAY: "¡Feliz cumpleaños {name}! 🎉 De parte de toda la Academia de Natación"
BIRTHDAY_WEEK: "Esta semana cumple años {name} ({age} años). ¡Sorprendámoslo! 🎂"
OVERDUE: "Hola, recordamos que tienes un pendiente de {days} días. Regulariza tu situación."
```

### US-8.2: Botones WhatsApp
**Como** Recepcionista  
**Quiero** enviar mensajes directos desde widgets  
**Para** contactar rápidamente a padres

**Criterios:**
- Botón en widget de cumpleaños
- Botón en widget de morosos
- Abre chat con mensaje prellenado
- Usa template configurado en settings

## Integración WhatsApp

### Opción 1: WhatsApp Business API (Oficial)
- Requiere aprobación de Meta
- Costo por conversación
- Plantillas aprobadas

### Opción 2: WhatsApp Web (No oficial)
- librerías como whatsapp-web.js
- Riesgo de bloqueo
- Gratis

### Opción 3: Click to Chat (Recomendada inicial)
- URL: https://wa.me/{phone}?text={message}
- Abre WhatsApp Web o app
- Sin integración compleja
- Gratis

## Endpoints

```
GET    /api/settings/templates
POST   /api/settings/templates
PUT    /api/settings/templates/:id

POST   /api/whatsapp/send (si se usa API oficial)
```

## Modelos Involucrados
- MessageTemplate
- AcademyStudent (contacto)
- User (contacto)

---

# ============================================
# FASE 10: Testing y Despliegue
# ============================================

## Testing

### Tests Unitarios (Jest)
- Servicios puros (calculadoras, estrategias)
- Repositorios mockeados
- Cobertura mínima 80%

### Tests E2E
- Flujos completos de API
- Base de datos de test
- Cleanup después de cada test

### Tests de Integración
- Comunicación entre módulos
- Eventos del Event Bus
- Jobs de BullMQ

## Despliegue

### Producción
- Docker Compose o Kubernetes
- Variables de entorno seguras
- SSL/TLS
- Backup automático de BD

### Monitoreo
- Logs centralizados
- Métricas de rendimiento
- Alertas de errores

---

# ============================================
# CRONOGRAMA ESTIMADO
# ============================================

| Fase | Duración | Dependencias |
|------|----------|--------------|
| 1. Infraestructura | 1 semana | - |
| 2. IAM | 2 semanas | Fase 1 |
| 3. Academy Alumnos | 2 semanas | Fase 2 |
| 4. Control Acceso | 1.5 semanas | Fase 2, 3 |
| 5. Turno y Pagos | 1.5 semanas | Fase 3 |
| 6. Costos y Liquidaciones | 2 semanas | Fase 2, 4 |
| 7. Dashboard | 1.5 semanas | Todas anteriores |
| 8. WhatsApp | 1 semana | Fase 7 |
| 9. Testing | 2 semanas | Todas |
| 10. Despliegue | 1 semana | Fase 9 |

**Total estimado: 15-16 semanas (3.5-4 meses)**

---

# ============================================
# NOTAS IMPORTANTES
# ============================================

## ACID en Pagos y Stock
- Usar `Prisma.$transaction` para operaciones atómicas
- Nivel de aislamiento REPEATABLE READ
- Idempotency key en academy_payments
- Nunca usar colas para descontar stock/pagos

## SOLID
- Single Responsibility: Cada servicio una responsabilidad
- Open/Closed: Strategy pattern para descuentos y políticas
- Liskov: Interfaces comunes para attendance
- Interface Segregation: Repositorios pequeños
- Dependency Inversion: Inyectar interfaces, no implementaciones

## Lo que NO hacer
- ❌ Triggers o stored procedures para lógica de negocio
- ❌ Prisma para reportes pesados (usar raw SQL)
- ❌ Caché sin estrategia de invalidación
- ❌ new Date() en frontend para asistencia (siempre backend)
- ❌ Hardcodear mensajes de WhatsApp

## Timezone
- PostgreSQL: UTC
- Backend: UTC
- Frontend: America/La_Paz (conversión en UI)
