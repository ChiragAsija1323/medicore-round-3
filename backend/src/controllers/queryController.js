import { Query } from '../models/Query.js';

export const raiseQuery = async (req, res) => {
  try {
    const { name, mobile, category, description } = req.body;
    const attachment = req.file ? `/uploads/${req.file.filename}` : null;
    const q = await Query.create({ patientId: req.user._id, name, mobile, category, description, attachment });
    res.status(201).json({ success: true, query: q });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getMyQueries = async (req, res) => {
  try {
    const queries = await Query.find({ patientId: req.user._id }).sort('-createdAt');
    res.json({ success: true, queries });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getAllQueries = async (req, res) => {
  try {
    const queries = await Query.find().populate('patientId', 'name email').sort('-createdAt');
    res.json({ success: true, queries });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateQueryStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const q = await Query.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!q) return res.status(404).json({ success: false, message: 'Query not found' });
    res.json({ success: true, query: q });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
