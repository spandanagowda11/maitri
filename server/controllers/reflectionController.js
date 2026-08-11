const ReflectionEntry = require('../models/ReflectionEntry');
const { getRandomReflectionPrompt, getReflectionPromptForToday } = require('../config/prompts');
const { validationResult } = require('express-validator');

const getPrompt = (req, res) => {
  const useRandom = req.query.random === 'true';
  res.json({
    prompt: useRandom ? getRandomReflectionPrompt() : getReflectionPromptForToday(),
    daily: !useRandom,
  });
};

const listReflections = async (req, res, next) => {
  try {
    const reflections = await ReflectionEntry.find({ userId: req.userId }).sort({ timestamp: -1 });
    res.json({ reflections });
  } catch (err) {
    next(err);
  }
};

const createReflection = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    }
    const { prompt, response, moodBefore, moodAfter, isPrivate } = req.body;
    const reflection = await ReflectionEntry.create({
      userId: req.userId,
      prompt: prompt?.trim() || 'A moment of reflection',
      response: response.trim(),
      moodBefore: moodBefore || '',
      moodAfter: moodAfter || '',
      isPrivate: isPrivate !== false,
    });
    res.status(201).json({ reflection });
  } catch (err) {
    next(err);
  }
};

module.exports = { getPrompt, listReflections, createReflection };
