const Reserva = require("../modelos/reserva");

function crearServicioReservas() {
  async function listar(criterio = {}) {
    return Reserva.find(criterio).exec();
  }

  async function consultar({ sala, orden, pagina, limite }) {
    const filtro = {};

    if (sala !== undefined) {
      filtro.sala = sala;
    }

    const ordenamientos = {
      estudiante: { estudiante: 1, _id: 1 },
      "personas-asc": { personas: 1, _id: 1 },
      "personas-desc": { personas: -1, _id: 1 },
    };

    const ordenSeleccionado = ordenamientos[orden];

    const [total, documentos] = await Promise.all([
      Reserva.countDocuments(filtro).exec(),
      Reserva.find(filtro)
        .select("estudiante email sala fecha turno personas estado")
        .sort(ordenSeleccionado)
        .skip((pagina - 1) * limite)
        .limit(limite)
        .lean()
        .exec(),
    ]);

    return {
      datos: documentos,
      pagina,
      limite,
      total,
      paginas: Math.ceil(total / limite),
    };
  }

  async function buscarPorId(id) {
    return Reserva.findById(id).exec();
  }

  async function contar() {
    return Reserva.countDocuments().exec();
  }

  async function crear(datos) {
    return Reserva.create(datos);
  }

  async function reemplazar(id, datos) {
    const reemplazo = {
      estudiante: datos.estudiante,
      email: datos.email,
      sala: datos.sala,
      fecha: datos.fecha,
      turno: datos.turno,
      personas: datos.personas,
      estado: datos.estado,
    };

    return Reserva.findOneAndReplace({ _id: id }, reemplazo, {
      returnDocument: "after",
      runValidators: true,
      upsert: false,
    }).exec();
  }

  async function actualizarParcial(id, cambios) {
    const cambiosPermitidos = {};

    if (Object.hasOwn(cambios, "personas")) {
      cambiosPermitidos.personas = cambios.personas;
    }

    if (Object.hasOwn(cambios, "estado")) {
      cambiosPermitidos.estado = cambios.estado;
    }

    return Reserva.findByIdAndUpdate(
      id,
      { $set: cambiosPermitidos },
      {
        new: true,
        runValidators: true,
        upsert: false,
      },
    ).exec();
  }

  async function eliminar(id) {
    return Reserva.findByIdAndDelete(id).exec();
  }

  return {
    listar,
    consultar,
    buscarPorId,
    contar,
    crear,
    reemplazar,
    actualizarParcial,
    eliminar,
  };
}

module.exports = {
  crearServicioReservas,
};
