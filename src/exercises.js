const BOX = ['Breathe in', 'Hold', 'Breathe out', 'Hold']

export const CATEGORIES = [
  { id: 'breathing', name: 'Breathing' },
  { id: 'head', name: 'Head' },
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
    id: 'temple-massage',
    category: 'head',
    name: 'Temple massage',
    blurb: 'Slow circular fingertip pressure on both temples to ease tension headaches.',
    visual: 'head-temples',
    steps: [
      {
        text: 'Rest your index and middle fingertips on both temples. Unclench your jaw.',
        seconds: 8,
        variant: 'hold',
      },
      {
        text: 'Make slow, light circles backward (away from your eyes). Keep the pressure gentle.',
        seconds: 20,
        variant: 'back',
      },
      {
        text: 'Reverse direction and circle slowly forward. Breathe steadily through your nose.',
        seconds: 20,
        variant: 'forward',
      },
      {
        text: 'Hold lightly for a few seconds, then lift your fingers away slowly.',
        seconds: 7,
        variant: 'hold',
      },
    ],
  },

  {
    id: 'brow-sweep',
    category: 'head',
    name: 'Brow & forehead sweep',
    blurb: 'Release forehead tension and brow tightness from squinting at a screen.',
    visual: 'head-brow',
    steps: [
      {
        text: 'Place your fingertips just above the inner corners of your eyebrows and press gently.',
        seconds: 10,
        variant: 'press',
      },
      {
        text: 'Slowly sweep your fingertips outward along your brow line toward your temples.',
        seconds: 20,
        variant: 'sweep',
      },
      {
        text: 'Lift and repeat from the center of your forehead out to your hairline.',
        seconds: 20,
        variant: 'sweep',
      },
    ],
  },

  {
    id: 'base-skull-press',
    category: 'head',
    name: 'Base-of-skull press',
    blurb: 'Soft fingertip release at the base of the skull to calm screen-neck headaches.',
    visual: 'head-base',
    steps: [
      {
        text: 'Cup the back of your head with your fingertips resting in the soft hollows right under the skull.',
        seconds: 10,
        variant: 'hold',
      },
      {
        text: 'Press gently upward and inward while letting your head rest slightly back into your hands.',
        seconds: 20,
        variant: 'press',
      },
      {
        text: 'Make tiny, slow nods (yes) while keeping that gentle pressure. Stop if anything hurts.',
        seconds: 15,
        variant: 'nod',
      },
    ],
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
]

export function durationOf(exercise) {
  return exercise.steps.reduce((total, step) => total + step.seconds, 0)
}
