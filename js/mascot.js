(function (global) {
  'use strict';

  const CC = (global.ChessCritter = global.ChessCritter || {});

  function resolveVisualTier(tier) {
    if (CC.getTierConfig && CC.TIERS && tier >= 1 && tier <= CC.TIERS.length) {
      const cfg = CC.getTierConfig(tier);
      if (cfg && cfg.visualTier) return Math.max(1, Math.min(6, cfg.visualTier));
    }
    return Math.max(1, Math.min(6, tier || 1));
  }

  function renderMascotSvg(tier, mood) {
    const t = resolveVisualTier(tier);
    const m = mood || 'idle';

    // Aura & Tier Backdrop Decor
    let backdropDecor = '';
    if (t === 4) {
      backdropDecor = `
        <g class="pippin-decor">
          <circle cx="24" cy="36" r="2.5" fill="#c7d2fe" opacity="0.85"/>
          <circle cx="136" cy="40" r="2.2" fill="#c7d2fe" opacity="0.75"/>
          <circle cx="140" cy="112" r="3" fill="#818cf8" opacity="0.65"/>
        </g>
      `;
    } else if (t === 5) {
      backdropDecor = `
        <g class="pippin-decor">
          <path d="M22 36l3-7 3 7-7-4h8z" fill="#fbbf24" opacity="0.9"/>
          <path d="M132 32l3-7 3 7-7-4h8z" fill="#fbbf24" opacity="0.9"/>
          <circle class="pippin-ring-spin" cx="80" cy="80" r="68" fill="none" stroke="#f59e0b" stroke-width="1.8" stroke-dasharray="6 5" opacity="0.6"/>
        </g>
      `;
    } else if (t === 6) {
      backdropDecor = `
        <g class="pippin-decor">
          <circle class="pippin-ring-spin" cx="80" cy="80" r="71" fill="none" stroke="#e879f9" stroke-width="2" stroke-dasharray="10 6" opacity="0.78"/>
          <circle class="pippin-ring-spin-rev" cx="80" cy="80" r="62" fill="none" stroke="#fbbf24" stroke-width="1.6" stroke-dasharray="4 6" opacity="0.85"/>
          <path d="M18 42l4-8 4 8-8-4h8zM134 38l4-8 4 8-8-4h8zM24 126l3-6 3 6-6-3h6zM132 124l3-6 3 6-6-3h6z" fill="#fde047"/>
        </g>
      `;
    }

    // Fluffy striped red panda tail behind body (animated swish!)
    const tail = `
      <g class="pippin-tail">
        <path d="M110 124c22-4 32-24 24-39-7-12-23-7-28 9" fill="#c94f26" stroke="#3c1f14" stroke-width="3" stroke-linejoin="round"/>
        <path d="M123 95c6 3 9 8 8 14" stroke="#f6d6b0" stroke-width="5.5" stroke-linecap="round" fill="none"/>
        <path d="M117 110c6 2 8 6 7 11" stroke="#3c1f14" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      </g>
    `;

    // Body / Outfit by Tier
    let outfit = '';
    if (t === 1) {
      outfit = `
        <path d="M44 136c4-22 16-32 36-32s32 10 36 32H44z" fill="#93c5fd" stroke="#3c1f14" stroke-width="3"/>
        <circle cx="62" cy="122" r="3" fill="#eff6ff"/><circle cx="80" cy="128" r="3" fill="#eff6ff"/><circle cx="97" cy="121" r="3" fill="#eff6ff"/>
        <path d="M52 108c10 7 46 7 56 0l-5 12c-12 6-34 6-46 0l-5-12z" fill="#fca5a5" stroke="#3c1f14" stroke-width="2.5"/>
      `;
    } else if (t === 2) {
      outfit = `
        <path d="M44 136c4-22 16-32 36-32s32 10 36 32H44z" fill="#34d399" stroke="#1f2937" stroke-width="3"/>
        <path d="M68 108l12 10 12-10v28H68v-28z" fill="#fef3c7" stroke="#1f2937" stroke-width="2"/>
        <polygon points="80,113 67,106 67,120" fill="#ef4444" stroke="#1f2937" stroke-width="2"/>
        <polygon points="80,113 93,106 93,120" fill="#ef4444" stroke="#1f2937" stroke-width="2"/>
        <circle cx="80" cy="113" r="3.2" fill="#fbbf24" stroke="#1f2937" stroke-width="1.5"/>
      `;
    } else if (t === 3) {
      outfit = `
        <path d="M43 136c4-22 16-32 37-32s33 10 37 32H43z" fill="#92400e" stroke="#2d1a10" stroke-width="3"/>
        <path d="M66 105l14 20 14-20z" fill="#fffbeb" stroke="#2d1a10" stroke-width="2"/>
        <path d="M76 112h8l-2 16h-4z" fill="#d97706"/>
      `;
    } else if (t === 4) {
      outfit = `
        <path d="M35 138c5-28 19-36 45-36s40 8 45 36H35z" fill="#3730a3" stroke="#1e1b4b" stroke-width="3"/>
        <path d="M56 105c9 8 39 8 48 0l-6 31H62l-6-31z" fill="#4f46e5" stroke="#1e1b4b" stroke-width="2"/>
        <circle cx="60" cy="110" r="4.5" fill="#fbbf24" stroke="#1e1b4b" stroke-width="1.8"/>
        <circle cx="100" cy="110" r="4.5" fill="#fbbf24" stroke="#1e1b4b" stroke-width="1.8"/>
        <path d="M64 111c10 5 22 5 32 0" stroke="#fbbf24" stroke-width="2.5" fill="none"/>
      `;
    } else if (t === 5) {
      outfit = `
        <path d="M34 138c5-28 20-36 46-36s41 8 46 36H34z" fill="#7f1d1d" stroke="#2a0a0a" stroke-width="3"/>
        <path d="M55 104h50l-6 34H61l-6-34z" fill="#18181b" stroke="#f59e0b" stroke-width="2.4"/>
        <path d="M72 108l8 10 8-10 4 28H68l4-28z" fill="#f59e0b" opacity="0.9"/>
      `;
    } else {
      outfit = `
        <path d="M32 139c6-29 21-37 48-37s42 8 48 37H32z" fill="#4c1d95" stroke="#1e1b4b" stroke-width="3"/>
        <path d="M52 105c12 10 44 10 56 0l-8 34H60l-8-34z" fill="#312e81" stroke="#f4b942" stroke-width="2.4"/>
        <circle cx="80" cy="121" r="6" fill="#38bdf8" stroke="#f4b942" stroke-width="2"/>
        <circle cx="67" cy="127" r="2" fill="#fde047"/>
        <circle cx="93" cy="127" r="2" fill="#fde047"/>
      `;
    }

    // Animated Ears & Head Base
    const earsAndHeadBase = `
      <g class="pippin-ear-l">
        <path d="M40 54c-10-16-6-32 8-30 9 1 16 11 17 20" fill="#d95b2b" stroke="#3c1f14" stroke-width="3" stroke-linejoin="round"/>
        <path d="M44 48c-5-9-3-18 5-17 5 1 9 6 10 12" fill="#fdf1e2"/>
      </g>
      <g class="pippin-ear-r">
        <path d="M120 54c10-16 6-32-8-30-9 1-16 11-17 20" fill="#d95b2b" stroke="#3c1f14" stroke-width="3" stroke-linejoin="round"/>
        <path d="M116 48c5-9 3-18-5-17-5 1-9 6-10 12" fill="#fdf1e2"/>
      </g>
      <ellipse cx="80" cy="74" rx="39" ry="34" fill="#d95b2b" stroke="#3c1f14" stroke-width="3"/>
      <ellipse cx="62" cy="60" rx="8" ry="4.5" transform="rotate(-14 62 60)" fill="#fff6eb"/>
      <ellipse cx="98" cy="60" rx="8" ry="4.5" transform="rotate(14 98 60)" fill="#fff6eb"/>
      <path d="M54 76c2 8 6 14 11 16" stroke="#472115" stroke-width="7" stroke-linecap="round" opacity="0.8"/>
      <path d="M106 76c-2 8-6 14-11 16" stroke="#472115" stroke-width="7" stroke-linecap="round" opacity="0.8"/>
      <ellipse cx="52" cy="83" rx="11" ry="8" fill="#fff6eb"/>
      <ellipse cx="108" cy="83" rx="11" ry="8" fill="#fff6eb"/>
      <ellipse cx="80" cy="85" rx="15" ry="12" fill="#fff6eb"/>
      <ellipse cx="50" cy="84" rx="5.5" ry="3.2" fill="#fb7185" opacity="0.55"/>
      <ellipse cx="110" cy="84" rx="5.5" ry="3.2" fill="#fb7185" opacity="0.55"/>
    `;

    // Facial expressions by mood
    let eyes = '';
    let mouth = '';
    let moodFx = '';

    if (m === 'thinking') {
      eyes = `
        <g class="pippin-eyes-glance">
          <circle cx="64" cy="70" r="5" fill="#1e1512"/>
          <circle cx="66.5" cy="68" r="1.8" fill="#ffffff"/>
          <circle cx="96" cy="70" r="5" fill="#1e1512"/>
          <circle cx="98.5" cy="68" r="1.8" fill="#ffffff"/>
        </g>
        <path d="M56 62l12 2M92 64l12-4" stroke="#3c1f14" stroke-width="2.4" stroke-linecap="round"/>
      `;
      mouth = `<path d="M76 90h8" stroke="#3c1f14" stroke-width="2.6" stroke-linecap="round"/>`;
      moodFx = `<g class="pippin-float-prop"><circle cx="122" cy="40" r="3" fill="#93c5fd"/><circle cx="130" cy="30" r="4.5" fill="#93c5fd"/></g>`;
    } else if (m === 'shocked' || m === 'defeat') {
      eyes = `
        <circle cx="64" cy="70" r="6" fill="#ffffff" stroke="#1e1512" stroke-width="2.2"/>
        <circle cx="64" cy="70" r="2.4" fill="#1e1512"/>
        <circle cx="96" cy="70" r="6" fill="#ffffff" stroke="#1e1512" stroke-width="2.2"/>
        <circle cx="96" cy="70" r="2.4" fill="#1e1512"/>
      `;
      mouth = `<ellipse cx="80" cy="91" rx="4.5" ry="5" fill="#3c1f14"/>`;
      moodFx = `<path class="pippin-sweat" d="M119 52c3 5 3 9 0 11-3-2-3-6 0-11z" fill="#60a5fa"/>`;
    } else if (m === 'smug' || m === 'victory') {
      eyes = `
        <path d="M58 70c3-4 9-4 12 0" stroke="#1e1512" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        <path d="M90 70c3-4 9-4 12 0" stroke="#1e1512" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      `;
      mouth = `<path d="M72 88c5 5 11 5 16-1" stroke="#3c1f14" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
      if (m === 'victory') {
        moodFx = `<g class="pippin-float-prop"><path d="M28 50l3-7 3 7-7-4h8zM128 52l3-7 3 7-7-4h8z" fill="#fbbf24"/></g>`;
      }
    } else if (m === 'sweating') {
      eyes = `
        <circle cx="64" cy="70" r="5" fill="#1e1512"/>
        <circle cx="63" cy="68.5" r="1.8" fill="#ffffff"/>
        <circle cx="96" cy="70" r="5" fill="#1e1512"/>
        <circle cx="95" cy="68.5" r="1.8" fill="#ffffff"/>
        <path d="M57 63l12 4M91 67l12-4" stroke="#3c1f14" stroke-width="2.2" stroke-linecap="round"/>
      `;
      mouth = `<path d="M73 91c3-2 11-2 14 0" stroke="#3c1f14" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
      moodFx = `<path class="pippin-sweat" d="M118 55c3 5 3 9 0 11-3-2-3-6 0-11z" fill="#38bdf8"/>`;
    } else {
      eyes = `
        <g class="pippin-eyes-blink">
          <circle cx="64" cy="70" r="5.3" fill="#1e1512"/>
          <circle cx="65.8" cy="68" r="2" fill="#ffffff"/>
          <circle cx="96" cy="70" r="5.3" fill="#1e1512"/>
          <circle cx="97.8" cy="68" r="2" fill="#ffffff"/>
        </g>
      `;
      mouth = `<path d="M73 88c2.5 3.5 5 3.5 7 0 2 3.5 4.5 3.5 7 0" stroke="#3c1f14" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
      if (t >= 5 && m !== 'defeat') {
        eyes += `<circle cx="64" cy="70" r="2" fill="#fde047" opacity="0.45"/><circle cx="96" cy="70" r="2" fill="#fde047" opacity="0.45"/>`;
      }
    }

    const nose = `<ellipse cx="80" cy="82" rx="5.2" ry="3.8" fill="#2c1710"/>`;

    let headgear = '';
    let handProp = '';
    if (t === 1) {
      headgear = `
        <path d="M56 43c8-16 32-20 47-5l-4 8c-14-4-29-4-43 1v-4z" fill="#93c5fd" stroke="#3c1f14" stroke-width="2.4"/>
        <circle cx="105" cy="39" r="5.5" fill="#fff7ed" stroke="#3c1f14" stroke-width="2"/>
      `;
    } else if (t === 2) {
      headgear = `
        <path d="M53 45c7-12 47-12 54 0l-54 2z" fill="#059669" stroke="#1f2937" stroke-width="2.4"/>
        <path d="M53 46c15 3 39 3 54 0" stroke="#fbbf24" stroke-width="3" fill="none"/>
      `;
      handProp = `
        <g class="pippin-float-prop" transform="translate(18, 92)">
          <circle cx="16" cy="16" r="10" fill="rgba(186,230,253,0.72)" stroke="#374151" stroke-width="3"/>
          <path d="M23 23l10 10" stroke="#78350f" stroke-width="4" stroke-linecap="round"/>
        </g>
      `;
    } else if (t === 3) {
      headgear = `
        <circle cx="64" cy="70" r="10" fill="none" stroke="#d97706" stroke-width="2.3"/>
        <circle cx="96" cy="70" r="10" fill="none" stroke="#d97706" stroke-width="2.3"/>
        <path d="M74 70h12" stroke="#d97706" stroke-width="2.3"/>
      `;
    } else if (t === 4) {
      headgear = `
        <circle cx="96" cy="70" r="10.5" fill="rgba(199,210,254,0.18)" stroke="#fbbf24" stroke-width="2.4"/>
        <path d="M106 72c4 10 2 20-2 27" stroke="#fbbf24" stroke-width="1.6" fill="none" stroke-dasharray="2 2"/>
      `;
      handProp = `
        <g class="pippin-float-prop" transform="translate(16, 46)">
          <circle cx="10" cy="8" r="4" fill="#c7d2fe" stroke="#1e1b4b" stroke-width="1.5"/>
          <path d="M5 20h10l-2-8H7l-2 8z" fill="#c7d2fe" stroke="#1e1b4b" stroke-width="1.5"/>
        </g>
      `;
    } else if (t === 5) {
      headgear = `
        <path d="M55 42l6-17 11 10 8-14 8 14 11-10 6 17H55z" fill="#fbbf24" stroke="#451a03" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="80" cy="34" r="3" fill="#ef4444"/>
        <circle cx="65" cy="36" r="2.2" fill="#3b82f6"/>
        <circle cx="95" cy="36" r="2.2" fill="#10b981"/>
      `;
    } else {
      headgear = `
        <path d="M53 41l6-19 12 12 9-16 9 16 12-12 6 19H53z" fill="#fde047" stroke="#312e81" stroke-width="2.3" stroke-linejoin="round"/>
        <circle cx="80" cy="33" r="3.6" fill="#c084fc" stroke="#312e81" stroke-width="1.3"/>
      `;
      handProp = `
        <g class="pippin-float-prop" transform="translate(13, 94)">
          <circle cx="15" cy="15" r="11" fill="#a855f7" stroke="#fde047" stroke-width="2.2"/>
          <circle cx="12" cy="12" r="3.5" fill="#f5d0fe" opacity="0.85"/>
        </g>
      `;
    }

    const paws = `
      <ellipse class="pippin-paw-l" cx="52" cy="126" rx="9" ry="7" fill="#5c2c1d" stroke="#3c1f14" stroke-width="2.2"/>
      <ellipse class="pippin-paw-r" cx="108" cy="126" rx="9" ry="7" fill="#5c2c1d" stroke="#3c1f14" stroke-width="2.2"/>
    `;

    return `<svg class="pippin-svg" viewBox="0 0 160 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      ${backdropDecor}
      ${tail}
      <g class="pippin-torso">
        ${outfit}
        ${paws}
      </g>
      <g class="pippin-head">
        ${earsAndHeadBase}
        ${eyes}
        ${nose}
        ${mouth}
        ${headgear}
      </g>
      ${handProp}
      ${moodFx}
    </svg>`;
  }

  const QUIPS = {
    start: {
      1: [
        "Yaaawn! I only woke up from my bamboo nap five minutes ago. Let's play!",
        "Ooh, shiny pieces! Don't mind me if I just push things at random... mostly!",
        "Hi friend! I promise not to hide your pawns in my fluffy tail!",
        "My lucky acorn says I'm gonna make at least TWO clever moves today!"
      ],
      2: [
        "I brought my magnifying glass! Let's see what sneaky tricks you try today!",
        "Ooh, I practiced two whole moves ahead for this match! Ready?",
        "Watch out—I just had a snack, so my whiskers are extra wiggly!",
        "Detective Pippin is on the case! No unguarded pawn escapes my sight!"
      ],
      3: [
        "Polished my glasses and counted all the squares! Prepare to get bamboozled!",
        "Hope you brought snacks, because I'm munching any piece you leave unguarded!",
        "My tea is warm and my tactics are lukewarm-to-spicy! Your move!",
        "Let's see if your opening passes Pippin's official snack-inspector quiz!"
      ],
      4: [
        "Captain Pippin reporting for duty! Let's see how you handle a real tactician!",
        "My compass points straight toward your king's cozy little castle!",
        "Every square is a puzzle, and my tiny paws love puzzles!",
        "Velvet cape strapped on, monocle gleaming—show me your sharpest opening!"
      ],
      5: [
        "The crown stays straight! Think carefully before crossing my pawns!",
        "Grandmaster Pippin awaits! Give me your sharpest tactics!",
        "My eyes see forks, pins, and skewers everywhere. Try to surprise me!",
        "Polite paws, ruthless geometry. May the fluffiest tactician win!"
      ],
      6: [
        "Cosmic power at maximum fluff! Every branch of the game tree sparkles before me!",
        "You've beaten me enough to awaken Apex Fluffball mode. Good luck, challenger!",
        "The stars whispered your opening move already. Show me your best!",
        "Celestial whiskers engaged! Even my tail is calculating variations!"
      ]
    },
    start_variant: {
      peasants: [
        "Whoa, why are there SO many angry little peasants?! Good thing my ponies love jumping!",
        "Eight pawns against four bouncy knights? This is gonna be a wild rodeo!"
      ],
      capablanca: [
        "A 10x8 board with Archbishops and Chancellors? More room for my tail to swish!",
        "Ten files?! Good thing my paws can reach all the way from a to j!"
      ],
      fairy_menagerie: [
        "Amazons, Nightriders, and Grasshoppers?! Boing! This board is wonderfully bonkers!",
        "Careful! Berolina pawns walk sideways-forward and bite straight ahead!"
      ],
      tamerlane: [
        "Welcome to Tamerlane's 11x10 grand arena! Mind the Citadels and my long-necked Giraffes!",
        "Remember: stalemate wins here, and the Citadels are secret escape hatches!"
      ],
      arimaa: [
        "Four steps a turn! Watch your rabbits—my Elephant is ready to do some polite shoving!",
        "Remember the four red trap squares! Nobody goes there without a buddy!"
      ],
      koth: [
        "Race to the middle! Last critter standing on the hill gets the golden acorn!",
        "King of the Hill! Forget the corners—the center four squares are pure gold!"
      ],
      atomic: [
        "Careful—every capture goes KABOOM! Keep your king out of the splash zone!",
        "Fireworks mode! Kings can stand right next to each other without checking!"
      ],
      chess960: [
        "Everything's scrambled! Even I don't know where my rooks went!",
        "Chess960! No memorizing dusty opening books—pure critter improvisation!"
      ]
    },
    boop: [
      "Hey! No booping the strategist's nose during calculation time!",
      "Boop?! That's +50% extra sass power on my next move!",
      "Squeak! My whiskers are ticklish! Stop trying to distract me!",
      "Hehe, okay, that was a good boop. Still gonna fork your knights though!",
      "Bloop! Boop accepted! Now watch this sneaky move!",
      "Excuse me! Nose boops are strictly regulated by the International Critter Federation!",
      "Aw, gentle boop! Wait—are you trying to bribe me with cuteness?!",
      "Boop detected! Initiating emergency fluffy tail wiggle!",
      "Hey, watch the nose! That's my tactical radar dish!"
    ],
    ai_capture: [
      "Yoink! Adding that shiny piece to my cozy pillow fort!",
      "Nom nom nom! Tastes like victory and cinnamon toast!",
      "Did you leave that piece out for me? How thoughtful of you!",
      "Scooped! My paws are faster than a squirrel on espresso!",
      "Ooh, free snack! Thank you kindly!",
      "Snatched! Don't worry, I'll take very good care of it in my trophy basket!",
      "Chomp! One less troublemaker hopping around my board!",
      "Mine now! Finders keepers, checkers weepers!",
      "Hehe, I couldn't resist—it was just sitting there waving at my paws!"
    ],
    player_capture: [
      "Hey!! That was my favorite piece! Give it back!",
      "Ouch! Okay, rude! I was using that square for napping!",
      "Wait a second... did I leave that hanging?! Blame my fluffy tail!",
      "Gasp! You ruffled my whiskers! Now I'm getting serious!",
      "Well played! Though I totally meant to sacrifice that... maybe!",
      "Ack! My poor buddy got bonked off the board! Time for a comeback!",
      "Hey, no nibbling my army! That's MY job!",
      "Whoopsie! Did my paw slip, or are you actually a mind-reader?!",
      "Squeak! Okay, note to self: guard that square next time!"
    ],
    check: [
      "Knock knock! Who's there? CHECK! Better move your royal fluff!",
      "Peekaboo! My piece says hello to your King!",
      "Excuse me, your Majesty—this square seems a little too cozy for you!",
      "Ring-a-ding! Alarm bells in the royal palace!",
      "Tag, your King is it! Time to scoot!",
      "Boop the King! Just a friendly warning from my scouting party!",
      "Watch your royal toes! Check!",
      "Hello from across the board! Your Majesty might want an umbrella!"
    ],
    player_check: [
      "Yikes! Who invited you into my royal bedroom?!",
      "Whoa, personal space please! My king needs breathing room!",
      "Eek! Okay, calm paws, calm paws... I see an escape!",
      "Hey! My King was busy having tea! Out you go!",
      "Gasp! A surprise check?! My ears just stood straight up!",
      "Whoa there! Back up a little, my crown almost fell off!"
    ],
    promotion: [
      "Ta-da! That little pawn ate its veggies and evolved!",
      "Look at my tiny pawn all grown up! So proud!",
      "Sparkle transformation complete! Fear the promoted fluff!",
      "Level up on the 8th rank! Who's small now?!"
    ],
    player_promotion: [
      "WHOA! How did your little pawn sneak all the way across the board?!",
      "Uh oh, somebody ate their spinach and turned into a monster!",
      "Hey, no fair growing huge right in front of my King!"
    ],
    boom: [
      "KABOOM!! Did my piece just vaporize the whole neighborhood?!",
      "Whoopsie-daisy! Fireworks on the chessboard! Hope your eyebrows are okay!",
      "BOOM! That square just turned into confetti!",
      "Spicy capture! Everybody in a 3x3 radius just went poof!"
    ],
    push_pull: [
      "Excuse me, coming through! Polite paw shoves only!",
      "Yoink-and-pull! My critters are extra stubborn today!",
      "Beep-beep! Heavy animal traffic coming down the lane!",
      "Shove! Personal space bubble expanded by one square!"
    ],
    trap: [
      "Boing! Somebody forgot to bring a buddy to the trap square!",
      "Whoops! Into the bushes that critter goes!",
      "Trap sprung! Always hold paws near c3, f3, c6, and f6!",
      "Down the rabbit hole! Better keep a friend next door next time!"
    ],
    player_castle: [
      "Ooh, building a cozy blanket fort for your King? Clever!",
      "Castling! Two pieces moving in one turn still looks like magic to me!",
      "Smart! Tuck that monarch safely behind the pawn wall!"
    ],
    ai_castle: [
      "Safely tucked into my royal treehouse! Now try catching me!",
      "Castling complete! Doors locked, snacks secured!",
      "Time for my King to take a cozy nap behind the Rook!"
    ],
    player_knight: [
      "Boing goes your horsey! Careful where those hooves land!",
      "Ah, the sneaky L-jump! My favorite shape after cinnamon rolls!",
      "Hop-skip-jump! Watch out for sneaky forks!"
    ],
    player_fairy: [
      "Whoa! Look at that fancy fairy piece glide! Show-off!",
      "Wait—I had to check my rulebook for that square! Nice move!",
      "Boing! Fairy chess pieces move like they drank three cups of berry juice!",
      "Ooh, exotic geometry! My whiskers are tingling trying to keep up!"
    ],
    ai_fairy: [
      "Behold the wacky geometry of ancient fairy beasts!",
      "Swish! Bet you didn't expect THAT angle!",
      "Hop, turn, or zoom—my weird little beasties love this board!",
      "Long necks, bouncy hops, and diagonal puzzles—this variant rocks!"
    ],
    player_quiet: [
      "Hmm, interesting! Let me squint at that square for a second...",
      "Ooh, sneaky! My left whisker just twitched!",
      "Tip-toe goes your piece! What are you plotting over there?",
      "Nice, steady move! Wait till you see my totally-planned response!",
      "Aha! I see what you're up to... or DO I?!",
      "Ooh, grabbing space! Two can play at that game!",
      "Wait a second—is that a trap or just a friendly stroll?",
      "Not bad! My tiny paws are already cooking up a counter-plan!",
      "Ooh, fancy footwork! Watch how I answer this!",
      "Let's see... if you go there, then my fluffiness goes HERE!",
      "Careful! You're getting awfully close to my favorite squares!",
      "Plotting something big? My detective ears are listening!",
      "Every quiet move is just the calm before the pawsome storm!",
      "Hmm, solid! You're definitely making my brain gears spin!"
    ],
    player_blunder_hint: [
      "Wait a second... did you mean to leave that square wide open?!",
      "Ooh! My snack radar just went ding-ding-ding!",
      "Hold everything—my paws see a shiny opportunity right now!"
    ],
    ai_quiet: {
      low: [
        "Eeny, meeny, miny... THIS square looks super comfy!",
        "Bloop! Just scooting my piece over here for moral support!",
        "Don't look at the left side of the board! Wait, don't look at the right either!",
        "Ta-da! Is it brilliant? Maybe! Is it cute? Definitely!",
        "Just tidying up my side of the board like a polite red panda!",
        "Ooh, this square matches my fur nicely! I'll park right here!",
        "No peaking at my secret master plan! Mostly because I just made it up!",
        "Wiggle-wiggle! Slow and steady wins the cinnamon bun!"
      ],
      mid: [
        "Calculated! Well, mostly calculated—30% vibes, 70% math!",
        "Bet you didn't spot THAT little square!",
        "Slowly tightening my cozy little trap... just wait!",
        "That square looked lonely, so I brought it a friend!",
        "Centralization! Wait—did I pronounce that right? Either way, boom!",
        "Developing my squad! Everybody out of bed, it's tactic o'clock!",
        "Careful now—every square I touch gets 10% sparklier and 20% trickier!",
        "Just setting up a polite little puzzle for your next turn!"
      ],
      high: [
        "Every pawn is a future hero. Respect the geometry!",
        "The board whispers secrets, and my whiskers heard every single one!",
        "Checkmate isn't here yet... but its shadow just waved hello!",
        "Precision paws! Defend carefully, challenger!",
        "My search tree says this square squeezes your position like a plushie!",
        "Quiet moves can bite harder than loud checks. Watch closely!",
        "Tempo, space, and pure fluff—your turn to solve this riddle!",
        "Every piece working in harmony! Try untangling that knot!"
      ]
    },
    ai_winning: [
      "Look at my shiny advantage! Who's the fluffy genius now?!",
      "My paws are practically doing a victory waltz already!",
      "Up ahead and feeling breezy! Got any miracle tricks left?",
      "Snack stash is overflowing today! Keep your chin up though!"
    ],
    ai_losing: [
      "Okay, okay, you're ahead... BUT I have a secret comeback plan! Probably!",
      "Sweating through my fur right now! Wait till I find a sneaky trick!",
      "You're playing tough! Don't celebrate until the last pawn drops!",
      "Uh oh, down on material... good thing critters never give up!"
    ],
    arimaa_step: [
      "Step one! Where should my paws go next?",
      "Tip-toe across the Arimaa meadow! Mind those trap squares!",
      "Three more steps in the tank—time to get creative!",
      "Careful positioning! Remember who freezes whom!"
    ],
    arimaa_turn: [
      "Hup, two, three, four! Look at my critters hustle!",
      "Shuffled the squad! Your turn to puzzle out the traps!",
      "My rabbits are eyeing the finish line from over here!",
      "Four steps spent wisely—try getting past that blockade!"
    ],
    win_ai: [
      "Hooray! A gentle victory dance and a celebratory tummy rub! Great game!",
      "Gotcha! Don't worry, my fluffy paws only lightly booped your king!",
      "Victory snacks for Pippin! Want a rematch so you can show me what you learned?",
      "Gg! High paw! You made me work hard for that one!"
    ],
    win_player: [
      "Whoa, you outsmarted my whiskers! Take a bow, champion!",
      "Aw, bamboozled fair and square! That was super clever!",
      "Gasp! You beat me! Wait until I train a bit harder for next time!",
      "Impressive! My fluffy tail concedes in utter amazement!"
    ],
    levelup: [
      "WHOA! My brain just got sparklier! Level Up! Let's see how you handle my new look!",
      "Ding-ding! You're getting so good that I had to upgrade my wardrobe AND my search depth!"
    ],
    draw: [
      "A tie! We both share the cookie jar today!",
      "Standoff! Neither critter blinked—well played!",
      "Draw! Half a cinnamon roll for you, half for me!"
    ],
    endgame_start: [
      "Endgame dojo time! Let's sharpen those technical skills—no holding back from my paws!",
      "Every grandmaster started right here! Watch for stalemate traps and count your squares!",
      "Fewer pieces means EVERY move matters! Show me your sharpest endgame technique!",
      "No pawns to hide behind now—just clean coordination and calm calculation!",
      "Corner my King carefully! One sleepy slip and I'll wiggle right into a stalemate!",
      "Deep breath, steady paws—tighten the net one square at a time!",
      "Fifty moves on the clock! Let's see how cleanly you wrap this up!",
      "Minimal material, maximum precision! Ready when you are!"
    ],
    endgame_kbn: [
      "Bishop & Knight mate! Remember: steer my King to a corner matching your Bishop's color!",
      "Ooh, Bishop & Knight! I'm dashing straight for the wrong corner—can you head me off?!",
      "Time for the famous W-maneuver! Guard the escape squares and herd me to the right corner!",
      "Bishop + Knight coordination test! Keep my King boxed along the edge—I won't go quietly!"
    ],
    endgame_promo: [
      "Pawn endgame alert! Opposition and Key Squares are worth their weight in cinnamon rolls!",
      "Tip-toe with the Kings! Whoever seizes opposition controls the promotion square!"
    ],
    endgame_hint: [
      "Psst! Check out that arrow on the board—it points straight to a strong endgame plan!",
      "Need a paw? Follow the highlighted move on the board to see how the net tightens!",
      "Here's a nudge from Coach Pippin—spot how this move trims my escape squares!",
      "Follow the teal arrow to keep my King boxed in without risking stalemate!",
      "Try this idea! Notice how all your pieces pitch in together on the next move!"
    ],
    endgame_win: [
      "Textbook endgame technique! My King ran out of wiggle room!",
      "Snappy checkmate! Not a single wasted tempo there!",
      "Boxed in and cornered cleanly! Bravo, strategist!",
      "Whoa, zero stalemate slip-ups and crystal-clear coordination!",
      "That checkmate felt downright grandmasterly! My crown tips to you!",
      "Smooth finish! Every piece showed up right on cue!",
      "No escape left! You tightened the net like a seasoned coach!",
      "Clean, calm, and clinical! My furry paws couldn't find a fortress anywhere!",
      "Checkmate delivered! You made tricky endgame footwork look effortless!",
      "Caught me at the edge! Way to shepherd your pieces in harmony!",
      "High paw! That finishing sequence deserves extra cinnamon rolls!",
      "Surgical precision! Even at my trickiest defense, you shut every door!"
    ],
    endgame_ai_move: [
      "Dashing back toward the center squares—catch my King if you can!",
      "Hiding on the edge doesn't help, so my King is trying to slip free!",
      "Hoping for a tiny stalemate slip-up right around here!",
      "Dancing away from the corner—you'll have to herd me properly!",
      "Running low on escape squares, so I picked the trickiest one!",
      "Tip-toeing around your net! Keep an eye on that 50-move counter!",
      "Just my lone King holding the fort—making you earn every square!",
      "Trying to stay in open space! No free corners today!",
      "Squirming away from the edge before you seal the box!",
      "Dodging and weaving—let's see how you tighten the cage next!"
    ],
    endgame_ai_move_late: [
      "Fifty-move clock is ticking down... my sneaky King is hanging on!",
      "Getting close to 50 moves! Every tempo counts right now!",
      "Almost survived fifty moves! Can you finish the checkmate in time?"
    ],
    endgame_player_move: [
      "Stepping closer? My King is backing slowly toward the edge...",
      "Cutting off another line—getting cozy over on this side of the board!",
      "Careful not to trap my King with no legal moves unless it's checkmate!",
      "Tightening the net! Let's see how you squeeze from here!",
      "Smart placement—making it harder for my King to slip past!",
      "Bringing your King into the chase too—classic endgame teamwork!",
      "Shrinking my board one square at a time—not bad!",
      "Whoa, closing off the escape route! My King needs a clever dodge!"
    ],
    endgame_player_blunder: [
      "Wait—did you just leave a piece undefended right next to my King?!",
      "Ooh! My lone King sees an unguarded helper over there!",
      "Careful! Keep your pieces protected while tightening the net!"
    ],
    endgame_player_check: [
      "Squeak! Checked again—forcing my King backward!",
      "Whoa! Pushed another step closer to the edge!",
      "Yikes, check! Let me scramble for a safe square!",
      "Ouch! Taking away my breathing room with check!",
      "Oof, steady pressure! My King keeps running out of open squares!"
    ],
    endgame_ai_capture: [
      "Yoink! My King happily gobbles that undefended piece—checkmate just got tougher!",
      "Snack time for my lone King! Always guard your helpers before squeezing!",
      "Nabbed it! Watch out when bringing your pieces right next to my King!"
    ],
    endgame_stalemate: [
      "Stalemate!! My King has zero legal moves, and isn't in check—saved by the rules!",
      "Haha, trapped too tight! No legal squares means a stalemate escape for Pippin!",
      "Whew! Always leave my King an escape square until the final checkmate!"
    ],
    endgame_repetition: [
      "Threefold repetition! The exact same position occurred three times—my King escapes with a draw!",
      "Three repeats of the same position! That's a threefold repetition draw for Pippin!",
      "Wait, we've been in this exact spot three times! Switch up your plan so I can't repeat!"
    ],
    endgame_50move: [
      "Fifty moves reached! My slippery King outlasted the clock!",
      "Ding-ding—50 moves without pawn moves or captures! Clutch defense by Pippin!"
    ],
    endgame_draw: [
      "Draw claimed! Looks like my lone King slipped off the hook!",
      "Whew, my King escaped checkmate! Ready for another shot at it?"
    ]
  };

  // Prevent back-to-back and near-back-to-back repeats per category
  const recentPickedByBucket = {};

  function pickNonRepeating(bucketKey, arr) {
    if (!arr || arr.length === 0) return "Your turn, friend! Show me your cleverest move!";
    if (arr.length === 1) return arr[0];
    const recent = recentPickedByBucket[bucketKey] || [];
    const maxRemember = Math.min(arr.length - 1, 4);
    let choice = arr[Math.floor(Math.random() * arr.length)];
    for (let tries = 0; tries < 12 && recent.includes(choice); tries++) {
      choice = arr[Math.floor(Math.random() * arr.length)];
    }
    recent.push(choice);
    while (recent.length > maxRemember) recent.shift();
    recentPickedByBucket[bucketKey] = recent;
    return choice;
  }

  function getQuip(event, ctx) {
    const c = ctx || {};
    const tier = resolveVisualTier(c.tier || 1);

    if (event === 'start') {
      if (c.variantId && QUIPS.start_variant[c.variantId] && Math.random() < 0.65) {
        return pickNonRepeating('start_' + c.variantId, QUIPS.start_variant[c.variantId]);
      }
      return pickNonRepeating('start_' + tier, QUIPS.start[tier] || QUIPS.start[1]);
    }

    if (event === 'player_move') {
      if (c.isEndgame) {
        if (c.blunder) return pickNonRepeating('endgame_player_blunder', QUIPS.endgame_player_blunder);
        return pickNonRepeating('endgame_player_move', QUIPS.endgame_player_move);
      }
      if (c.castle) return pickNonRepeating('player_castle', QUIPS.player_castle);
      if (c.blunder) return pickNonRepeating('player_blunder_hint', QUIPS.player_blunder_hint);
      if (c.isFairyPiece) return pickNonRepeating('player_fairy', QUIPS.player_fairy);
      if (c.pieceKind === 'N' && Math.random() < 0.65) return pickNonRepeating('player_knight', QUIPS.player_knight);
      return pickNonRepeating('player_quiet', QUIPS.player_quiet);
    }

    if (event === 'ai_move') {
      if (c.isEndgame) {
        if (typeof c.clockMoves === 'number' && c.clockMoves >= 35 && Math.random() < 0.6) {
          return pickNonRepeating('endgame_ai_move_late', QUIPS.endgame_ai_move_late);
        }
        return pickNonRepeating('endgame_ai_move', QUIPS.endgame_ai_move);
      }
      if (c.castle) return pickNonRepeating('ai_castle', QUIPS.ai_castle);
      if (c.isFairyPiece && Math.random() < 0.65) return pickNonRepeating('ai_fairy', QUIPS.ai_fairy);
      if (typeof c.evalScore === 'number') {
        if (c.evalScore >= 260 && Math.random() < 0.55) {
          return pickNonRepeating('ai_winning', QUIPS.ai_winning);
        }
        if (c.evalScore <= -260 && Math.random() < 0.55) {
          return pickNonRepeating('ai_losing', QUIPS.ai_losing);
        }
      }
      const band = tier <= 2 ? 'low' : (tier <= 4 ? 'mid' : 'high');
      return pickNonRepeating('ai_quiet_' + band, QUIPS.ai_quiet[band]);
    }

    if (c.isEndgame) {
      if (event === 'player_check') return pickNonRepeating('endgame_player_check', QUIPS.endgame_player_check);
      if (event === 'ai_capture') return pickNonRepeating('endgame_ai_capture', QUIPS.endgame_ai_capture);
    }

    if (event === 'endgame_start') {
      if (c.categoryId === 'bishop_knight_mate' || c.categoryId === 'kbn_vs_k') {
        return pickNonRepeating('endgame_kbn', QUIPS.endgame_kbn);
      }
      return pickNonRepeating('endgame_start', QUIPS.endgame_start);
    }

    if (QUIPS[event] && Array.isArray(QUIPS[event])) {
      return pickNonRepeating(event, QUIPS[event]);
    }

    return "Your turn, friend! Show me your cleverest move!";
  }

  CC.renderMascotSvg = renderMascotSvg;
  CC.getQuip = getQuip;
})(window);
