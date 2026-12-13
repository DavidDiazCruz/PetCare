# PetCare

Aplicación web creada desde cero a partir del prototipo de PetCare. Usa React y TypeScript en la interfaz, Vite para compilar el sitio, HTML y CSS para la presentación y JavaScript en la API.

## Abrir en Visual Studio Code

1. Extrae `PetCare.zip` y abre la carpeta que contiene `package.json`.
2. Instala Node.js 22.16 o una versión 22.x más reciente.
3. Ejecuta estos comandos desde la terminal de VS Code.

```text
npm ci
npm run dev
```

4. Abre [http://localhost:5173](http://localhost:5173). La primera pantalla es **Iniciar sesión**. Ingresa un correo ficticio como `pruebas@example.com` y una contraseña de al menos cuatro caracteres para abrir Inicio. Usa el modo adaptable del navegador para alternar, por ejemplo, entre 393 y 1440 píxeles de ancho. El cambio de diseño ocurre a partir de 760 píxeles CSS.

`npm run dev` inicia Vite y la API de citas en el puerto 3001. Vite redirige las solicitudes `/api` a ese puerto. SQLite crea `data/appointments.sqlite` automáticamente. Si PowerShell bloquea el script `npm.ps1`, ejecuta `npm.cmd ci` y `npm.cmd run dev`.

| Comando | Función |
| --- | --- |
| `npm test` | Pruebas de componentes, almacenamiento local y API |
| `npm run build` | Valida TypeScript y genera la versión estática en `dist/` |
| `npm run preview` | Sirve localmente el contenido compilado |
| `npm start` | Inicia la API sin Vite |

## Probar la reserva

Desde Inicio elige **Vet**, **Spa** o **Walk**, y selecciona un proveedor. En Spa, abre **Ver perfil** y pulsa **Agendar cita**. Selecciona una fecha futura de lunes a sábado, elige una hora de Colombia, escribe el nombre de tu mascota y marca su especie. Al confirmar, la solicitud aparece como **Pendiente** en **Citas**.

Los proveedores, sus datos y la agenda son de demostración. Las solicitudes no se envían a los proveedores. El historial queda asociado a un identificador aleatorio en el navegador. El perfil y el registro reproducen el flujo de demostración sin crear cuentas reales. Usa datos ficticios en esas pantallas.

La versión compilada sin `VITE_API_URL` guarda las citas en el propio navegador. Con la API configurada, el historial se guarda en SQLite y dos visitantes no pueden tomar el mismo horario del mismo proveedor.

## Estructura

```text
src/
  types/          Tipos de proveedores y reservas
  services/       Catálogo, reglas de horario y única capa que consulta la API
  hooks/          Estado del historial y navegación
  components/     Vistas y piezas reutilizables con sus pruebas al lado
  styles/         Tipografía, colores y reglas para móvil y escritorio
  test/           Configuración de pruebas
  App.tsx         Composición de vistas, estado y navegación
  main.tsx        Punto de entrada de React
server/           API HTTP en JavaScript y almacenamiento SQLite
public/assets/    Recursos gráficos del proyecto
```

## Publicar con Render y Vercel

Sube a un repositorio Git los archivos de la carpeta extraída, con `package.json`, `vercel.json` y `render.yaml` en la raíz. Git excluye dependencias, compilaciones, credenciales y citas locales mediante `.gitignore`.

1. En Render, crea un **Blueprint** a partir del repositorio. Se usará el archivo `render.yaml`. Puedes empezar con `CORS_ORIGINS` igual a `http://localhost:5173`. Cuando la API esté desplegada, verifica `/api/health` en su URL pública y copia el dominio base.
2. En Vercel, importa el mismo repositorio como proyecto **Vite**. En **Environment Variables**, define `VITE_API_URL` con el dominio base HTTPS de Render, sin `/api` ni barra final. Despliega y copia la URL pública de Vercel. Si tu proyecto aplica protección de despliegues, comprueba el acceso desde una ventana privada.
3. En Render, cambia `CORS_ORIGINS` por el origen HTTPS exacto de Vercel, sin barra final. Si quieres permitir más orígenes, sepáralos por comas. Guarda el cambio y espera el nuevo despliegue.
4. Abre la URL de Vercel desde una ventana privada y registra una cita de prueba. Tras recargar, verifica que siga en **Citas** en esa misma ventana.

El servicio gratuito de Render usa un sistema de archivos temporal. Sus citas de demostración pueden perderse al reiniciar o redesplegar. Para conservarlas en el servidor, usa un servicio de pago con disco persistente y configura `APPOINTMENTS_DB` con una ruta bajo el punto de montaje, por ejemplo `/var/data/appointments.sqlite` si montas el disco en `/var/data`.

- [Documentación de Vite en Vercel](https://vercel.com/docs/frameworks/frontend/vite)
- [Documentación de Blueprints de Render](https://render.com/docs/blueprint-spec)
- [Discos persistentes en Render](https://render.com/docs/disks)

## Referencia visual

En móvil se conservan el encabezado con el logotipo, la barra inferior de navegación, las tarjetas que se deslizan horizontalmente y el formulario vertical. En escritorio, Inicio muestra tres tarjetas a la vez, Resultados coloca los filtros a la izquierda y Detalle reparte la foto y la información en dos columnas.

La interfaz usa Inter y reproduce los recuadros de foto de las capturas de escritorio. Debido al acceso limitado a los recursos originales de Figma, la foto de la clínica es ilustrativa, algunos proveedores muestran un marcador y se usaron íconos equivalentes. Para reemplazar la foto de un proveedor, guarda su archivo en `public/assets/` y asigna el nombre de archivo a `image` en `src/services/catalog.json`. El logotipo vectorial está en `public/assets/paw.svg`.

## Entrega de Persona 1

La ruta principal de demostración es **Iniciar sesión → Inicio → Spa → Ver perfil → Agendar cita → Citas**. El aviso de confirmación se muestra cuando la solicitud aparece en el historial. Para comprobar la persistencia con SQLite, usa `npm run dev`, registra una solicitud de ejemplo, reinicia los procesos y vuelve a **Citas** en el mismo navegador.
