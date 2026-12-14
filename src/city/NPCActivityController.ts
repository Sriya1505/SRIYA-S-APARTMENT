/**
 * Shared reusable NPCActivityController for Pastel Café & Dreamlight Shopping Mall interiors.
 * Reuses Sriya's World NPC characters so there are zero duplicate character systems.
 */

export type InteriorNpcPhase =
  | 'entering'
  | 'walking-to-counter'
  | 'ordering'
  | 'walking-to-seat'
  | 'seated'
  | 'browsing'
  | 'leaving';

export interface InteriorNpcWaypoint {
  x: number;
  y: number;
  phase: InteriorNpcPhase;
  durationSec: number;
  chatLine?: string;
}

export interface InteriorNpcAgent {
  id: string;
  name: string;
  role: string;
  hairColor: string;
  outfitColor: string;
  accentColor: string;
  x: number;
  y: number;
  facingLeft: boolean;
  step: number;
  phase: InteriorNpcPhase;
  chatBubble: string | null;
  seatId?: string;
  waypoints: InteriorNpcWaypoint[];
  waypointIdx: number;
  pauseTimer: number;
  speed: number;
}

export function createCafeNpcAgents(): InteriorNpcAgent[] {
  return [
    {
      id: 'cafe-npc-maya',
      name: 'Maya',
      role: 'Regular Customer',
      hairColor: '#5B3A29',
      outfitColor: '#FF9FCB',
      accentColor: '#FFE6F2',
      x: 720,
      y: 805,
      facingLeft: true,
      step: 0,
      phase: 'walking-to-counter',
      chatBubble: 'Ooh, iced matcha today! 🍵',
      seatId: 'table-left',
      speed: 78,
      waypointIdx: 0,
      pauseTimer: 0,
      waypoints: [
        { x: 460, y: 654, phase: 'ordering', durationSec: 4.5, chatLine: 'One iced matcha latte please! 🍵' },
        { x: 258, y: 744, phase: 'seated', durationSec: 12, chatLine: 'This café smells like warm croissants ♡' },
        { x: 720, y: 816, phase: 'leaving', durationSec: 3, chatLine: 'See you tomorrow, Mia! 👋' },
      ],
    },
    {
      id: 'cafe-npc-arjun',
      name: 'Arjun',
      role: 'Street Photographer',
      hairColor: '#2B2D42',
      outfitColor: '#A8D8FF',
      accentColor: '#EBF6FF',
      x: 1126,
      y: 724,
      facingLeft: false,
      step: 0,
      phase: 'seated',
      chatBubble: 'Editing sakura photos with cold coffee 📸',
      seatId: 'booth-right',
      speed: 72,
      waypointIdx: 1,
      pauseTimer: 6,
      waypoints: [
        { x: 640, y: 654, phase: 'ordering', durationSec: 4, chatLine: 'Cold coffee & a croissant please ☕' },
        { x: 1152, y: 724, phase: 'seated', durationSec: 14, chatLine: 'Love the afternoon light in here ✨' },
        { x: 720, y: 816, phase: 'leaving', durationSec: 3.5, chatLine: 'Time for sunset photos! 🌇' },
      ],
    },
    {
      id: 'cafe-npc-chloe',
      name: 'Chloe',
      role: 'Book Lover',
      hairColor: '#D49B6A',
      outfitColor: '#CDBBFF',
      accentColor: '#F3EBFF',
      x: 520,
      y: 760,
      facingLeft: false,
      step: 0,
      phase: 'walking-to-seat',
      chatBubble: 'Window seat with strawberry cake 🍰',
      seatId: 'window-2',
      speed: 74,
      waypointIdx: 1,
      pauseTimer: 0,
      waypoints: [
        { x: 540, y: 654, phase: 'ordering', durationSec: 4, chatLine: 'Strawberry cheesecake & vanilla latte! 🍰' },
        { x: 1264, y: 662, phase: 'seated', durationSec: 15, chatLine: 'Best reading spot in Blossom City 📖' },
        { x: 720, y: 816, phase: 'leaving', durationSec: 3, chatLine: 'Such a cozy afternoon ♡' },
      ],
    },
  ];
}

