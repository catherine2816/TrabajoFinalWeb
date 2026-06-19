# AuraWeb - Venta de Páginas Web Premium & Software

Este proyecto es una plataforma web profesional para la venta de servicios de diseño y desarrollo web, con un backend modular e interactivo en Node.js/Express y una interfaz moderna con modo oscuro, degradados púrpura/azul y glassmorphism.

## Características Clave
- **Backend Modular (Express)**: Estructurado profesionalmente con Enrutadores, Controladores, Servicios y Middleware.
- **Base de Datos Local**: Persistencia de datos en formato JSON (`data/submissions.json`).
- **Sistema de Autenticación**: Sistema de Login seguro basado en JWT (Tokens de JSON Web) guardados en cookies HTTP-only.
- **Panel Administrativo Protegido (Dashboard)**: Visualización y eliminación en tiempo real de consultas entrantes de leads, estadísticas y gráficos de conversión dinámicos.
- **Formulario de Contacto Completo**: Recoge Nombre, Email, Teléfono, Servicio de interés y Mensaje, con protección contra XSS e inyecciones básicas.
- **Diseño Ultra Moderno**: Interfaz interactiva responsive, animaciones fluidas al pasar el cursor y efectos de brillo de fondo.

---

## Estructura del Proyecto

```text
├── data/
│   └── submissions.json       # Base de datos local (creada dinámicamente)
├── public/
│   ├── css/
│   │   └── style.css          # Estilos premium (Modo oscuro, gradientes violeta/azul)
│   ├── js/
│   │   └── main.js            # Lógica SPA, envío de formularios y panel dinámico
│   ├── images/
│   │   ├── hero-mockup.png    # Imagen de mockup para el hero
│   │   └── portfolio-ecommerce.png # Imagen de mockup para e-commerce
│   └── index.html             # Página web de aterrizaje y modales
├── src/
│   ├── config/
│   │   └── config.js          # Configuración del servidor y variables de entorno
│   ├── controllers/
│   │   ├── authController.js  # Control de inicio de sesión, check de auth y logout
│   │   └── contactController.js # Manejador de leads y submissions
│   ├── middlewares/
│   │   └── authMiddleware.js  # Filtro de autenticación JWT
│   ├── routes/
│   │   ├── authRoutes.js      # Rutas del submódulo de Auth
│   │   └── contactRoutes.js   # Rutas públicas y protegidas de Contacto
│   └── services/
│       └── contactService.js  # Servicio de persistencia y lógica de datos
├── package.json               # Dependencias del proyecto
└── server.js                  # Punto de entrada principal (Express app)
```

---

## Credenciales de Acceso al Panel Admin

- **Usuario**: `admin`
- **Contraseña**: `admin123`

---

## Guía de Instalación y Uso Rápido

### Requisitos Previos
- Tener instalado **Node.js** (Versión 16 o superior recomendado) y **npm**.

### Paso 1: Instalar dependencias
Desde la raíz del proyecto, ejecuta en tu terminal:
```bash
npm install
```

### Paso 2: Iniciar el servidor
Para arrancar el servidor en modo de producción o desarrollo rápido:
```bash
npm start
```
El servidor comenzará a escucharse en: `http://localhost:3000`

### Paso 3: Probar el flujo de usuario
1. Abre tu navegador en `http://localhost:3000`.
2. Interactúa con las secciones o haz click en "Elegir Plan" en alguna de las tarjetas de servicios (rellenará automáticamente la opción en el formulario).
3. Rellena y envía el Formulario de Contacto.
4. Presiona el botón de **Admin** en la barra superior de navegación.
5. Usa las credenciales (`admin` / `admin123`) para iniciar sesión.
6. El panel de administración se mostrará en pantalla con estadísticas en tiempo real y la lista de mensajes recibidos donde podrás eliminar registros antiguos o contactar con el cliente directamente.
