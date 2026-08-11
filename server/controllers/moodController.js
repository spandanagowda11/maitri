const MoodLog = require('../models/MoodLog');
const OpenAI = require('openai');

const EMOTIONS = ['happy', 'sad', 'stressed', 'calm', 'neutral', 'anxious'];

const VISION_SYSTEM_PROMPT =
  'You analyze a single facial photo of an astronaut and reply with ONLY a JSON object like: ' +
  '{"emotion": "<one of happy, calm, neutral, anxious, stressed, sad>", "confidence": <0-1>, "note": "<one short sentence, plain text>"}. ' +
  'If no face is visible, return emotion "neutral" with confidence 0.1 and a note explaining that no face was detected.';

const detectMood = async (req, res, next) => {
  try {
    const { image } = req.body;
    if (typeof image !== 'string' || !image.startsWith('data:image/')) {
      return res.status(400).json({ message: 'A valid image is required' });
    }
    if (image.length > 5 * 1024 * 1024) {
      return res.status(400).json({ message: 'Image too large (max 5 MB)' });
    }
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({
        message: 'Webcam mood analysis is not available right now — log your mood manually instead.',
      });
    }

    let text;
    try {
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: VISION_SYSTEM_PROMPT },
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Analyze this photo and return JSON only.' },
              { type: 'image_url', image_url: { url: image } },
            ],
          },
        ],
        max_tokens: 120,
      });
      text = completion.choices[0]?.message?.content?.trim() || '';
    } catch (aiErr) {
      return res.status(502).json({
        message: 'The AI service could not analyze the photo right now — log your mood manually instead.',
      });
    }

    let parsed = null;
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        parsed = JSON.parse(match[0]);
      } catch {
        parsed = null;
      }
    }
    if (!parsed || typeof parsed.emotion !== 'string' || !parsed.emotion) {
      return res.status(502).json({
        message: 'Could not read a mood from this photo. Please try again or log your mood manually.',
      });
    }

    const emotion = EMOTIONS.includes(parsed.emotion) ? parsed.emotion : 'neutral';
    const confidenceRaw = Number(parsed.confidence);
    const confidenceScore = Number.isFinite(confidenceRaw)
      ? Math.min(Math.max(confidenceRaw, 0), 1)
      : 0.5;
    const note = typeof parsed.note === 'string' ? parsed.note.slice(0, 500) : '';

    const mood = await MoodLog.create({
      userId: req.userId,
      emotion,
      confidenceScore,
      source: 'webcam',
      note,
    });
    res.status(201).json({ mood });
  } catch (err) {
    next(err);
  }
};

const listMoods = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 100, 500);
    const moods = await MoodLog.find({ userId: req.userId })
      .sort({ timestamp: -1 })
      .limit(limit);
    res.json({ moods: moods.reverse() });
  } catch (err) {
    next(err);
  }
};

const createMood = async (req, res, next) => {
  try {
    const { emotion, confidenceScore, source, note } = req.body;
    if (!EMOTIONS.includes(emotion)) {
      return res.status(400).json({ message: 'Invalid emotion value' });
    }
    if (source != null && !['webcam', 'self-report'].includes(source)) {
      return res.status(400).json({ message: 'Invalid source value' });
    }
    if (confidenceScore != null && (typeof confidenceScore !== 'number' || confidenceScore < 0 || confidenceScore > 1)) {
      return res.status(400).json({ message: 'confidenceScore must be between 0 and 1' });
    }

    const mood = await MoodLog.create({
      userId: req.userId,
      emotion,
      confidenceScore: confidenceScore ?? null,
      source: source || 'self-report',
      note: note || '',
    });
    res.status(201).json({ mood });
  } catch (err) {
    next(err);
  }
};

module.exports = { listMoods, createMood, detectMood };
