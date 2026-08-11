const ExerciseProgram = require('../models/ExerciseProgram');

const EXERCISE_PROGRAMS = [
  {
    name: 'Orbital Interval Cycle',
    category: 'cardio',
    description:
      'High-intensity intervals on the cycle ergometer to protect cardiovascular fitness in microgravity.',
    durationMinutes: 20,
    difficulty: 'intermediate',
    instructions: [
      'Warm up at a light pace for 3 minutes.',
      'Sprint 60 seconds at max sustainable effort.',
      'Recover at light pace for 90 seconds.',
      'Repeat the sprint/recovery cycle 6 times.',
      'Cool down for 3 minutes at a gentle pace.',
    ],
  },
  {
    name: 'Zero-G Running Drill',
    category: 'cardio',
    description:
      'Treadmill run with bungee harness to simulate ground reaction forces during long-duration flight.',
    durationMinutes: 30,
    difficulty: 'advanced',
    instructions: [
      'Strap into the harness and confirm the load is secure.',
      'Walk 5 minutes to warm up.',
      'Run at a comfortable pace for 20 minutes.',
      'Increase pace for the final 3 minutes.',
      'Walk 2 minutes to cool down and hydrate.',
    ],
  },
  {
    name: 'Microgravity Low-Impact Circuit',
    category: 'cardio',
    description: 'Low-impact aerobic movements suitable for days when joint loading is a concern.',
    durationMinutes: 15,
    difficulty: 'beginner',
    instructions: [
      'March in place with high knees for 2 minutes.',
      'Perform standing side steps for 2 minutes.',
      'Arm circles with light resistance for 2 minutes.',
      'Gentle jumping jacks or hops for 2 minutes.',
      'Repeat the full circuit once, then cool down with slow breathing.',
    ],
  },
  {
    name: 'ARED Resistance Essentials',
    category: 'strength',
    description: 'Core compound lifts on the Advanced Resistive Exercise Device for bone and muscle health.',
    durationMinutes: 45,
    difficulty: 'intermediate',
    instructions: [
      'Set the ARED load to your logged baseline.',
      'Squats: 3 sets of 10 repetitions.',
      'Deadlifts: 3 sets of 10 repetitions.',
      'Bench press: 3 sets of 8 repetitions.',
      'Rest 60 seconds between sets and log your loads.',
    ],
  },
  {
    name: 'Squat & Core Foundation',
    category: 'strength',
    description: 'Foundational lower-body and core work using bodyweight or resistance bands.',
    durationMinutes: 25,
    difficulty: 'beginner',
    instructions: [
      'Bodyweight squats: 3 sets of 12.',
      'Plank hold: 3 sets of 30 seconds.',
      'Glute bridges: 3 sets of 12.',
      'Leg raises: 3 sets of 10 per side.',
      'Finish with 60 seconds of relaxed standing stretch.',
    ],
  },
  {
    name: 'Heavy Lift Protocol',
    category: 'strength',
    description: 'Progressive heavy resistance session designed for experienced astronauts.',
    durationMinutes: 60,
    difficulty: 'advanced',
    instructions: [
      'Complete 10 minutes of warm-up on the cycle ergometer.',
      'Squats: 5 sets of 5 at heavy load.',
      'Romanian deadlifts: 4 sets of 6.',
      'Overhead press: 4 sets of 6.',
      'Rows: 3 sets of 8, then log your post-session perception of effort.',
    ],
  },
  {
    name: 'Starlight Stretch Flow',
    category: 'flexibility',
    description: 'Full-body stretching sequence to counter the muscle shortening of microgravity.',
    durationMinutes: 15,
    difficulty: 'beginner',
    instructions: [
      'Neck rolls: 30 seconds in each direction.',
      'Shoulder circles forward and back: 30 seconds each.',
      'Standing forward fold: hold 60 seconds.',
      'Calf stretch against a wall: 30 seconds per leg.',
      'Cat-cow spine mobility: 60 seconds, then breathe deeply.',
    ],
  },
  {
    name: 'Deep Tissue Mobility Hour',
    category: 'flexibility',
    description: 'Extended mobility routine with foam rolling and deep static holds.',
    durationMinutes: 40,
    difficulty: 'intermediate',
    instructions: [
      'Foam roll the upper back for 5 minutes.',
      'Hip flexor stretch: 90 seconds per side.',
      'Hamstring stretch with strap: 90 seconds per side.',
      'Deep squat hold: 3 minutes total.',
      'Spinal twists: 60 seconds per side, then rest in stillness.',
    ],
  },
  {
    name: 'Lunar Gravity Yoga Flow',
    category: 'flexibility',
    description: 'Slow vinyasa-style flow adapted for a low-gravity cabin.',
    durationMinutes: 30,
    difficulty: 'intermediate',
    instructions: [
      'Begin in a seated meditation posture for 2 minutes.',
      'Flow through sun salutations slowly: 5 rounds.',
      'Warrior II hold: 45 seconds per side.',
      'Tree pose with wall support: 45 seconds per side.',
      'Savasana lying flat, allow the harness to support you: 5 minutes.',
    ],
  },
  {
    name: 'Weightless Shoulder Mobility',
    category: 'flexibility',
    description: 'Focused mobility for shoulders and upper back in a confined space.',
    durationMinutes: 10,
    difficulty: 'beginner',
    instructions: [
      'Wall slides: 10 repetitions.',
      'Doorway chest stretch: 30 seconds per side.',
      'Band pull-aparts: 3 sets of 12.',
      'Neck half-circles: 5 per direction.',
      'Finish with deep diaphragmatic breaths for 60 seconds.',
    ],
  },
  {
    name: 'Gyroscopic Balance Drills',
    category: 'zero-gravity-mobility',
    description: 'Rotation and balance training to maintain vestibular and spatial awareness.',
    durationMinutes: 20,
    difficulty: 'intermediate',
    instructions: [
      'Anchor yourself and practice slow full-body rotations: 2 minutes.',
      'Head rotations while anchored: 10 each direction.',
      'Controlled flips with handrails: 10 repetitions.',
      'One-arm pushes off surfaces and glide to a stop: 10 repetitions.',
      'Close your eyes and rotate slowly, then rest and reorient.',
    ],
  },
  {
    name: 'Crew Transfer Maneuvers',
    category: 'zero-gravity-mobility',
    description: 'Practice efficient, safe translation techniques between modules.',
    durationMinutes: 15,
    difficulty: 'beginner',
    instructions: [
      'Practice relaxed straight-line translation between two points: 5 minutes.',
      'Practice stopping smoothly with fingertips only: 5 minutes.',
      'Navigate around one obstacle without touching: 5 minutes.',
      'End with slow spinal twists and relaxed breathing.',
    ],
  },
  {
    name: 'EVA Readiness Mobility',
    category: 'zero-gravity-mobility',
    description: 'Agility and dexterity drills to prepare for extravehicular activity.',
    durationMinutes: 35,
    difficulty: 'advanced',
    instructions: [
      'Stiff suit simulation: walk-through of translation drills for 10 minutes.',
      'Tool manipulation with gloves: 10 minutes of fine-motor tasks.',
      'Body control under rotation: 10 minutes of spin-and-catch drills.',
      'Simulated equipment hand-offs: 5 minutes with a crew member.',
    ],
  },
  {
    name: 'Tether Transition Practice',
    category: 'zero-gravity-mobility',
    description: 'Confident tether management and anchoring techniques.',
    durationMinutes: 25,
    difficulty: 'intermediate',
    instructions: [
      'Review tether clips and hook points: 3 minutes.',
      'Hook and unhook at three stations: 10 minutes.',
      'Practice moving with two tether reattachment points: 7 minutes.',
      'Slow controlled breathing during transitions: 5 minutes.',
    ],
  },
];

const seedExercisePrograms = async () => {
  try {
    const count = await ExerciseProgram.countDocuments();
    if (count === 0) {
      await ExerciseProgram.insertMany(EXERCISE_PROGRAMS);
      console.log(`Seeded ${EXERCISE_PROGRAMS.length} exercise programs`);
    } else {
      console.log(`Exercise catalog already seeded (${count} programs)`);
    }
  } catch (err) {
    console.error('Failed to seed exercise programs:', err.message);
  }
};

module.exports = { seedExercisePrograms, EXERCISE_PROGRAMS };
