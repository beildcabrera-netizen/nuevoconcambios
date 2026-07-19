# 🚀 Guía de Inicio Rápido - Academia de Natación

## Prerrequisitos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** >= 20.0.0 ([Descargar](https://nodejs.org/))
- **npm** >= 10.0.0 (viene con Node.js)
- **Docker** y **Docker Compose** ([Descargar](https://www.docker.com/))
- **Git** ([Descargar](https://git-scm.com/))

Verifica las versiones:
```bash
node --version  # v20.x.x
npm --version   # 10.x.x
docker --version
docker-compose --version
```

## Instalación Paso a Paso

### 1. Clonar el Repositorio

```bash
cd /workspace
git clone <url-del-repositorio> swimming-academy
cd swimming-academy
```

### 2. Instalar Dependencias

```bash
npm install
```

Este comando instalará todas las dependencias para:
- Backend (NestJS)
- Frontend (React + Vite)
- Database (Prisma)
- Herramientas compartidas

### 3. Configurar Variables de Entorno

Copia el archivo de ejemplo:
```bash
cp .env.example .env
```

Edita `.env` si necesitas cambiar configuraciones específicas. Para desarrollo local, los valores por defecto son suficientes.

### 4. Levantar Servicios Docker

```bash
npm run docker:up
```

Esto iniciará:
- **PostgreSQL** en puerto 5432
- **Redis** en puerto 6379

Espera a que los servicios estén saludables (aproximadamente 30 segundos).

Verifica el estado:
```bash
docker ps
```

Deberías ver `academy_postgres` y `academy_redis` corriendo.

### 5. Ejecutar Migraciones de Base de Datos

```bash
npm run db:migrate
```

Esto creará todas las tablas en PostgreSQL según el schema de Prisma.

### 6. Generar Cliente de Prisma

```bash
npm run db:generate
```

### 7. Iniciar Desarrollo

```bash
npm run dev
```

Turborepo iniciará simultáneamente:
- **Backend API**: http://localhost:3000
- **Frontend Web**: http://localhost:5173

## Verificación

### Backend
Abre tu navegador y visita:
```
http://localhost:3000/api
```

Deberías ver un mensaje de bienvenida o error 404 (normal, aún no hay rutas raíz).

### Frontend
Abre tu navegador y visita:
```
http://localhost:5173
```

Deberías ver la página de inicio de la aplicación.

### Base de Datos
Para ver los datos directamente:
```bash
npm run db:studio
```

Esto abrirá Prisma Studio en http://localhost:5555

## Comandos Útiles

### Desarrollo
```bash
npm run dev              # Inicia frontend y backend en modo desarrollo
npm run dev --filter=@academy/api    # Solo backend
npm run dev --filter=@academy/web    # Solo frontend
```

### Build
```bash
npm run build            # Construye todos los proyectos
npm run build --filter=@academy/api  # Solo backend
```

### Base de Datos
```bash
npm run db:migrate       # Ejecuta migraciones
npm run db:seed          # Carga datos iniciales
npm run db:studio        # Abre Prisma Studio
npm run db:generate      # Genera cliente Prisma
npm run db:push          # Push directo del schema (desarrollo)
```

### Docker
```bash
npm run docker:up        # Levanta servicios
npm run docker:down      # Detiene servicios
npm run docker:logs      # Ver logs
```

### Testing
```bash
npm run test             # Ejecuta tests
npm run test:watch       # Tests en modo watch
npm run test:cov         # Tests con cobertura
```

### Limpieza
```bash
rm -rf node_modules apps/*/node_modules packages/*/node_modules
rm -rf apps/*/dist
npm install
```

## Estructura del Proyecto

```
swimming-academy/
├── apps/
│   ├── api/           # Backend NestJS
│   └── web/           # Frontend React
├── packages/
│   └── database/      # Prisma ORM
├── docker/
│   └── docker-compose.yml
├── package.json       # Root con workspaces
└── turbo.json         # Configuración Turborepo
```

## Solución de Problemas

### Puerto ya en uso
Si el puerto 3000 o 5173 está ocupado:
```bash
# Matar procesos en esos puertos
lsof -ti:3000 | xargs kill -9
lsof -ti:5173 | xargs kill -9
```

### Docker no inicia
Verifica que Docker Desktop esté corriendo:
```bash
docker ps
```

Si hay error, reinicia Docker Desktop.

### Migraciones fallan
Resetea la base de datos (SOLO EN DESARROLLO):
```bash
npm run db:push -- --force-reset
npm run db:migrate
```

### Dependencias corruptas
Limpia y reinstala:
```bash
rm -rf node_modules apps/*/node_modules packages/*/node_modules
rm -rf apps/*/dist
npm install
```

## Siguientes Pasos

Una vez configurado el entorno:

1. **Leer PHASES.md** - Detalle completo de todas las fases del proyecto
2. **Comenzar con Fase 1** - Configuración e infraestructura
3. **Revisar README.md** - Documentación general y arquitectura

## Soporte

Si encuentras problemas:
1. Revisa los logs de Docker: `docker logs academy_postgres`
2. Verifica variables de entorno en `.env`
3. Asegúrate de tener las versiones correctas de Node.js y Docker

---

**¡Listo! Tu entorno de desarrollo está configurado.** 🎉
