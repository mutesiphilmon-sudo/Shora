import type { QuizDifficulty, QuizQuestion, QuizTopic } from './types';

export const QUIZ_TOPICS: {
  id: QuizTopic;
  label: string;
  description: string;
}[] = [
  {
    id: 'all',
    label: 'All Topics Mix',
    description: 'Practice earning, budgeting, saving, and sharing together across Kigali.',
  },
  {
    id: 'earn',
    label: 'Earning & Profit',
    description: 'Master revenue, supply costs, unit costs, and fair customer pricing.',
  },
  {
    id: 'budget',
    label: 'Smart Budgeting',
    description: 'Separate Needs from Wants and compare bundle & transit options.',
  },
  {
    id: 'save',
    label: 'Saving & Shields',
    description: 'Learn compound growth and how rainy-day cushions prevent costly fees.',
  },
  {
    id: 'share',
    label: 'Umuganda Sharing',
    description: 'Balance generous community giving with keeping a smart reserve.',
  },
];

export const QUIZ_DIFFICULTIES: {
  id: QuizDifficulty | 'mixed';
  label: string;
  ageHint: string;
}[] = [
  { id: 'starter', label: 'Starter Explorer', ageHint: 'Ages 6–9 · Clear everyday choices' },
  { id: 'smart-saver', label: 'Smart Saver', ageHint: 'Ages 10–13 · Real RWF math & trade-offs' },
  { id: 'mixed', label: 'Mixed Level', ageHint: 'Warm-up + challenge questions' },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-earn-1',
    topic: 'earn',
    difficulty: 'starter',
    prompt:
      'You sell passionfruit juice at Kimihurura for 8,000 RWF, and your fresh fruit & cups cost 2,500 RWF. What is your actual Profit?',
    options: ['10,500 RWF', '5,500 RWF', '8,000 RWF', '2,500 RWF'],
    correctIndex: 1,
    explanation:
      'Profit = Money Earned (8,000 RWF) minus Supply Costs (2,500 RWF) = 5,500 RWF! Always subtract costs before counting your profit.',
    relatedQuestId: 'lemonade-stand',
  },
  {
    id: 'q-earn-2',
    topic: 'earn',
    difficulty: 'starter',
    prompt:
      'At Kigali Neighbor Chore Sprint, you have 2 Energy Hearts left. Which task earns more RWF per heart?',
    options: [
      'Wash bicycles (2 hearts for 3,000 RWF)',
      'Sort library books (1 heart for 2,000 RWF) + Deliver flyer (1 heart for 2,000 RWF)',
      'Play video games (0 hearts, 0 RWF)',
      'Spend 1,000 RWF on candy first',
    ],
    correctIndex: 1,
    explanation:
      'Two 1-heart chores earn 2,000 + 2,000 = 4,000 RWF for the same 2 hearts—1,000 RWF more than washing bicycles!',
    relatedQuestId: 'chore-sprint',
  },
  {
    id: 'q-earn-3',
    topic: 'earn',
    difficulty: 'smart-saver',
    prompt:
      'In Remera Mandazi Micro-Bakery, buying small packs costs 350 RWF per mandazi, while bulk flour + cooking oil lowers the cost to 180 RWF per mandazi. If you sell 20 mandazi at 400 RWF each, how much extra profit does bulk buying save you?',
    options: ['1,700 RWF', '3,400 RWF', '4,400 RWF', '170 RWF'],
    correctIndex: 1,
    explanation:
      'You save 350 - 180 = 170 RWF on every single mandazi. Across 20 mandazi, 170 × 20 = 3,400 RWF extra profit stays in your jar!',
    relatedQuestId: 'remera-bakery',
  },
  {
    id: 'q-earn-4',
    topic: 'earn',
    difficulty: 'smart-saver',
    prompt:
      'At Inema Young Artisans Stall, rushing craft work gives 2 defective bracelets that customers return, while inspecting quality lets you sell all 10 bracelets in 2-pack bundles for 2,500 RWF per 2 bracelets. What happens when you focus on quality?',
    options: [
      'You earn 12,500 RWF with happy repeat customers',
      'Customers refuse to buy bundles',
      'Quality never affects earnings',
      'You lose money compared to rushing',
    ],
    correctIndex: 0,
    explanation:
      '10 quality bracelets = 5 bundles × 2,500 RWF = 12,500 RWF, zero returns, and happy Kigali visitors who recommend your stall!',
    relatedQuestId: 'inema-art-fair',
  },
  {
    id: 'q-earn-5',
    topic: 'earn',
    difficulty: 'starter',
    prompt:
      'If you charge 5,000 RWF for a single cup of juice on a warm day when neighbors expect 1,000 RWF, what usually happens?',
    options: [
      'Everyone buys two cups',
      'Very few people buy, so your total revenue drops',
      'Fruit supplies become free',
      'Your Save Jar doubles automatically',
    ],
    correctIndex: 1,
    explanation:
      'Pricing too high scares away customers. Smart sellers pick a fair price that covers costs and attracts plenty of buyers.',
    relatedQuestId: 'lemonade-stand',
  },
  {
    id: 'q-budget-1',
    topic: 'budget',
    difficulty: 'starter',
    prompt:
      'You arrive at Kimironko Market with 10,000 RWF. Which item is a true NEED to pack before considering a fun toy?',
    options: [
      'Sparkly neon sunglasses',
      'Fresh beans, greens, and school notebooks',
      'Three extra comic stickers',
      'A giant lollipop',
    ],
    correctIndex: 1,
    explanation:
      'Healthy food and school notebooks are essential Needs! Toys and extra sweets are Wants that only come after Needs fit inside your budget.',
    relatedQuestId: 'market-day',
  },
  {
    id: 'q-budget-2',
    topic: 'budget',
    difficulty: 'starter',
    prompt:
      'You have 6,000 RWF on your Tap&Go bus card for 3 Kigali stops. Which ride choice keeps more RWF for your Savings Goals?',
    options: [
      'Take the direct Kigali Bus (400 RWF per trip)',
      'Take an impulse special ride (2,500 RWF per trip)',
      'Throw away your Tap&Go card',
      'Skip all errands and buy soda',
    ],
    correctIndex: 0,
    explanation:
      'The Kigali Bus costs 400 RWF per trip—leaving 4,800 RWF saved across 3 trips compared to expensive impulse rides!',
    relatedQuestId: 'nyabugogo-bus',
  },
  {
    id: 'q-budget-3',
    topic: 'budget',
    difficulty: 'smart-saver',
    prompt:
      'You have a 12,500 RWF grant to repair the Hillside Craft Kiosk. Timber A costs 4,000 RWF (splits in 2 days), while sturdy Timber B costs 5,500 RWF (lasts all year). Which is the smarter value?',
    options: [
      'Timber A because 4,000 RWF is cheaper today',
      'Timber B because buying flimsy timber twice costs 8,000 RWF total!',
      'Buy neither and spend the grant on ice cream',
      'Timber A and Timber B together for 9,500 RWF',
    ],
    correctIndex: 1,
    explanation:
      'Value means quality plus price! Cheap flimsy timber breaks quickly and costs 8,000 RWF to replace, while sturdy 5,500 RWF timber lasts.',
    relatedQuestId: 'treehouse-repair',
  },
  {
    id: 'q-budget-4',
    topic: 'budget',
    difficulty: 'smart-saver',
    prompt:
      'At Kimironko Market your budget is 10,000 RWF. Your family Needs total 7,500 RWF. Two Wants are on sale: a 2,000 RWF storybook and a 3,500 RWF toy drum. What can you safely buy?',
    options: [
      'All Needs + Toy Drum (11,000 RWF)',
      'All Needs + Storybook (9,500 RWF, keeping 500 RWF saved)',
      'Only the Toy Drum and skip food',
      'Buy both Wants on borrowed credit',
    ],
    correctIndex: 1,
    explanation:
      '7,500 + 2,000 = 9,500 RWF stays safely inside your 10,000 RWF budget and even leaves 500 RWF leftover!',
    relatedQuestId: 'market-day',
  },
  {
    id: 'q-budget-5',
    topic: 'budget',
    difficulty: 'starter',
    prompt: 'What does a written budget help you do before you start shopping?',
    options: [
      'Give every franc a job so you do not run out on Needs',
      'Hide your money under a rock forever',
      'Force you to spend every RWF immediately',
      'Double the price tags at the shop',
    ],
    correctIndex: 0,
    explanation:
      'A budget is a simple plan for your RWF—telling your money where to go instead of wondering where it went!',
    relatedQuestId: 'market-day',
  },
  {
    id: 'q-save-1',
    topic: 'save',
    difficulty: 'starter',
    prompt:
      'When you earn 2,000 RWF from chores, why does Shora suggest putting part in Save, Spend, and Share jars?',
    options: [
      'So you build big future goals, enjoy small today treats, and help Kigali neighbors',
      'Because 3 jars look prettier than 1',
      'So you can never spend money on anything',
      'To lose coins faster',
    ],
    correctIndex: 0,
    explanation:
      'The 3-Jar system balances today, tomorrow, and community—helping you reach big goals without feeling left out today!',
    relatedQuestId: 'compound-sprout',
  },
  {
    id: 'q-save-2',
    topic: 'save',
    difficulty: 'smart-saver',
    prompt:
      'You keep 10,000 RWF in your Shora Save Jar, and it earns +5% weekly interest every new Week. How much interest do you earn at the start of Week 2?',
    options: ['50 RWF', '500 RWF', '1,000 RWF', '5,000 RWF'],
    correctIndex: 1,
    explanation:
      '5% of 10,000 RWF is 10,000 × 0.05 = 500 RWF! And next week you earn 5% on 10,500 RWF—that is compound growth!',
    relatedQuestId: 'compound-sprout',
  },
  {
    id: 'q-save-3',
    topic: 'save',
    difficulty: 'starter',
    prompt:
      'Heavy Kigali rain tears a hole in your craft kiosk umbrella (2,500 RWF repair). How does having an Emergency Shield help?',
    options: [
      'You pay 2,500 RWF right away from savings with zero late fees',
      'You borrow at a +40% fee and owe 3,500 RWF later',
      'You close your stand forever',
      'You ignore the rain',
    ],
    correctIndex: 0,
    explanation:
      'An emergency cushion lets you fix surprises cleanly at normal cost instead of paying expensive +40% borrowing fees!',
    relatedQuestId: 'kigali-rainy-fund',
  },
  {
    id: 'q-save-4',
    topic: 'save',
    difficulty: 'smart-saver',
    prompt:
      'Why does saving 1,500 RWF every week in an Agaseke growth jar beat keeping coins uncounted under a pillow over 12 weeks?',
    options: [
      'Compound match/interest earns bonus RWF on top of previous weeks’ bonuses',
      'Pillows eat RWF notes',
      '12 weeks is shorter than 1 week',
      'There is no difference',
    ],
    correctIndex: 0,
    explanation:
      'Compound growth pays interest not only on your new deposits, but also on the interest you already earned in earlier weeks!',
    relatedQuestId: 'compound-sprout',
  },
  {
    id: 'q-save-5',
    topic: 'save',
    difficulty: 'smart-saver',
    prompt:
      'If a sudden 3,000 RWF repair pops up and borrowing carries a 40% extra fee, how much total does borrowing cost you?',
    options: ['3,400 RWF', '4,200 RWF', '3,040 RWF', '1,200 RWF'],
    correctIndex: 1,
    explanation:
      '40% of 3,000 RWF is 1,200 RWF extra fee, making total cost 3,000 + 1,200 = 4,200 RWF! Savings protects that 1,200 RWF.',
    relatedQuestId: 'kigali-rainy-fund',
  },
  {
    id: 'q-share-1',
    topic: 'share',
    difficulty: 'starter',
    prompt:
      'What makes Kigali’s Umuganda Community Share Circle a smart way to help neighbors?',
    options: [
      'Neighbors pool small Share Jar RWF together to plant trees and add school lamps',
      'One kid gives away every franc and forgets their own needs',
      'Waiting until someone else does everything',
      'Throwing away leftover craft supplies',
    ],
    correctIndex: 0,
    explanation:
      'When everyone contributes a steady amount from their Share Jar, whole neighborhoods become greener, brighter, and stronger!',
    relatedQuestId: 'umuganda-share-circle',
  },
  {
    id: 'q-share-2',
    topic: 'share',
    difficulty: 'smart-saver',
    prompt:
      'You have 6,000 RWF for an Umuganda community project. Why is keeping a 1,500 RWF upkeep reserve wise instead of spending all 6,000 RWF on day one?',
    options: [
      'The reserve pays to water new trees and replace lamp batteries so the project lasts!',
      'Reserves cannot be spent ever',
      'Spending 0 RWF helps more than watering trees',
      'Upkeep never costs anything',
    ],
    correctIndex: 0,
    explanation:
      'Sustainable sharing plans for upkeep! Keeping a 1,500 RWF reserve keeps tree saplings watered and solar lamps shining for months.',
    relatedQuestId: 'umuganda-share-circle',
  },
  {
    id: 'q-share-3',
    topic: 'share',
    difficulty: 'starter',
    prompt:
      'With a 50% Save / 40% Spend / 10% Share ratio, how much goes into your Share Jar when you earn 10,000 RWF?',
    options: ['500 RWF', '1,000 RWF', '4,000 RWF', '5,000 RWF'],
    correctIndex: 1,
    explanation:
      '10% of 10,000 RWF = 1,000 RWF into your Share Jar—while 5,000 RWF builds your Save Jar and 4,000 RWF covers Spend!',
    relatedQuestId: 'umuganda-share-circle',
  },
  {
    id: 'q-share-4',
    topic: 'share',
    difficulty: 'smart-saver',
    prompt:
      'How do Kimihurura Juice Stand and Umuganda Community Circle connect in a thriving neighborhood?',
    options: [
      'Smart business profits feed your Share Jar, and community projects attract friendly neighbors back to local stalls',
      'They cannot connect at all',
      'Businesses never pay for community needs',
      'Sharing removes all profit math',
    ],
    correctIndex: 0,
    explanation:
      'Healthy local businesses and healthy communities lift each other up—profits fund sharing, and vibrant neighborhoods grow customers!',
    relatedQuestId: 'inema-art-fair',
  },
  {
    id: 'q-share-5',
    topic: 'share',
    difficulty: 'starter',
    prompt:
      'If a friend asks you to donate 100% of your Save Jar meant for school books, what is the healthiest answer?',
    options: [
      'Share generously from your Share Jar while keeping your Save Jar goal safe',
      'Empty your Save Jar and skip school supplies',
      'Never share anything ever again',
      'Hide under your desk',
    ],
    correctIndex: 0,
    explanation:
      'Using your dedicated Share Jar lets you help friends joyfully without breaking your important Save Jar commitments!',
    relatedQuestId: 'umuganda-share-circle',
  },
];
