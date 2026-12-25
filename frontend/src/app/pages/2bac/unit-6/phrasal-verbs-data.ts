export type Particle = 'UP' | 'OFF' | 'OUT' | 'DOWN' | 'IN';
export type Unit6ActivityId = 'story' | 'trap-detector' | 'tug-of-war';

export interface StoryChoice {
  label: string;
  verb: string;
  particle: Particle;
}

export interface StoryScene {
  id: number;
  imageKey: string;
  imageSrc: string;
  narrative: string;
  choices: [StoryChoice, StoryChoice];
  correctIndex: number;
  feedbackCorrect: string;
  feedbackWrong: string;
  discoveredVerb: string;
  particle: Particle;
}

export const PARTICLES: Particle[] = ['UP', 'OFF', 'OUT', 'DOWN', 'IN'];

export const PARTICLE_BADGE_CLASSES: Record<Particle, string> = {
  UP: 'bg-[#0A6B6B] text-white',
  OFF: 'bg-[#F5A623] text-[#273A36]',
  OUT: 'bg-[#0B3B3B] text-white',
  DOWN: 'bg-[#D9F0EC] text-[#075B5B]',
  IN: 'bg-[#FFF0D1] text-[#805300]',
};

const scene = (number: number): Pick<StoryScene, 'id' | 'imageKey' | 'imageSrc'> => ({
  id: number,
  imageKey: `scene-${number}`,
  imageSrc: `/assets/unit6/phrasal-verbs/story/scene-${number}.jpeg`,
});

export const STORY_SCENES: StoryScene[] = [
  {
    ...scene(1),
    narrative: 'At a kitchen table in Casablanca, Yassir and Salma look at a map and share an idea. They want neighbours to get groceries without adding more traffic. They start out with one simple goal: build an eco-friendly delivery service.',
    choices: [
      { label: 'Come up with a clear plan for one neighbourhood.', verb: 'come up with', particle: 'UP' },
      { label: 'Put off their first test until next year.', verb: 'put off', particle: 'OFF' },
    ],
    correctIndex: 0,
    feedbackCorrect: 'A clear first plan gives their idea a useful starting point.',
    feedbackWrong: 'Waiting makes it harder to learn what local neighbours need.',
    discoveredVerb: 'come up with',
    particle: 'UP',
  },
  {
    ...scene(2),
    narrative: 'The first order arrives from a small shop. Salma puts together a reusable package, but they run out of boxes. A neighbour lends them a basket so the first customer can still get the order.',
    choices: [
      { label: 'Carry out the delivery and return the basket.', verb: 'carry out', particle: 'OUT' },
      { label: 'Turn down the order and leave it at the shop.', verb: 'turn down', particle: 'DOWN' },
    ],
    correctIndex: 0,
    feedbackCorrect: 'They complete the delivery and return the borrowed basket.',
    feedbackWrong: 'A reusable basket solves the shortage without rejecting the customer.',
    discoveredVerb: 'carry out',
    particle: 'OUT',
  },
  {
    ...scene(3),
    narrative: 'On a busy street, Yassir loses the phone signal and cannot see the map. He comes across a street sign near the market. Salma stays calm while he checks the road names.',
    choices: [
      { label: 'Figure out the route from the street signs.', verb: 'figure out', particle: 'OUT' },
      { label: 'Give up and put off every delivery.', verb: 'give up', particle: 'UP' },
    ],
    correctIndex: 0,
    feedbackCorrect: 'Street signs help them solve the route problem.',
    feedbackWrong: 'One phone problem does not mean the whole service has to stop.',
    discoveredVerb: 'figure out',
    particle: 'OUT',
  },
  {
    ...scene(4),
    narrative: 'A shop owner lends them a whiteboard. Yassir and Salma put together a backup map and set up a simple order list. The plan helps them get through a busy afternoon and keep up with new requests.',
    choices: [
      { label: 'Keep up with orders by sharing a clear schedule.', verb: 'keep up with', particle: 'UP' },
      { label: 'Put off each update until the work is finished.', verb: 'put off', particle: 'OFF' },
    ],
    correctIndex: 0,
    feedbackCorrect: 'A shared schedule helps them respond to each new order.',
    feedbackWrong: 'Delaying updates can make a busy delivery list harder to manage.',
    discoveredVerb: 'keep up with',
    particle: 'UP',
  },
  {
    ...scene(5),
    narrative: 'The service opens beside a friendly storefront, and local shops share the news. The small project begins to take off. Yassir and Salma look forward to meeting more neighbours and growing their green delivery team.',
    choices: [
      { label: 'Take off by keeping each delivery reliable.', verb: 'take off', particle: 'OFF' },
      { label: 'Run out of ideas and stop serving the neighbourhood.', verb: 'run out of', particle: 'OUT' },
    ],
    correctIndex: 0,
    feedbackCorrect: 'Reliable deliveries help the new service grow.',
    feedbackWrong: 'The team has a working plan and a neighbourhood ready to support it.',
    discoveredVerb: 'take off',
    particle: 'OFF',
  },
];

