function crearControladorReservas(servicio, opciones) {
  const { salasPermitidas, turnosPermitidos, estadosPermitidos } = opciones;

  function inicio(req, res) {
    res.render("inicio", { titulo: "Inicio" });
  }

  async function estado(req, res) {
    res.json({
      servicio: "activo",
      reservas: await servicio.contar(),
      solicitudId: res.locals.solicitudId,
    });
  }

  async function listar(req, res) {
    const reservas = await servicio.listar();

    res.render("reservas/lista", {
      titulo: "Reservas",
      reservas,
    });
  }

  function mostrarFormulario(req, res) {
    res.render("reservas/nueva", {
      titulo: "Nueva reserva",
      datos: {
        estudiante: "",
        email: "",
        sala: "",
        fecha: "",
        turno: "",
        personas: "",
      },
      salasPermitidas,
      turnosPermitidos,
    });
  }

  async function detalle(req, res) {
    const reserva = await servicio.buscarPorId(req.params.id);

    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "La reserva solicitada no existe.",
      });
    }

    res.render("reservas/detalle", {
      titulo: "Detalle de reserva",
      reserva,
    });
  }

  async function crear(req, res) {
    await servicio.crear(req.reservaValidada);
    res.redirect("/reservas");
  }

  async function mostrarFormularioEdicion(req, res) {
    const reserva = await servicio.buscarPorId(req.params.id);

    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "La reserva que intentás editar no existe.",
      });
    }

    res.render("reservas/editar", {
      titulo: "Editar reserva",
      reservaId: reserva._id.toString(),
      datos: {
        estudiante: reserva.estudiante,
        email: reserva.email,
        sala: reserva.sala,
        fecha: reserva.fecha,
        turno: reserva.turno,
        personas: reserva.personas,
        estado: reserva.estado,
      },
      salasPermitidas,
      turnosPermitidos,
      estadosPermitidos,
      error: null,
    });
  }

  async function guardarEdicion(req, res) {
    const reserva = await servicio.reemplazar(
      req.params.id,
      req.reservaReemplazada,
    );

    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "La reserva que intentás editar no existe.",
      });
    }

    res.redirect(303, `/reservas/${reserva._id.toString()}`);
  }

  async function mostrarFormularioEstado(req, res) {
    const reserva = await servicio.buscarPorId(req.params.id);

    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "La reserva que intentás modificar no existe.",
      });
    }

    res.render("reservas/estado", {
      titulo: "Cambiar estado",
      reserva,
      reservaId: reserva._id.toString(),
      estado: reserva.estado,
      estadosPermitidos,
      error: null,
    });
  }

  async function guardarEstado(req, res) {
    const reserva = await servicio.buscarPorId(req.params.id);

    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "La reserva que intentás modificar no existe.",
      });
    }

    const estadoFormulario =
      typeof req.body.estado === "string" ? req.body.estado.trim() : "";

    res.locals.contextoEstado = {
      reserva,
      reservaId: reserva._id.toString(),
      estado: estadoFormulario,
      estadosPermitidos,
    };

    if (req.erroresEstado && req.erroresEstado.length > 0) {
      return res.status(400).render("reservas/estado", {
        titulo: "Cambiar estado",
        reserva,
        reservaId: reserva._id.toString(),
        estado: estadoFormulario,
        estadosPermitidos,
        errores: req.erroresEstado,
        error: req.erroresEstado.join(" "),
      });
    }

    const reservaActualizada = await servicio.actualizarParcial(req.params.id, {
      estado: req.estadoValidado,
    });

    if (!reservaActualizada) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "La reserva que intentás modificar ya no existe.",
      });
    }

    res.redirect(303, `/reservas/${reservaActualizada._id.toString()}`);
  }

  async function mostrarConfirmacionEliminacion(req, res) {
    const reserva = await servicio.buscarPorId(req.params.id);

    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "La reserva que intentás eliminar no existe.",
      });
    }

    res.render("reservas/eliminar", {
      titulo: "Confirmar eliminación",
      reserva,
      reservaId: reserva._id.toString(),
      error: null,
    });
  }

  async function confirmarEliminacion(req, res) {
    const reserva = await servicio.buscarPorId(req.params.id);

    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "La reserva que intentás eliminar no existe.",
      });
    }

    if (req.erroresConfirmacion && req.erroresConfirmacion.length > 0) {
      return res.status(400).render("reservas/eliminar", {
        titulo: "Confirmar eliminación",
        reserva,
        reservaId: reserva._id.toString(),
        errores: req.erroresConfirmacion,
        error: req.erroresConfirmacion.join(" "),
      });
    }

    const reservaEliminada = await servicio.eliminar(req.params.id);

    if (!reservaEliminada) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "La reserva que intentás eliminar ya no existe.",
      });
    }

    res.redirect(303, "/reservas");
  }

  return {
    inicio,
    estado,
    listar,
    mostrarFormulario,
    detalle,
    crear,
    mostrarFormularioEdicion,
    guardarEdicion,
    mostrarFormularioEstado,
    guardarEstado,
    mostrarConfirmacionEliminacion,
    confirmarEliminacion,
  };
}

module.exports = { crearControladorReservas };
