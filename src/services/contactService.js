const fs = require('fs');
const path = require('path');
const config = require('../config/config');

// Ensure data directory and file exist
const ensureDataExists = () => {
  const dir = path.dirname(config.DATA_FILE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(config.DATA_FILE_PATH)) {
    fs.writeFileSync(config.DATA_FILE_PATH, JSON.stringify([]));
  }
};

const getSubmissions = () => {
  ensureDataExists();
  try {
    const fileData = fs.readFileSync(config.DATA_FILE_PATH, 'utf8');
    const submissions = JSON.parse(fileData);
    // Sort by date descending
    return submissions.sort((a, b) => new Date(b.date) - new Date(a.date));
  } catch (error) {
    console.error('Error reading submissions file:', error);
    return [];
  }
};

const addSubmission = (submissionData) => {
  ensureDataExists();
  try {
    const submissions = getSubmissions();
    const newSubmission = {
      id: Date.now().toString(),
      name: submissionData.name,
      email: submissionData.email,
      phone: submissionData.phone,
      service: submissionData.service || 'No especificado',
      message: submissionData.message || '',
      date: new Date().toISOString()
    };
    submissions.push(newSubmission);
    fs.writeFileSync(config.DATA_FILE_PATH, JSON.stringify(submissions, null, 2));
    return newSubmission;
  } catch (error) {
    console.error('Error writing submission to file:', error);
    throw new Error('Error al guardar el mensaje');
  }
};

const deleteSubmission = (id) => {
  ensureDataExists();
  try {
    let submissions = getSubmissions();
    const initialLength = submissions.length;
    submissions = submissions.filter(sub => sub.id !== id);
    if (submissions.length === initialLength) {
      return false; // Not found
    }
    fs.writeFileSync(config.DATA_FILE_PATH, JSON.stringify(submissions, null, 2));
    return true;
  } catch (error) {
    console.error('Error deleting submission from file:', error);
    throw new Error('Error al eliminar el mensaje');
  }
};

module.exports = {
  getSubmissions,
  addSubmission,
  deleteSubmission
};
