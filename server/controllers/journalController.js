const JournalEntry = require('../models/JournalEntry');
const { validationResult } = require('express-validator');

const listJournal = async (req, res, next) => {
  try {
    const { search, mood, date } = req.query;
    const query = { userId: req.userId };

    if (mood) query.moodTag = mood;
    if (date) {
      const day = new Date(date);
      const next = new Date(day);
      next.setDate(next.getDate() + 1);
      query.timestamp = { $gte: day, $lt: next };
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }

    const entries = await JournalEntry.find(query).sort({ timestamp: -1 });
    res.json({ entries });
  } catch (err) {
    next(err);
  }
};

const createJournal = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    }
    const { title, content, moodTag } = req.body;
    const entry = await JournalEntry.create({
      userId: req.userId,
      title: title.trim(),
      content: content.trim(),
      moodTag: moodTag || '',
    });
    res.status(201).json({ entry });
  } catch (err) {
    next(err);
  }
};

const updateJournal = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    }
    const { title, content, moodTag } = req.body;
    const entry = await JournalEntry.findOne({ _id: req.params.id, userId: req.userId });
    if (!entry) {
      return res.status(404).json({ message: 'Journal entry not found' });
    }
    entry.title = title !== undefined ? title.trim() : entry.title;
    entry.content = content !== undefined ? content.trim() : entry.content;
    entry.moodTag = moodTag !== undefined ? moodTag : entry.moodTag;
    await entry.save();
    res.json({ entry });
  } catch (err) {
    next(err);
  }
};

const deleteJournal = async (req, res, next) => {
  try {
    const entry = await JournalEntry.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!entry) {
      return res.status(404).json({ message: 'Journal entry not found' });
    }
    res.json({ message: 'Journal entry deleted', id: req.params.id });
  } catch (err) {
    next(err);
  }
};

module.exports = { listJournal, createJournal, updateJournal, deleteJournal };
