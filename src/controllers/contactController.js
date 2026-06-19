const contactService = require('../services/contactService');

const createSubmission = (req, res) => {
  const { name, email, phone, service, message } = req.body;

  if (!name || !email || !phone) {
    return res.status(400).json({ error: 'Nombre, Email y Teléfono son obligatorios.' });
  }

  try {
    const newSubmission = contactService.addSubmission({
      name,
      email,
      phone,
      service,
      message
    });
    return res.status(201).json({
      success: true,
      message: 'Tu solicitud ha sido registrada. Nos pondremos en contacto contigo pronto.',
      data: newSubmission
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

const getSubmissions = (req, res) => {
  try {
    const submissions = contactService.getSubmissions();
    return res.json(submissions);
  } catch (error) {
    return res.status(500).json({ error: 'Error al recuperar solicitudes.' });
  }
};

const deleteSubmission = (req, res) => {
  const { id } = req.params;

  try {
    const success = contactService.deleteSubmission(id);
    if (!success) {
      return res.status(404).json({ error: 'Solicitud no encontrada.' });
    }
    return res.json({ success: true, message: 'Solicitud eliminada correctamente.' });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createSubmission,
  getSubmissions,
  deleteSubmission
};
