# DanceFlow Mobile

Aplicación móvil para la plataforma de gestión de academias de baile DanceFlow.

## 🚀 Tecnologías

- **React Native** con Expo
- **TypeScript**
- **Ant Design Mobile RN**
- **React Navigation**
- **Axios** para API calls
- **Expo Secure Store** para almacenamiento seguro

## 📋 Requisitos

- Node.js 22.13 o superior (recomendado: Node.js 24 LTS)
- npm o yarn
- Expo CLI (opcional, está incluido en las dependencias)

## 🛠️ Instalación

1. Instalar dependencias:

```bash
npm install
```

2. Configurar variables de entorno:
    - Copiar `.env.example` a `.env`
    - Configurar `EXPO_PUBLIC_API_BASE_URL` con tu endpoint de backend

## 🏃 Ejecución

### Modo desarrollo con Expo Go

```bash
npm start
```

Instala Expo Go compatible con SDK 57 en el teléfono y conecta el teléfono y la computadora a la misma red Wi-Fi. La terminal debe mostrar `Using Expo Go`.

- **iPhone:** escanea el QR con la cámara y abre el enlace en Expo Go.
- **Android:** abre Expo Go y utiliza la opción para escanear el QR.

Si la red impide la conexión, detén el servidor con `Ctrl+C` y ejecuta:

```bash
npm run tunnel
```

Espera a que el túnel esté listo y escanea el nuevo QR. Mantén la terminal abierta mientras utilizas la app.

Después de actualizar las dependencias, detén cualquier servidor anterior y ejecuta `npm start -- --clear` para generar un QR con la nueva versión. Si Expo Go indica que el proyecto es incompatible, comprueba que ambos usan SDK 57.

Las notificaciones nativas (push y locales) se omiten en Expo Go; para probarlas utiliza una development build. El listado de notificaciones de la app sigue consultándose al backend.

El túnel expone únicamente el servidor de Expo. Para iniciar sesión y cargar datos, configura `EXPO_PUBLIC_API_BASE_URL` en `.env` con una URL del backend accesible desde el teléfono; el túnel no expone el backend local del puerto 8000.

- **Backend local:** usa `http://<IP_DEL_MAC>:8000/api`, mantén el backend escuchando en la red y conecta el teléfono a la misma Wi-Fi. `localhost` en el teléfono apunta al propio teléfono.
- **Backend publicado:** usa su URL HTTPS terminada en `/api`. La URL configurada en `eas.json` solo se aplica a esas builds; no configura automáticamente `npm start`.

Después de cambiar `.env`, recarga por completo la app para aplicar la nueva URL.

### Versión de desarrollo instalada

Si tienes una development build de Passo instalada, utiliza su QR específico:

```bash
npm run start:dev
```

Las builds de SDK 54 no son compatibles con SDK 57. Antes de volver a compilar una build nativa, migra o regenera los proyectos nativos (`ios/` y `android/`), conservando cualquier personalización, y crea una nueva build. Expo Go no utiliza esos directorios.

### Plataformas específicas

```bash
# iOS
npm run ios

# Android
npm run android

# Web (preview)
npm run web
```

## 📱 Características Implementadas (Fase 1)

### ✅ Pantalla de Login

- Slider de imágenes de bailarines (40% superior)
- Formulario con overlay en card redondeado
- Validación de email y contraseña
- Toggle de visibilidad de contraseña
- Opción "Recordar por 30 días"
- Link "Olvidé mi contraseña"

### ✅ Sistema de Temas

- Soporte para Light y Dark mode
- Paleta de colores Electric Blue
- Alto contraste en modo Light
- Persistencia de preferencia de tema

### ✅ Autenticación

- Integración con endpoint `/auth/login`
- Almacenamiento seguro de JWT token
- Manejo de sesiones y token expiry
- Multi-tenancy (preparado para academias)

### ✅ Diseño Responsivo

- SafeArea para dispositivos con notch
- Diseño adaptable a diferentes tamaños de pantalla
- Soporte para teclado (KeyboardAvoidingView)

## 🎨 Paleta de Colores

### Light Mode

- Primary: `#0ea5e9` (Electric Blue)
- Background: `#ffffff`
- Surface: `#f9fafb`
- Text Primary: `#111827`
- Text Secondary: `#4b5563`

### Dark Mode

- Primary: `#0ea5e9` (Electric Blue)
- Background: `#0f172a`
- Surface: `#1e293b`
- Text Primary: `#f1f5f9`
- Text Secondary: `#cbd5e1`

## 📁 Estructura del Proyecto

```
src/
├── components/      # Componentes reutilizables
├── screens/         # Pantallas de la app
├── navigation/      # Configuración de navegación
├── services/        # Servicios de API
├── contexts/        # Contextos de React
├── hooks/           # Hooks personalizados
├── theme/           # Configuración de temas
├── utils/           # Utilidades
├── assets/          # Imágenes, fuentes
└── types/           # Tipos de TypeScript
```

## 🔐 Seguridad

- JWT tokens almacenados en **Expo Secure Store** (almacenamiento encriptado)
- Validación de inputs en cliente
- Manejo de errores de autenticación
- Auto-logout en caso de token expirado

## 🚧 Próximas Fases

- Dashboard principal
- Gestión de estudiantes
- Programación de clases
- Pagos y planes
- Notificaciones push
- Y más...

## 📄 Licencia

Propiedad de DanceFlow © 2026
