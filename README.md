# Trabajo práctico 12 – Actualización parcial y eliminación de reservas

## Descripción

Este proyecto amplía el sistema de reservas de salas desarrollado en los trabajos prácticos anteriores.

Se mantiene la edición completa de reservas desde la interfaz web y la API REST, y se incorporan dos funcionalidades nuevas:

- **Actualización parcial del estado:** permite cambiar únicamente el estado de una reserva, sin modificar los demás datos.
- **Eliminación de reservas:** incorpora una pantalla de confirmación antes de eliminar físicamente un documento de MongoDB.

La aplicación utiliza una base de datos MongoDB Atlas compartida entre la interfaz web y la API REST.

## Tecnologías utilizadas

- Node.js
- Express
- MongoDB Atlas
- Mongoose
- EJS
- HTML y CSS
- Morgan
- ESLint
- Prettier

## Requisitos previos

- Node.js instalado.
- npm.
- Una cuenta de MongoDB Atlas.
- Una base de datos accesible desde la dirección IP utilizada.

## Instalación

Clonar o copiar el proyecto y acceder a su carpeta: cd "C:\Users\lupem\Documents\cohorte 6\tp-12-salas-crud-web-mongodb"

Instalar las dependencias: npm ci

## Configuración del entorno

Crear un archivo `.env` en la raíz del proyecto, tomando como referencia `.env.example`.

Configurar las variables de entorno:

PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb+srv://USUARIO:CONTRASENA@CLUSTER/reservas_salas_u12?retryWrites=true&w=majority

Reemplazar los valores de ejemplo por las credenciales y la dirección del clúster de MongoDB Atlas.

La base de datos utilizada es:

- Base de datos: `reservas_salas_u12`
- Colección: `reservas`

El archivo `.env` contiene información privada y no debe subirse al repositorio.

## Comprobación de la conexión

Ejecutar: node --env-file=.env scripts/comprobar-conexion.js

Si la conexión es correcta, se muestra un mensaje de confirmación.

## Verificación del proyecto

Ejecutar: npm run check

Este comando verifica el formato del código y realiza el análisis estático mediante Prettier y ESLint.

## Inicio del servidor

Ejecutar: node --env-file=.env src/index.js

La aplicación queda disponible en: http://localhost:3000

La conexión con MongoDB se establece antes de iniciar el servidor.

## Modelo de reserva

Cada reserva contiene los siguientes campos:

| Campo | Descripción |
|---|---|
| estudiante | Nombre del estudiante |
| email | Correo electrónico |
| sala | Sala Norte, Sala Sur o Sala Multimedia |
| fecha | Fecha de la reserva |
| turno | Mañana, Tarde o Noche |
| personas | Cantidad de personas, de 1 a 6 |
| estado | Pendiente o confirmada |

El estado se establece inicialmente como `pendiente`.

## Funcionalidades de la interfaz web

### Listado y detalle

Permite consultar las reservas almacenadas en MongoDB y acceder al detalle de cada una.

### Edición completa

Se conserva la funcionalidad de edición completa del trabajo práctico anterior.

Rutas:

- `GET /reservas/:id/editar`: muestra el formulario de edición.
- `POST /reservas/:id/editar`: procesa y guarda los cambios.

La edición permite modificar los siete campos de la reserva, manteniendo el mismo identificador.

### Actualización parcial del estado

Se incorpora un formulario específico para cambiar únicamente el estado de una reserva.

Rutas:

- `GET /reservas/:id/estado`: muestra el formulario.
- `POST /reservas/:id/estado`: procesa la actualización.

Los únicos valores permitidos son:

- `pendiente`
- `confirmada`

El formulario envía exclusivamente el campo `estado`. No se envían los otros seis campos.

La actualización utiliza el método `actualizarParcial` del servicio compartido, conservando el identificador y los demás datos de la reserva.

Si se envían campos adicionales, valores inválidos, datos vacíos o campos repetidos, la aplicación responde con HTTP 400 y muestra el formulario con el mensaje correspondiente.