export function createMallNpcAgents(): InteriorNpcAgent[] {
  return [
    {
      id: 'mall-npc-riya',
      name: 'Riya',
      role: 'Fashion Shopper',
      hairColor: '#3E2723',
      outfitColor: '#FF9FCB',
      accentColor: '#FFEBF4',
      x: 340,
      y: 710,
      facingLeft: false,
      step: 0,
      phase: 'browsing',
      chatBubble: 'These pastel blazers are adorable! 👗',
      speed: 82,
      waypointIdx: 0,
      pauseTimer: 2,
      waypoints: [
        { x: 250, y: 678, phase: 'browsing', durationSec: 5, chatLine: 'Checking out Pastel Couture Boutique ✨' },
        { x: 545, y: 682, phase: 'browsing', durationSec: 4.5, chatLine: 'Trying on Cloud Step sneakers 👟' },
        { x: 720, y: 748, phase: 'seated', durationSec: 6, chatLine: 'Love the atrium fountain music 🎶' },
        { x: 905, y: 682, phase: 'browsing', durationSec: 5, chatLine: 'New Velvet Glow lip gloss shades! 💄' },
      ],
    },
    {
      id: 'mall-npc-lucas',
      name: 'Lucas',
      role: 'Tech & Book Fan',
      hairColor: '#4A3728',
      outfitColor: '#A8D8FF',
      accentColor: '#D9EEFF',
      x: 1080,
      y: 724,
      facingLeft: true,
      step: 0,
      phase: 'browsing',
      chatBubble: 'Heading up the escalator to DreamTech 💻',
      speed: 76,
      waypointIdx: 0,
      pauseTimer: 1,
      waypoints: [
        { x: 1185, y: 680, phase: 'browsing', durationSec: 4.5, chatLine: 'Picking up snacks at Blossom Fresh 🍓' },
        { x: 720, y: 658, phase: 'browsing', durationSec: 3.5, chatLine: 'Taking the glass elevator upstairs 🛗' },
        { x: 380, y: 748, phase: 'seated', durationSec: 5.5, chatLine: 'Resting on the pastel atrium bench ☕' },
      ],
    },
    {
      id: 'mall-npc-hana',
      name: 'Hana',
      role: 'Décor Enthusiast',
      hairColor: '#2B2233',
      outfitColor: '#B8F0D2',
      accentColor: '#E9FFF4',
      x: 680,
      y: 775,
      facingLeft: false,
      step: 0,
      phase: 'browsing',
      chatBubble: 'Everything in Dreamlight Mall is free! ♡',
      speed: 74,
      waypointIdx: 0,
      pauseTimer: 2.5,
      waypoints: [
        { x: 890, y: 752, phase: 'browsing', durationSec: 5, chatLine: 'Admiring the pastel shop windows 🛍️' },
        { x: 540, y: 752, phase: 'browsing', durationSec: 5, chatLine: 'So many cozy café & home finds ✨' },
        { x: 720, y: 816, phase: 'entering', durationSec: 3, chatLine: 'Welcome to Dreamlight Mall! 🎀' },
      ],
    },
  ];
}

export function stepInteriorNpcAgents(
  agents: InteriorNpcAgent[],
  dt: number,
  elapsedSec: number
): InteriorNpcAgent[] {
  return agents.map((agent, idx) => {
    if (agent.waypoints.length === 0) return agent;
    const target = agent.waypoints[agent.waypointIdx % agent.waypoints.length];
    const dx = target.x - agent.x;
    const dy = target.y - agent.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 10) {
      const nextPause = agent.pauseTimer + dt;
      if (nextPause >= target.durationSec) {
        return {
          ...agent,
          waypointIdx: (agent.waypointIdx + 1) % agent.waypoints.length,
          pauseTimer: 0,
          phase: target.phase === 'leaving' ? 'entering' : 'walking-to-seat',
          chatBubble: target.chatLine ?? null,
        };
      }
      return {
        ...agent,
        pauseTimer: nextPause,
        phase: target.phase,
        chatBubble: target.chatLine ?? agent.chatBubble,
        step: 0,
      };
    }

    const moveStep = Math.min(dist, agent.speed * dt);
    return {
      ...agent,
      x: agent.x + (dx / dist) * moveStep,
      y: agent.y + (dy / dist) * moveStep,
      facingLeft: dx < -1,
      step: Math.floor(elapsedSec * 5 + idx) % 2,
      phase: target.phase === 'ordering' ? 'walking-to-counter' : 'walking-to-seat',
      chatBubble: dist < 130 ? target.chatLine ?? null : null,
    };
  });
}
