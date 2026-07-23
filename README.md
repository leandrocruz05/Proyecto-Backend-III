# Proyecto Final - Backend III

## 1) Objetivo

Este proyecto implementa una API de adopciones con Express y arquitectura por capas.
La entrega final incluye:

- Tests funcionales completos del router de adopciones.
- Dockerización optimizada y reproducible.
- Documentación paso a paso con evidencia de ejecución.

## 2) Estructura del proyecto

ProyectoFinal/
├── .dockerignore
├── .env
├── .gitignore
├── Dockerfile
├── package.json
├── package-lock.json
├── README.md
├── src/
│   ├── app.js
│   ├── controllers/
│   ├── dao/
│   ├── dto/
│   ├── public/
│   ├── repository/
│   ├── routes/
│   ├── services/
│   └── utils/
└── tests/
    └── adoptions.test.js

## 3) Tests funcionales de adopciones

Archivo de tests:

- tests/adoptions.test.js

Endpoints cubiertos:

- GET /api/adoptions
- GET /api/adoptions/:aid
- POST /api/adoptions/:uid/:pid

Estrategia:

- Se usa supertest sobre una app Express de prueba.
- Se inyectan mocks/fakes para usersService, petsService y adoptionsService.
- Los tests no dependen de MongoDB.

Casos verificados:

- Exito: listado, detalle de adopcion existente, creacion de adopcion.
- Error: fallo interno al listar, usuario inexistente, mascota inexistente, adopcion inexistente, mascota ya adoptada.
- Validacion: ids invalidos en parametros.

Comando:

```bash
npm test 2>&1 | Tee-Object evidencias-tests-adoptions.log
```

Resultado esperado:

- 10 passing
- 0 failing

Evidencia generada:

- evidencias-tests-adoptions.log

## 4) Dockerizacion

Archivo:

- Dockerfile

Contenido:

```dockerfile
FROM node:22.18.0-alpine

WORKDIR /app
ENV NODE_ENV=production

COPY package.json ./
COPY package-lock.json ./

RUN npm ci --omit=dev && npm cache clean --force

COPY src ./src

RUN addgroup -S nodeapp && adduser -S nodeapp -G nodeapp && chown -R nodeapp:nodeapp /app
USER nodeapp

EXPOSE 8080

CMD ["node", "src/app.js"]
```

Decisiones de optimizacion:

- Imagen base liviana: node:22.18.0-alpine.
- Instalacion reproducible: npm ci con package-lock.
- Dependencias de runtime: se omiten devDependencies.
- Menor superficie de riesgo: proceso en usuario no root.
- Capas cacheables: dependencias instaladas antes de copiar src.

Build de imagen:

```bash
docker build -t proyectofinal-backend3:1.0.0 . 2>&1 | Tee-Object docker-build.log
```

Evidencia generada:

- docker-build.log

## 5) Ejecucion del proyecto

### 5.1 Requisitos

- Node.js y npm instalados.
- Docker Desktop iniciado.

### 5.2 Instalar dependencias

```bash
npm install
```

### 5.3 Correr tests

```bash
npm test 2>&1 | Tee-Object evidencias-tests-adoptions.log
```

### 5.4 Construir imagen Docker

```bash
docker build -t proyectofinal-backend3:1.0.0 . 2>&1 | Tee-Object docker-build.log
```

### 5.5 Ejecutar contenedor

Puerto recomendado para esta entrega (evita conflictos si 8080 esta ocupado):

```bash
docker run --rm -p 8081:8080 -e SKIP_DB=true proyectofinal-backend3:1.0.0 2>&1 | Tee-Object docker-run.log
```

Verificar API:

```bash
curl http://localhost:8081/health
```

Respuesta esperada:

```json
{"status":"success","message":"API running"}
```

Verificar contenedor activo:

```bash
docker ps --format "table {{.Image}}\t{{.Status}}\t{{.Ports}}"
```

Evidencia generada:

- docker-run.log
- salida de curl
- salida de docker ps

## 6) Publicacion en DockerHub

1. Crear repositorio en DockerHub: proyectofinal-backend3
2. Login:

```bash
docker login
```

3. Etiquetar para tu usuario:

```bash
docker tag proyectofinal-backend3:1.0.0 leancruz/proyectofinal-backend3:1.0.0
```

4. Publicar:

```bash
docker push leancruz/proyectofinal-backend3:1.0.0
```

## 7) Escaneo basico de seguridad

Opciones:

```bash
docker scout quickview leancruz/proyectofinal-backend3:1.0.0
```

o

```bash
docker scan leancruz/proyectofinal-backend3:1.0.0
```

o

```bash
trivy image leancruz/proyectofinal-backend3:1.0.0
```

## 8) URLs de entrega

URLs reales para incluir en el documento final:

- URL del repositorio publico: https://github.com/leandrocruz05/Proyecto-Backend-III.git
- URL publica de DockerHub: https://hub.docker.com/r/leancruz/proyectofinal-backend3

## 9) Evidencias incluidas en el proyecto

- evidencias-tests-adoptions.log
- docker-build.log
- docker-run.log

Con estos archivos y comandos, el proyecto se puede reproducir sin informacion adicional.