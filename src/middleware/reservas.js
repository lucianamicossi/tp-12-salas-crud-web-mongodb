const salasPermitidas = ["Sala Norte", "Sala Sur", "Sala Multimedia"];

const turnosPermitidos = ["Mañana", "Tarde", "Noche"];

const estadosPermitidos = ["pendiente", "confirmada"];

function prepararAreaReservas(req, res, next) {
  res.locals.seccion = "Reservas de salas";
  next();
}

function obtenerCuerpo(req) {
  return req.body && typeof req.body === "object" && !Array.isArray(req.body)
    ? req.body
    : {};
}

function obtenerTexto(valor) {
  return typeof valor === "string" ? valor.trim() : "";
}

function validarReserva(req, res, next) {
  const cuerpo = obtenerCuerpo(req);

  const estudiante = obtenerTexto(cuerpo.estudiante);
  const email = obtenerTexto(cuerpo.email);
  const sala = obtenerTexto(cuerpo.sala);
  const fecha = obtenerTexto(cuerpo.fecha);
  const turno = obtenerTexto(cuerpo.turno);
  const personasTexto = obtenerTexto(cuerpo.personas);

  const personas = Number(personasTexto);

  const datosFormulario = {
    estudiante,
    email,
    sala,
    fecha,
    turno,
    personas: personasTexto,
  };

  const errores = [];

  if (!estudiante) {
    errores.push("El estudiante es obligatorio.");
  }

  if (!email) {
    errores.push("El email es obligatorio.");
  } else if (!email.includes("@")) {
    errores.push("El email debe contener @.");
  }

  if (!sala) {
    errores.push("La sala es obligatoria.");
  } else if (!salasPermitidas.includes(sala)) {
    errores.push("La sala seleccionada no es válida.");
  }

  if (!fecha) {
    errores.push("La fecha es obligatoria.");
  }

  if (!turno) {
    errores.push("El turno es obligatorio.");
  } else if (!turnosPermitidos.includes(turno)) {
    errores.push("El turno seleccionado no es válido.");
  }

  if (!personasTexto) {
    errores.push("La cantidad de personas es obligatoria.");
  } else if (!Number.isInteger(personas) || personas < 1 || personas > 6) {
    errores.push(
      "La cantidad de personas debe ser un número entero entre 1 y 6.",
    );
  }

  if (errores.length > 0) {
    return res.status(400).render("reservas/nueva", {
      titulo: "Nueva reserva",
      error: errores.join(" "),
      errores,
      datos: datosFormulario,
      salasPermitidas,
      turnosPermitidos,
    });
  }

  req.reservaValidada = {
    estudiante,
    email,
    sala,
    fecha,
    turno,
    personas,
  };

  next();
}

function validarReemplazoReserva(req, res, next) {
  const cuerpo = obtenerCuerpo(req);

  const camposPermitidos = [
    "estudiante",
    "email",
    "sala",
    "fecha",
    "turno",
    "personas",
    "estado",
  ];

  const camposRecibidos = Object.keys(cuerpo);
  const camposDesconocidos = camposRecibidos.filter(
    (campo) => !camposPermitidos.includes(campo),
  );

  const datosFormulario = {
    estudiante: obtenerTexto(cuerpo.estudiante),
    email: obtenerTexto(cuerpo.email),
    sala: obtenerTexto(cuerpo.sala),
    fecha: obtenerTexto(cuerpo.fecha),
    turno: obtenerTexto(cuerpo.turno),
    personas: obtenerTexto(cuerpo.personas),
    estado: obtenerTexto(cuerpo.estado),
  };

  const errores = [];

  if (camposDesconocidos.length > 0) {
    errores.push("El formulario contiene campos no permitidos.");
  }

  if (!datosFormulario.estudiante) {
    errores.push("El estudiante es obligatorio.");
  }

  if (!datosFormulario.email) {
    errores.push("El email es obligatorio.");
  } else if (!datosFormulario.email.includes("@")) {
    errores.push("El email debe contener @.");
  }

  if (!datosFormulario.sala) {
    errores.push("La sala es obligatoria.");
  } else if (!salasPermitidas.includes(datosFormulario.sala)) {
    errores.push("La sala seleccionada no es válida.");
  }

  if (!datosFormulario.fecha) {
    errores.push("La fecha es obligatoria.");
  }

  if (!datosFormulario.turno) {
    errores.push("El turno es obligatorio.");
  } else if (!turnosPermitidos.includes(datosFormulario.turno)) {
    errores.push("El turno seleccionado no es válido.");
  }

  const personas = Number(datosFormulario.personas);

  if (!datosFormulario.personas) {
    errores.push("La cantidad de personas es obligatoria.");
  } else if (!Number.isInteger(personas) || personas < 1 || personas > 6) {
    errores.push(
      "La cantidad de personas debe ser un número entero entre 1 y 6.",
    );
  }

  if (!datosFormulario.estado) {
    errores.push("El estado es obligatorio.");
  } else if (!estadosPermitidos.includes(datosFormulario.estado)) {
    errores.push("El estado debe ser pendiente o confirmada.");
  }

  res.locals.contextoEdicion = {
    reservaId: req.params.id,
    datos: datosFormulario,
    errores,
    salasPermitidas,
    turnosPermitidos,
    estadosPermitidos,
  };

  if (errores.length > 0) {
    return res.status(400).render("reservas/editar", {
      titulo: "Editar reserva",
      reservaId: req.params.id,
      datos: datosFormulario,
      errores,
      error: errores.join(" "),
      salasPermitidas,
      turnosPermitidos,
      estadosPermitidos,
    });
  }

  req.reservaReemplazada = {
    estudiante: datosFormulario.estudiante,
    email: datosFormulario.email,
    sala: datosFormulario.sala,
    fecha: datosFormulario.fecha,
    turno: datosFormulario.turno,
    personas,
    estado: datosFormulario.estado,
  };

  next();
}

function validarEstado(req, res, next) {
  const cuerpo = obtenerCuerpo(req);
  const campos = Object.keys(cuerpo);
  const estado = obtenerTexto(cuerpo.estado);
  const errores = [];

  if (campos.length !== 1 || campos[0] !== "estado") {
    errores.push("Solo se permite enviar el campo estado.");
  }

  if (!estado) {
    errores.push("El estado es obligatorio.");
  } else if (!estadosPermitidos.includes(estado)) {
    errores.push("El estado debe ser pendiente o confirmada.");
  }

  req.erroresEstado = errores;

  res.locals.contextoEstado = {
    reservaId: req.params.id,
    estado,
    errores,
    estadosPermitidos,
  };

  if (errores.length > 0) {
    return next();
  }

  req.estadoValidado = estado;
  next();
}

function validarConfirmacionEliminacion(req, res, next) {
  const cuerpo = obtenerCuerpo(req);
  const campos = Object.keys(cuerpo);
  const confirmar = obtenerTexto(cuerpo.confirmar);
  const errores = [];

  if (campos.length !== 1 || campos[0] !== "confirmar") {
    errores.push("Solo se permite enviar el campo confirmar.");
  }

  if (confirmar !== "si") {
    errores.push("Debés confirmar la eliminación con el valor si.");
  }

  req.erroresConfirmacion = errores;

  next();
}

module.exports = {
  prepararAreaReservas,
  validarReserva,
  validarReemplazoReserva,
  validarEstado,
  validarConfirmacionEliminacion,
  salasPermitidas,
  turnosPermitidos,
  estadosPermitidos,
};
