const BOX = ['Breathe in', 'Hold', 'Breathe out', 'Hold']

export const CATEGORIES = [
  { id: 'breathing', name: 'Breathing' },
  { id: 'eyes', name: 'Eyes' },
  { id: 'neck', name: 'Neck and shoulders' },
  { id: 'back', name: 'Back' },
  { id: 'hands', name: 'Hands and wrists' },
]

export const EXERCISES = [
  {
    id: 'lily',
    category: 'breathing',
    name: 'Lily breathing',
    blurb: 'Slow box breathing, guided by a blooming flower.',
    visual: 'lily',
    steps: Array.from({ length: 15 }, (_, i) => ({
      text: BOX[i % 4],
      seconds: 4,
    })),
  },

  {
    id: 'far-focus',
    category: 'eyes',
    name: '20-20-20 rule',
    blurb: 'Every 20 minutes, look 20 feet away for 20 seconds.',
    visual: 'eye-far',
    steps: [
      {
        text: 'The 20-20-20 rule: every 20 minutes, look at something 20 feet away for 20 seconds.',
        seconds: 8,
        variant: 'rule',
      },
      {
        text: 'Now look at something about 6 metres (20 feet) away. Let your eyes soften.',
        seconds: 20,
        variant: 'look',
      },
    ],
  },

  {
    id: 'eye-circles',
    category: 'eyes',
    name: 'Eye circles',
    blurb: 'Slow circles to loosen tight eye muscles.',
    visual: 'eye-circles',
    steps: [
      { text: 'Roll your eyes slowly clockwise. Keep your head still.', seconds: 15, variant: 'cw' },
      { text: 'Now roll them counterclockwise.', seconds: 15, variant: 'ccw' },
    ],
  },

  {
    id: 'blink',
    category: 'eyes',
    name: 'Slow blinks',
    blurb: 'Rewet tired, dry eyes.',
    visual: 'eye-blink',
    steps: [
      {
        text: 'Close your eyes gently, hold for a moment, then open. Repeat slowly.',
        seconds: 20,
      },
    ],
  },

  {
    id: 'palming',
    category: 'eyes',
    name: 'Palming',
    blurb: 'Warm darkness to rest your eyes and ease glare.',
    visual: 'eye-palming',
    steps: [
      {
        text: 'Rub your palms together briskly until they feel warm.',
        seconds: 6,
        variant: 'rub',
      },
      {
        text: 'Cup your warm palms over your closed eyes without pressing. Breathe slowly and enjoy the darkness.',
        seconds: 24,
        variant: 'cup',
      },
    ],
  },

  {
    id: 'shoulder-rolls',
    category: 'neck',
    name: 'Shoulder rolls',
    blurb: 'Release tension from long hours at a desk.',
    visual: 'body-shoulders',
    steps: [
      { text: 'Roll your shoulders up and back in big, slow circles.', seconds: 15, variant: 'back' },
      { text: 'Now roll them forward.', seconds: 15, variant: 'forward' },
    ],
  },

  {
    id: 'neck-tilts',
    category: 'neck',
    name: 'Neck tilts',
    blurb: 'A gentle side stretch for a stiff neck.',
    visual: 'body-neck',
    steps: [
      { text: 'Lower your left ear toward your left shoulder. Keep the other shoulder low.', seconds: 15, variant: 'left' },
      { text: 'Now lower your right ear toward your right shoulder.', seconds: 15, variant: 'right' },
      { text: 'Return to centre slowly and unclench your jaw.', seconds: 5, variant: 'none' },
    ],
  },

  {
    id: 'chest-opener',
    category: 'neck',
    name: 'Chest opener',
    blurb: 'Undo the hunch from leaning toward your screen.',
    visual: 'body-chest',
    steps: [
      {
        text: 'Open your arms wide, squeeze your shoulder blades together and breathe in. Release and repeat.',
        seconds: 20,
      },
    ],
  },

  {
    id: 'side-bend',
    category: 'back',
    name: 'Seated side bend',
    blurb: 'Lengthen the sides of your back.',
    visual: 'body-bend',
    steps: [
      { text: 'Sit tall. Raise your left arm overhead and lean gently to the right.', seconds: 15, variant: 'right' },
      { text: 'Now raise your right arm and lean gently to the left.', seconds: 15, variant: 'left' },
    ],
  },

  {
    id: 'twist',
    category: 'back',
    name: 'Seated twist',
    blurb: 'Loosen your spine without leaving your chair.',
    visual: 'top-twist',
    steps: [
      { text: 'Sit tall. Turn gently to your right, holding the back of your chair.', seconds: 15, variant: 'right' },
      { text: 'Now turn gently to your left.', seconds: 15, variant: 'left' },
    ],
  },

  {
    id: 'wrist-stretch',
    category: 'hands',
    name: 'Wrist stretch',
    blurb: 'Ease strain from typing and mouse use.',
    visual: 'hand-wrist',
    steps: [
      { text: 'Hold one arm out, palm down. Gently bend the wrist down.', seconds: 10, variant: 'down' },
      { text: 'Now gently bend the wrist up, fingers toward the ceiling.', seconds: 10, variant: 'up' },
      { text: 'Switch arms and repeat with easy movements.', seconds: 10, variant: 'flex' },
    ],
  },

  {
    id: 'finger-stretch',
    category: 'hands',
    name: 'Finger stretch',
    blurb: 'Open and close to wake up tired hands.',
    visual: 'hand-fingers',
    steps: [
      { text: 'Spread your fingers wide and hold.', seconds: 7, variant: 'spread' },
      { text: 'Make a gentle fist.', seconds: 7, variant: 'fist' },
      { text: 'Spread them wide again.', seconds: 7, variant: 'spread' },
      { text: 'Gentle fist, then relax.', seconds: 7, variant: 'fist' },
    ],
  },

  // NEW EXERCISE: HEADACHE RELIEF
  {
    id: 'headache-relief',
    category: 'breathing',
    name: 'Headache Relief',
    blurb: 'A gentle guided reset for tired eyes, tense shoulders and a busy mind.',
    visual: 'headache-relief',
    steps: [
      {
        text: 'Sit comfortably. Relax your jaw and breathe in slowly through your nose.',
        seconds: 30,
        variant: 'breathe',
      },
      {
        text: 'Let your shoulders rise gently, then release them down. Keep the movement easy and pain-free.',
        seconds: 30,
        variant: 'shoulders',
      },
      {
        text: 'Close your eyes gently or look away from the screen. Rest quietly and breathe naturally.',
        seconds: 30,
        variant: 'rest',
      },
    ],
  },
]

export function durationOf(exercise) {
  return exercise.steps.reduce((total, step) => total + step.seconds, 0)
}