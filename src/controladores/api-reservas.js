const mongoose = require("mongoose");

function crearControladorApiReservas(servicio) {
  function representarReserva(reserva) {
    return {
      id: reserva._id.toString(),
      estudiante: reserva.estudiante,
      email: reserva.email,
      sala: reserva.sala,
      fecha: reserva.fecha,
      turno: reserva.turno,
      personas: reserva.personas,
      estado: reserva.estado,
    };
  }

  function validarId(id, res) {
    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        error: "El ID de la reserva no tiene un formato válido.",
      });

      return false;
    }

    return true;
  }

  async function listar(req, res) {
    const parametrosPermitidos = ["sala", "orden", "pagina", "limite"];

    for (const parametro of Object.keys(req.query)) {
      if (!parametrosPermitidos.includes(parametro)) {
        return res.status(400).json({
          error: `El parámetro ${parametro} no está permitido.`,
        });
      }
    }

    for (const parametro of parametrosPermitidos) {
      if (Array.isArray(req.query[parametro])) {
        return res.status(400).json({
          error: `El parámetro ${parametro} no puede repetirse.`,
        });
      }
    }

    const {
      sala,
      orden = "estudiante",
      pagina = "1",
      limite = "2",
    } = req.query;

    if (sala !== undefined && typeof sala !== "string") {
      return res.status(400).json({
        error: "El filtro sala debe ser un único texto.",
      });
    }

    if (sala !== undefined && sala.trim() === "") {
      return res.status(400).json({
        error: "El parámetro sala no puede estar vacío.",
      });
    }

    if (!["estudiante", "personas-asc", "personas-desc"].includes(orden)) {
      return res.status(400).json({
        error: "El valor de orden no es válido.",
      });
    }

    if (
      !/^[0-9]+$/.test(pagina) ||
      Number(pagina) < 1 ||
      Number(pagina) > 1000
    ) {
      return res.status(400).json({
        error: "El parámetro pagina debe ser un entero entre 1 y 1000.",
      });
    }

    if (!/^[0-9]+$/.test(limite) || Number(limite) < 1 || Number(limite) > 20) {
      return res.status(400).json({
        error: "El parámetro limite debe ser un entero entre 1 y 20.",
      });
    }

    const resultado = await servicio.consultar({
      sala,
      orden,
      pagina: Number(pagina),
      limite: Number(limite),
    });

    res.json({
      ...resultado,
      datos: resultado.datos.map(representarReserva),
    });
  }

  async function detalle(req, res) {
    const { id } = req.params;

    if (!validarId(id, res)) {
      return;
    }

    const reserva = await servicio.buscarPorId(id);

    if (!reserva) {
      return res.status(404).json({
        error: "La reserva solicitada no existe.",
      });
    }

    res.json(representarReserva(reserva));
  }

  async function crear(req, res) {
    const reserva = await servicio.crear(req.reservaValidada);
    const recurso = representarReserva(reserva);

    res.location(`/api/reservas/${recurso.id}`);

    res.status(201).json(recurso);
  }

  async function reemplazar(req, res) {
    const { id } = req.params;

    if (!validarId(id, res)) {
      return;
    }

    const reserva = await servicio.reemplazar(id, req.reemplazoReservaValidado);

    if (!reserva) {
      return res.status(404).json({
        error: "La reserva solicitada no existe.",
      });
    }

    res.json(representarReserva(reserva));
  }

  async function actualizarParcial(req, res) {
    const { id } = req.params;

    if (!validarId(id, res)) {
      return;
    }

    const reserva = await servicio.actualizarParcial(
      id,
      req.cambiosReservaValidados,
    );

    if (!reserva) {
      return res.status(404).json({
        error: "La reserva solicitada no existe.",
      });
    }

    res.json(representarReserva(reserva));
  }

  async function eliminar(req, res) {
    const { id } = req.params;

    if (!validarId(id, res)) {
      return;
    }

    const reserva = await servicio.eliminar(id);

    if (!reserva) {
      return res.status(404).json({
        error: "La reserva solicitada no existe.",
      });
    }

    res.status(204).end();
  }

  return {
    listar,
    detalle,
    crear,
    reemplazar,
    actualizarParcial,
    eliminar,
  };
}

module.exports = { crearControladorApiReservas };
