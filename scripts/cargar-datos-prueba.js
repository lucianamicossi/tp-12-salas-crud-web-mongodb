const {
  conectarBaseDatos,
  desconectarBaseDatos,
} = require("../src/config/base-datos");

const Reserva = require("../src/modelos/reserva");

const reservasPrueba = [
  {
    estudiante: "Maria Gomez",
    email: "maria.prueba@example.com",
    sala: "Sala Norte",
    fecha: "2026-11-05",
    turno: "Tarde",
    personas: 3,
  },
  {
    estudiante: "Carlos Ruiz",
    email: "carlos.prueba@example.com",
    sala: "Sala Norte",
    fecha: "2026-11-10",
    turno: "Noche",
    personas: 1,
  },
  {
    estudiante: "Sofia Lopez",
    email: "sofia.prueba@example.com",
    sala: "Sala Norte",
    fecha: "2026-11-12",
    turno: "Mañana",
    personas: 2,
  },
  {
    estudiante: "Martin Diaz",
    email: "martin.prueba@example.com",
    sala: "Sala Sur",
    fecha: "2026-11-15",
    turno: "Tarde",
    personas: 4,
  },
  {
    estudiante: "Ana Torres",
    email: "ana.prueba@example.com",
    sala: "Sala Multimedia",
    fecha: "2026-11-18",
    turno: "Noche",
    personas: 2,
  },
];

async function cargarDatosPrueba() {
  try {
    await conectarBaseDatos();

    const cantidad = await Reserva.countDocuments();

    if (cantidad !== 1) {
      throw new Error(
        `Se esperaba encontrar 1 reserva inicial, pero hay ${cantidad}. No se cargaron datos.`,
      );
    }

    const creadas = await Reserva.insertMany(reservasPrueba);

    console.log(`Se cargaron ${creadas.length} reservas de prueba.`);
  } catch (error) {
    console.error("No se pudieron cargar los datos:", error.message);
    process.exitCode = 1;
  } finally {
    await desconectarBaseDatos();
    console.log("Conexión finalizada correctamente.");
  }
}

cargarDatosPrueba();
