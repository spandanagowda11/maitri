const REFLECTION_PROMPTS = [
  'What gave you a sense of purpose today?',
  'What are you grateful for right now?',
  "What's one worry you can set down before sleep?",
  'What moment today made you feel most connected to your crew?',
  'If you could send one message home, what would it say?',
  'What small victory did you achieve today, however quiet?',
  'What is something beautiful you noticed in your surroundings today?',
  'What would you tell your past self about this journey so far?',
  'Which emotion are you carrying that could use a little more light?',
  'What is one thing you learned about yourself this mission?',
  'What sounds, sights, or sensations help you feel at home in space?',
  'What strength inside you felt most present today?',
];

const getReflectionPromptForToday = (date = new Date()) => {
  const start = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date - start) / (1000 * 60 * 60 * 24));
  return REFLECTION_PROMPTS[dayOfYear % REFLECTION_PROMPTS.length];
};

const getRandomReflectionPrompt = () => {
  return REFLECTION_PROMPTS[Math.floor(Math.random() * REFLECTION_PROMPTS.length)];
};

module.exports = { REFLECTION_PROMPTS, getReflectionPromptForToday, getRandomReflectionPrompt };
