# Kart World Online

Servidor para jugar con amigos (hasta 6 por sala). También se instala en el iPhone.
No hace falta crear cuenta.

## 1. Encender el servidor
1. Instala Node.js 18 o superior (https://nodejs.org, versión LTS).
2. En esta carpeta: `npm install` y luego `npm start`.
3. Abre http://localhost:3000

**IMPORTANTE:** el modo Online solo funciona si abres el juego DESDE esa dirección.
Si abres el archivo `index.html` suelto, o el enlace del juego en Claude, no hay servidor y no se puede crear sala.

## 2. Jugar con amigos por internet
- Rápido, sin subir nada (con el servidor encendido): `npx cloudflared tunnel --url http://localhost:3000`
  Te da una dirección https:// para pasar a tus amigos.
- Permanente y gratis: sube la carpeta a GitHub y crea un "Web Service" en https://render.com
  (Build: `npm install` · Start: `npm start`).

## 3. Cómo se juega online
Modo → Online → elige piloto → pantalla de sala:
- **Crear sala**: escribe un código de 4 números (si lo dejas vacío, se genera uno), escribe tu nombre de usuario
  y pulsa *Crear sala*. Pasa el código a tus amigos.
- **Unirse**: escribe el código de 4 números de tu amigo, tu nombre de usuario y pulsa *Unirse*.

El anfitrión (★) elige circuito y nivel y empieza la carrera. Tu nombre se recuerda en ese navegador.

## 4. Chat y cámara de meta
- Chat: en la sala hay un recuadro y una barra para escribir. En carrera, pulsa **Enter** (o toca el icono 💬 de arriba) para escribir; Enter envía.
- Al terminar las 3 vueltas, la cámara gira para verte de frente.

## 5. iPhone
Abre la dirección https:// en **Safari** → Compartir → **Añadir a pantalla de inicio**.
En horizontal: joystick izquierdo para girar, CORRER para acelerar y X para derrapar.