Cuando la actualización es correcta, responde con una redirección HTTP 303 al detalle de la reserva.

### Eliminación con confirmación

Se incorpora una pantalla de confirmación antes de eliminar una reserva.

Rutas:

- `GET /reservas/:id/eliminar`: muestra los datos de la reserva y advierte que la eliminación es permanente.
- `POST /reservas/:id/eliminar`: procesa la confirmación y elimina el documento.

La pantalla permite cancelar la operación y regresar al detalle sin modificar la base de datos.

Para confirmar, el formulario envía únicamente: confirmar=si

Si faltan datos, se envía un valor distinto o se agregan campos adicionales, la aplicación responde con HTTP 400.

Cuando la eliminación es correcta, responde con HTTP 303 y redirige al listado de reservas.

La eliminación es física: el documento se elimina de la colección de MongoDB.

## API REST

La API permite realizar operaciones sobre las mismas reservas utilizadas por la interfaz web.

| Método | Ruta | Funcionalidad |
|---|---|---|
| GET | `/api/reservas` | Lista las reservas |
| GET | `/api/reservas/:id` | Consulta una reserva |
| POST | `/api/reservas` | Crea una reserva |
| PUT | `/api/reservas/:id` | Reemplaza una reserva completa |
| PATCH | `/api/reservas/:id` | Actualiza parcialmente una reserva |
| DELETE | `/api/reservas/:id` | Elimina una reserva |

### Actualización parcial mediante PATCH

El método PATCH permite modificar los campos habilitados para actualización parcial:

- `personas`
- `estado`

La cantidad de personas debe ser un número entero entre 1 y 6.

El estado debe ser `pendiente` o `confirmada`.

Si no se envían campos, se incluyen campos no permitidos o los valores no cumplen las validaciones, la API responde con HTTP 400.

Una actualización correcta devuelve HTTP 200 y los datos actualizados.

### Eliminación mediante DELETE

El método DELETE permite eliminar físicamente una reserva mediante su identificador.

Respuestas esperadas:

- HTTP 204: eliminación realizada correctamente, sin contenido en la respuesta.
- HTTP 400: identificador con formato inválido.
- HTTP 404: reserva inexistente o previamente eliminada.

## Validaciones y manejo de errores

La aplicación valida los datos recibidos antes de realizar modificaciones en la base de datos.

Entre las validaciones se encuentran:

- Campos obligatorios.
- Formato del correo electrónico.
- Salas y turnos permitidos.
- Cantidad de personas entre 1 y 6.
- Estados permitidos.
- Rechazo de campos adicionales en las operaciones parciales y de confirmación.
- Validación del formato del identificador de MongoDB.

Los errores de la interfaz web se muestran mediante páginas HTML y los errores de la API se devuelven en formato JSON.

## Pruebas realizadas

Se verificaron las siguientes operaciones:

1. Conexión con MongoDB Atlas.
2. Instalación y verificación de dependencias.
3. Creación y consulta de reservas.
4. Edición completa desde la interfaz web.
5. Actualización parcial del estado desde la web.
6. Rechazo de estados inválidos y campos adicionales.
7. Confirmación de eliminación y cancelación sin modificar los datos.
8. Rechazo de confirmaciones vacías, incorrectas o con campos adicionales.
9. Eliminación mediante la API REST.
10. Respuestas HTTP 400 y 404 ante identificadores o solicitudes inválidas.
11. Persistencia de los datos después de reiniciar el servidor.
12. Conservación del identificador y de los demás campos al actualizar parcialmente una reserva.

## Consideraciones finales

El proyecto mantiene la separación entre rutas, controladores, servicios, modelos y middleware.

La lógica de acceso a MongoDB se centraliza en el servicio de reservas, compartido por la interfaz web y la API REST.

Las actualizaciones parciales modifican únicamente los campos autorizados y la eliminación requiere una confirmación explícita desde la interfaz web.

La aplicación conserva la edición completa del trabajo práctico anterior y amplía sus funcionalidades sin incorporar dependencias adicionales.