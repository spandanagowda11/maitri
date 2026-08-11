const ChatMessage = require('../models/ChatMessage');
const OpenAI = require('openai');

const SYSTEM_PROMPT =
  'You are Maitri, a calm, empathetic AI companion supporting an astronaut\u2019s mental wellbeing during a long space mission. Be warm, concise, and emotionally supportive. Keep responses under 150 words unless the astronaut asks for more detail.';

const getClient = () => {
  if (!process.env.OPENAI_API_KEY) {
    const err = new Error('OpenAI API key is not configured on the server');
    err.statusCode = 503;
    throw err;
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
};

const getHistory = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 100, 500);
    const history = await ChatMessage.find({ userId: req.userId })
      .sort({ timestamp: -1 })
      .limit(limit);
    res.json({ messages: history.reverse() });
  } catch (err) {
    next(err);
  }
};

const sendMessage = async (req, res, next) => {
  try {
    const { message } = req.body;
    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ message: 'Message cannot be empty' });
    }
    if (message.length > 4000) {
      return res.status(400).json({ message: 'Message too long (max 4000 characters)' });
    }

    const userMessage = await ChatMessage.create({
      userId: req.userId,
      sender: 'user',
      message: message.trim(),
    });

    let aiText;
    try {
      const openai = getClient();
      const recent = await ChatMessage.find({ userId: req.userId })
        .sort({ timestamp: -1 })
        .limit(12);
      const context = recent
        .reverse()
        .map((m) => `${m.sender === 'user' ? 'Astronaut' : 'Maitri'}: ${m.message}`)
        .join('\n');

      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: `${context}\n\nAstronaut: ${message.trim()}` },
        ],
        max_tokens: 300,
      });
      aiText = completion.choices[0]?.message?.content?.trim() || 'I am here with you.';
    } catch (aiErr) {
      aiText =
        'I am here with you, always. (Note: the AI service could not be reached right now \u2014 I am listening.)';
    }

    const aiMessage = await ChatMessage.create({
      userId: req.userId,
      sender: 'ai',
      message: aiText,
    });

    res.status(201).json({ userMessage, aiMessage });
  } catch (err) {
    next(err);
  }
};

module.exports = { getHistory, sendMessage };