export interface TrapItem {
  id: string;
  beforeError: string;
  errorSpan: string;
  afterError: string;
  options: [string, string];
  correctIndex: number;
  canonical: string;
  explanation: string;
}

export const TRAP_ITEMS: TrapItem[] = [
  { id: 'pronoun-order', beforeError: 'When they received the offer, Yassir ', errorSpan: 'turned down it', afterError: '.', options: ['turned it down', 'turned down it'], correctIndex: 0, canonical: 'When they received the offer, Yassir turned it down.', explanation: 'With a separable phrasal verb, an object pronoun goes between the verb and particle.' },
  { id: 'gerund-after-to', beforeError: 'Salma is looking forward to ', errorSpan: 'meet', afterError: ' the first customers.', options: ['meeting', 'meet'], correctIndex: 0, canonical: 'Salma is looking forward to meeting the first customers.', explanation: 'Here “to” is a preposition, so it is followed by a noun or an -ing form.' },
  { id: 'past-participle', beforeError: 'The first order was ', errorSpan: 'took', afterError: ' to the shop by bike.', options: ['taken', 'took'], correctIndex: 0, canonical: 'The first order was taken to the shop by bike.', explanation: 'A passive verb uses be + the past participle: take → taken.' },
  { id: 'did-base-verb', beforeError: 'Yassir did not ', errorSpan: 'went', afterError: ' home before the last delivery.', options: ['go', 'went'], correctIndex: 0, canonical: 'Yassir did not go home before the last delivery.', explanation: 'After did not, use the base verb: go.' },
  { id: 'particle-meaning', beforeError: 'Even with rain in the forecast, they decided not to ', errorSpan: 'put out', afterError: ' the launch.', options: ['put off', 'put out'], correctIndex: 0, canonical: 'Even with rain in the forecast, they decided not to put off the launch.', explanation: 'Put off means postpone. Put out usually means extinguish or cause trouble.' },
];

export interface TugPrompt {
  baseVerb: string;
  contextClue: string;
  correctParticle: Particle;
  distractors: Particle[];
}

const tug = (baseVerb: string, contextClue: string, correctParticle: Particle): TugPrompt => ({
  baseVerb,
  contextClue,
  correctParticle,
  distractors: PARTICLES.filter((particle) => particle !== correctParticle),
});

export const TUG_PROMPTS: TugPrompt[] = [
  tug('set', 'create a new service', 'UP'),
  tug('start', 'begin a new chapter', 'OUT'),
  tug('come', 'think of a useful idea', 'UP'),
  tug('carry', 'put a plan into action', 'OUT'),
  tug('give', 'stop trying', 'UP'),
  tug('turn', 'refuse an offer', 'DOWN'),
  tug('put', 'postpone a meeting', 'OFF'),
  tug('figure', 'solve a route problem', 'OUT'),
  tug('take', 'become popular or successful', 'OFF'),
  tug('run', 'use all of the boxes', 'OUT'),
  tug('keep', 'stay at the same pace as demand', 'UP'),
  tug('check', 'register when you arrive at a hotel', 'IN'),
  tug('join', 'take part in an activity', 'IN'),
  tug('break', 'overcome a barrier', 'DOWN'),
  tug('calm', 'become less worried', 'DOWN'),
  tug('close', 'stop a business from operating permanently', 'DOWN'),
  tug('hand', 'give your completed assignment to a teacher', 'IN'),
  tug('set', 'make an alarm begin to ring', 'OFF'),
  tug('cut', 'stop the supply of electricity', 'OFF'),
  tug('work', 'find the answer to a problem', 'OUT'),
];
