import React from "react";
import PropTypes from "prop-types";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";
import { confirmable, createConfirmation } from "react-confirm";

const Confirmation = ({
  okLabel = "Aceptar",
  cancelLabel = "Cancelar",
  title = "Confirmación",
  confirmation,
  show,
  proceed,
  enableEscape = true
}) => {
  return (
    <Modal
      animation={true}
      show={show}
      onHide={() => proceed(false)}
      backdrop={enableEscape ? true : "static"}
      keyboard={enableEscape}
      centered // Centra el modal en la pantalla
    >
      <Modal.Header closeButton>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>
      
      <Modal.Body>
        {confirmation}
      </Modal.Body>
      
      <Modal.Footer>
        <Button variant="secondary" onClick={() => proceed(false)}>
          {cancelLabel}
        </Button>
        <Button
          variant="primary"
          onClick={() => proceed(true)}
        >
          {okLabel}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

Confirmation.propTypes = {
  okLabel: PropTypes.string,
  cancelLabel: PropTypes.string,
  title: PropTypes.string,
  confirmation: PropTypes.string,
  show: PropTypes.bool,
  proceed: PropTypes.func, // se llama cuando se hace clic en ok
  enableEscape: PropTypes.bool
};

export function confirm(
  confirmation,
  proceedLabel = "Aceptar",
  cancelLabel = "Cancelar",
  options = {}
) {
  return createConfirmation(confirmable(Confirmation))({
    confirmation,
    proceedLabel,
    cancelLabel,
    ...options
  });
}