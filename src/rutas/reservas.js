const express = require("express");

const {
  prepararAreaReservas,
  validarReserva,
  validarReemplazoReserva,
  validarEstado,
  validarConfirmacionEliminacion,
} = require("../middleware/reservas");

function crearRouterReservas(controlador) {
  const router = express.Router();

  router.use(prepararAreaReservas);

  router.get("/", controlador.listar);

  router.get("/nueva", controlador.mostrarFormulario);

  // Cambio parcial del estado.
  router.get("/:id/estado", controlador.mostrarFormularioEstado);

  router.post("/:id/estado", validarEstado, controlador.guardarEstado);

  // Confirmación y eliminación física.
  router.get("/:id/eliminar", controlador.mostrarConfirmacionEliminacion);

  router.post(
    "/:id/eliminar",
    validarConfirmacionEliminacion,
    controlador.confirmarEliminacion,
  );

  // Edición completa.
  router.get("/:id/editar", controlador.mostrarFormularioEdicion);

  router.post(
    "/:id/editar",
    validarReemplazoReserva,
    controlador.guardarEdicion,
  );

  router.post("/", validarReserva, controlador.crear);

  router.get("/:id", controlador.detalle);

  return router;
}

module.exports = {
  crearRouterReservas,
};
