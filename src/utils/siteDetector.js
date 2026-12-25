// Site detection utility for identifying mentions of sites Brian worked on

import API_BASE_URL from '../config/api';

// Site configuration mapping
const SITE_CONFIG = {
  rabinforest: {
    key: 'rabinforest',
    displayName: 'Rabin Forest',
    screenshotPath: '/screenshots/rabinforest-screenshot.png',
    screenshotPaths: [
      '/screenshots/rabinforest-screenshot.png',
      '/screenshots/rabinforest-chat-bots.png',
      '/screenshots/rabinforest-imagery.png',
      '/screenshots/rabinforest-fact-check.png',
    ],
    url: 'https://www.rabinforest.com',
    patterns: [
      /rabin\s*forest/gi,
      /rabinforest\.com/gi,
      /www\.rabinforest\.com/gi,
      /https?:\/\/.*rabinforest\.com/gi,
    ],
  },
  brianfoster_net: {
    key: 'brianfoster_net',
    displayName: 'brianfoster.net',
    screenshotPath: '/screenshots/brianfoster-net-screenshot.png',
    url: 'http://www.brianfoster.net',
    patterns: [
      // The (?<![\w@]) guard keeps the contact email (brian@brianfoster.net),
      // which ends most answers, from matching this card. A real site mention
      // ("visit brianfoster.net", "www.brianfoster.net") is preceded by a space
      // or punctuation, so it still matches.
      /(?<![\w@])brianfoster\.net/gi,
      /www\.brianfoster\.net/gi,
      /https?:\/\/.*brianfoster\.net/gi,
      /(?<![\w@])brian\s*foster\.net/gi,
    ],
  },
  linkedin: {
    key: 'linkedin',
    displayName: 'LinkedIn',
    category: 'profile',
    chipSuffix: 'profile',
    summary: 'The recruiter-facing profile — roles, dates, and how to reach him.',
    screenshotPath: '/screenshots/linkedin-screenshot.png',
    url: 'https://www.linkedin.com/in/brianfoster',
    patterns: [
      /linkedin\.com\/in\/brianfoster/gi,
      /\blinkedin\s+profile\b/gi,
    ],
  },
  github: {
    key: 'github',
    displayName: 'GitHub',
    category: 'profile',
    chipSuffix: 'profile',
    summary: 'Public repos, including stilltrue and the code behind this site.',
    screenshotPath: '/screenshots/github-screenshot.png',
    url: 'https://github.com/sg-bfoster',
    docs: [
      {
        label: 'Gists',
        url: 'https://gist.github.com/sg-bfoster',
      },
    ],
    patterns: [
      // Profile only. `github.com/sg-bfoster/stilltrue` belongs to the
      // stilltrue card, not this one.
      /github\.com\/sg-bfoster(?!\/[A-Za-z0-9._-])/gi,
      /gist\.github\.com\/sg-bfoster/gi,
    ],
  },
  findmeplaces: {
    key: 'findmeplaces',
    displayName: 'Find Me Places',
    screenshotPath: '/screenshots/findmeplaces-screenshot.png',
    url: null,
    patterns: [
      /find\s*me\s*places/gi,
      /fmp\.rabinforest\.com/gi,
      /www\.fmp\.rabinforest\.com/gi,
      /https?:\/\/.*fmp\.rabinforest\.com/gi,
    ],
  },
  cadillac: {
    key: 'cadillac',
    displayName: 'Cadillac Protection Plan',
    screenshotPath: '/screenshots/cadillac-screenshot.png',
    url: 'https://www.mycadillacprotection.com',
    patterns: [
      /cadillac\s*protection\s*plan/gi,
      /mycadillacprotection\.com/gi,
      /www\.mycadillacprotection\.com/gi,
      /https?:\/\/.*mycadillacprotection\.com/gi,
      /cadillac\s*protection/gi,
    ],
  },
  chevrolet: {
    key: 'chevrolet',
    displayName: 'Chevrolet Protection Plan',
    screenshotPath: '/screenshots/chevrolet-screenshot.png',
    url: 'https://www.mychevroletprotection.com',
    patterns: [
      /chevrolet\s*protection\s*plan/gi,
      /mychevroletprotection\.com/gi,
      /www\.mychevroletprotection\.com/gi,
      /https?:\/\/.*mychevroletprotection\.com/gi,
      /chevrolet\s*protection/gi,
    ],
  },
  buick: {
    key: 'buick',
    displayName: 'Buick Protection',
    screenshotPath: '/screenshots/buick-screenshot.png',
    url: 'https://www.mybuickprotection.com',
    patterns: [
      /buick\s*protection/gi,
      /mybuickprotection\.com/gi,
      /www\.mybuickprotection\.com/gi,
      /https?:\/\/.*mybuickprotection\.com/gi,
    ],
  },
  gmc: {
    key: 'gmc',
    displayName: 'GMC Protection',
    screenshotPath: '/screenshots/gmc-screenshot.png',
    url: 'https://www.mygmcprotection.com',
    patterns: [
      /gmc\s*protection/gi,
      /mygmcprotection\.com/gi,
      /www\.mygmcprotection\.com/gi,
      /https?:\/\/.*mygmcprotection\.com/gi,
    ],
  },
  nissan: {
    key: 'nissan',
    displayName: 'Nissan Protection Plan',
    screenshotPath: '/screenshots/nissan-screenshot.png',
    url: 'https://www.mynissanprotection.ca',
    patterns: [
      /nissan\s*protection\s*plan/gi,
      /mynissanprotection\.ca/gi,
      /www\.mynissanprotection\.ca/gi,
      /https?:\/\/.*mynissanprotection\.ca/gi,
      /nissan\s*protection/gi,
    ],
  },
  oneprotect: {
    key: 'oneprotect',
    displayName: 'One Protect Plans',
    screenshotPath: '/screenshots/one-protect-screenshot.png',
    url: 'https://www.oneprotectplans.com',
    patterns: [
      /one\s*protect\s*plans/gi,
      /oneprotectplans\.com/gi,
      /www\.oneprotectplans\.com/gi,
      /https?:\/\/.*oneprotectplans\.com/gi,
      /one\s*protect/gi,
    ],
  },
  mini: {
    key: 'mini',
    displayName: 'MINI Motoring Protection',
    screenshotPath: '/screenshots/mini-screenshot.png',
    url: 'https://www.myminiprotection.com',
    patterns: [
      /mini\s*motoring\s*protection/gi,
      /mini\s*protection/gi,
      /myminiprotection\.com/gi,
      /www\.myminiprotection\.com/gi,
      /https?:\/\/.*myminiprotection\.com/gi,
    ],
  },
  bmw: {
    key: 'bmw',
    displayName: 'BMW Ultimate Protection',
    screenshotPath: '/screenshots/bmw-screenshot.png',
    url: 'https://www.mybmwprotection.com',
    patterns: [
      /bmw\s*ultimate\s*protection/gi,
      /bmw\s*protection/gi,
      /mybmwprotection\.com/gi,
      /www\.mybmwprotection\.com/gi,
      /https?:\/\/.*mybmwprotection\.com/gi,
    ],
  },
  bmw_motorrad: {
    key: 'bmw_motorrad',
    displayName: 'BMW Motorrad Protection',
    screenshotPath: '/screenshots/bmw-motorrad-screenshot.png',
    url: 'https://www.mybmwmotorradprotection.com/vehicle-service-contract',
    patterns: [
      /bmw\s*motorrad/gi,
      /motorrad\s*protection/gi,
      /mybmwmotorradprotection\.com/gi,
      /www\.mybmwmotorradprotection\.com/gi,
      /https?:\/\/.*mybmwmotorradprotection\.com/gi,
    ],
  },
  extraprotection: {
    key: 'extraprotection',
    displayName: 'Extra Protection',
    screenshotPath: '/screenshots/extraprotect-screenshot.png',
    url: 'https://www.extraprotection.com',
    patterns: [
      /extra\s*protection/gi,
      /extraprotection\.com/gi,
      /www\.extraprotection\.com/gi,
      /https?:\/\/.*extraprotection\.com/gi,
    ],
  },
  rev: {
    key: 'rev',
    displayName: 'REV Protection Plans',
    screenshotPath: '/screenshots/rev-screenshot.png',
    url: 'https://www.revprotectionplans.com',
    summary:
      'Consumer vehicle-protection platform Brian owns the frontend for at Safe-Guard — the live example of the fifteen automotive brand sites across the US and Canada.',
    patterns: [
      /rev\s*protection\s*plans/gi,
      /revprotectionplans\.com/gi,
      /www\.revprotectionplans\.com/gi,
      /https?:\/\/.*revprotectionplans\.com/gi,
      /rev\s*protection/gi,
      // Answers describe this work as Safe-Guard / the brand platforms, not
      // "REV", so those mentions have to resolve here too.
      /\bsafe[\s-]*guard\b/gi,
      /\bfourteen\s+automotive\s+brands\b/gi,
      /\bfifteen\s+automotive\s+brands\b/gi,
      /\b14\s+automotive\s+brands\b/gi,
      /\b15\s+automotive\s+brands\b/gi,
      /vehicle\s+protection\s+platforms?/gi,
      /vehicle\s+service\s+contracts?/gi,
      /odometer\s+verif/gi,
    ],
  },
  porsche: {
    key: 'porsche',
    displayName: 'Porsche Protection',
    screenshotPath: '/screenshots/porsche-screenshot.png',
    url: 'https://www.protectyourporsche.com',
    patterns: [
      /porsche\s*protection/gi,
      /protectyourporsche\.com/gi,
      /www\.protectyourporsche\.com/gi,
      /https?:\/\/.*protectyourporsche\.com/gi,
    ],
  },
  lfs: {
    key: 'lfs',
    displayName: 'LFS Service Drive',
    screenshotPath: '/screenshots/lambo-screenshot.png',
    url: 'https://www.lfsservicedrive.com',
    patterns: [
      /lfs\s*service\s*drive/gi,
      /lfsservicedrive\.com/gi,
      /www\.lfsservicedrive\.com/gi,
      /https?:\/\/.*lfsservicedrive\.com/gi,
      /lamborghini\s*financial\s*services/gi,
      /lamborghini\s*protection/gi,
    ],
  },
  hyundai: {
    key: 'hyundai',
    displayName: 'Hyundai Protection',
    screenshotPath: '/screenshots/hyundai-screenshot.png',
    url: 'https://www.myhyundaiprotection.com',
    patterns: [
      /hyundai\s*protection/gi,
      /myhyundaiprotection\.com/gi,
      /www\.myhyundaiprotection\.com/gi,
      /https?:\/\/.*myhyundaiprotection\.com/gi,
    ],
  },
  genesis: {
    key: 'genesis',
    displayName: 'Genesis Protection',
    screenshotPath: '/screenshots/genesis-screenshot.png',
    url: 'https://www.mygenesisprotection.com',
    patterns: [
      /genesis\s*protection/gi,
      /mygenesisprotection\.com/gi,
      /www\.mygenesisprotection\.com/gi,
      /https?:\/\/.*mygenesisprotection\.com/gi,
    ],
  },
  whoop: {
    key: 'whoop',
    displayName: 'Whoop',
    category: 'portfolio',
    summary:
      'Designed and developed the UX/UI and implemented the web app UI, focusing on enterprise-style workflows, data-rich screens, and integrations.',
    screenshotPaths: [
      '/screenshots/whoop1.png',
      '/screenshots/whoop2.png',
      '/screenshots/whoop3.png',
      '/screenshots/whoop4.png',
      '/screenshots/whoop5.png',
      '/screenshots/whoop6.png',
    ],
    // Used for the thumbnail in chat
    screenshotPath: '/screenshots/whoop1.png',
    url: null,
    // Keep patterns focused; broader triggers are weighted in scoreRules.
    patterns: [/\bwhoop\b/gi, /whoop\s*everything\s*mobile/gi, /whoopsales/gi],
    // High aggressiveness, but require a meaningful combined match to avoid false positives.
    minScore: 3,
    scoreRules: [
      // Strong identifiers
      { pattern: /\bwhoop\b/gi, score: 5 },
      { pattern: /whoop\s*everything\s*mobile/gi, score: 5 },
      { pattern: /whoopsales/gi, score: 4 },

      // Strong feature phrases
      { pattern: /\bcontact\s*management\b/gi, score: 3 },
      { pattern: /\bmedia\s*library\b/gi, score: 3 },
      { pattern: /\bcreate\s*sms\b/gi, score: 3 },
      { pattern: /\breports?\s*&?\s*analytics\b/gi, score: 3 },
      { pattern: /\btag\s*cloud\b/gi, score: 2 },
      { pattern: /\bapp\s*builder\b/gi, score: 2 },

      // Weaker keyword hints (need to combine with others to pass minScore)
      { pattern: /\binitiative(s)?\b/gi, score: 1 },
      { pattern: /\bsms\b/gi, score: 1 },
    ],
  },
  concurrent: {
    key: 'concurrent',
    displayName: 'Concurrent (ECS)',
    category: 'portfolio',
    summary:
      'Designed and developed the UX/UI and implemented dashboards and admin configuration screens for an Enterprise Control System, emphasizing data visualization and complex workflows.',
    screenshotPaths: [
      '/screenshots/ConcurrentECS-webtool.png',
      '/screenshots/ConcurrentECS-webtool2.png',
    ],
    screenshotPath: '/screenshots/ConcurrentECS-webtool.png',
    url: null,
    patterns: [
      /\bconcurrent\b/gi,
      /\benterprise\s*control\s*system\b/gi,
      /\becs\b/gi,
      /\bdata\s*intelligence\b/gi,
      /\btopology\s*management\b/gi,
      /\brequest\s*router(\s*service)?\b/gi,
    ],
    minScore: 3,
    scoreRules: [
      // Strong identifiers
      { pattern: /\bconcurrent\b/gi, score: 5 },
      { pattern: /\benterprise\s*control\s*system\b/gi, score: 5 },
      { pattern: /\becs\b/gi, score: 4 },
      { pattern: /\bedge\/tcs\b/gi, score: 4 },
      { pattern: /\bdata\s*intelligence\b/gi, score: 3 },

      // Strong feature phrases
      { pattern: /\bsystem\s*dashboard\b/gi, score: 3 },
      { pattern: /\bmanage\s*topology\b/gi, score: 3 },
      { pattern: /\btopology\s*management\b/gi, score: 3 },
      { pattern: /\brequest\s*router(\s*service)?\b/gi, score: 3 },
      { pattern: /\bgeographic\s*restrictions\b/gi, score: 3 },
      { pattern: /\btoken\s*authentication\b/gi, score: 3 },
      { pattern: /\badvanced\s*configuration\b/gi, score: 2 },
      { pattern: /\bip\s*restrictions\b/gi, score: 2 },
    ],
  },
  silk: {
    key: 'silk',
    displayName: 'Silk',
    category: 'portfolio',
    summary:
      'Designed and developed the UX/UI and implemented a web-based interface for operational workflows, focusing on usability, information density, and integrations.',
    screenshotPaths: ['/screenshots/silk1.png', '/screenshots/silk2.png'],
    screenshotPath: '/screenshots/silk1.png',
    url: null,
    patterns: [/\bsilk\b/gi, /silk\s*information\s*systems/gi, /\bpm\/emr\b/gi, /\bemr\b/gi],
    minScore: 3,
    scoreRules: [
      // Strong identifiers
      { pattern: /\bsilk\b/gi, score: 5 },
      { pattern: /silk\s*information\s*systems/gi, score: 5 },
      { pattern: /\bpm\/emr\b/gi, score: 4 },
      { pattern: /\bemr\b/gi, score: 3 },

      // Strong feature phrases
      { pattern: /\bpatient\s*registration\b/gi, score: 3 },
      { pattern: /\bpatient\s*summary\b/gi, score: 3 },
      { pattern: /\bmedical\s*record\b/gi, score: 3 },
      { pattern: /\bclinic(al)?\s*reporting\b/gi, score: 3 },

      // Weaker hints
      { pattern: /\bscheduling\b/gi, score: 1 },
      { pattern: /\bbilling\b/gi, score: 1 },
      { pattern: /\breporting\b/gi, score: 1 },
      { pattern: /\bsaas\b/gi, score: 1 },
    ],
  },
  experimental_cheese: {
    key: 'experimental_cheese',
    displayName: 'Experimental Cheese',
    screenshotPaths: [
      '/screenshots/x-cheese1.png',
      '/screenshots/x-cheese2.png',
      '/screenshots/x-cheese3.png',
      '/screenshots/x-cheese4.png',
    ],
    summary:
      "Brian's hodgepodge lab for software and physical experiments, AI toys, dormant projects, selected portfolio work, and occasional rants.",
    screenshotPath: '/screenshots/x-cheese1.png',
    url: 'https://www.experimentalcheese.com',
    patterns: [
      /experimentalcheese\.com/gi,
      /www\.experimentalcheese\.com/gi,
      /https?:\/\/.*experimentalcheese\.com/gi,
      /x-cheese\.com/gi,
      /www\.x-cheese\.com/gi,
      /https?:\/\/.*x-cheese\.com/gi,
      /\bexperimental\s*cheese\b/gi,
      /\bx[\s-]*cheese\b/gi,
    ],
  },
  tellspinners: {
    key: 'tellspinners',
    displayName: 'Tellspinners',
    category: 'portfolio',
    screenshotPaths: [
      '/screenshots/tellspinners1.png',
      '/screenshots/tellspinners2.png',
      '/screenshots/tellspinners3.png',
    ],
    summary: 'Designed and developed the concept, UX/UI, all code (frontend and backend), and deployment for a kid friendly story creation and sharing platform.', 
    screenshotPath: '/screenshots/tellspinners2.png',
    url: 'https://www.tellspinners.com',
    patterns: [
      /tellspinners\.com/gi,
      /www\.tellspinners\.com/gi,
      /https?:\/\/.*tellspinners\.com/gi,
      /\btell\s*spinners\b/gi,
      /\btellspinners\b/gi,
    ],
  },
  askgwinnett: {
    key: 'askgwinnett',
    displayName: 'AskGwinnett',
    category: 'portfolio',
    // Lead with the App Store captures (phone/iPad screens composed onto a
    // landscape canvas so the 16:10 thumb and the gallery keep their shape),
    // then the web captures: it is a website too.
    screenshotPaths: [
      '/screenshots/askgwinnett-ios1.jpg',
      '/screenshots/askgwinnett-ios3.jpg',
      '/screenshots/askgwinnett-ios2.jpg',
      '/screenshots/askgwinnett1.png',
      '/screenshots/askgwinnett2.png',
    ],
    summary:
      'Plain-language answers about Gwinnett County, GA, every one linked to its source: property taxes, schools, parks, voting, Board of Commissioners minutes, the council records of eleven cities, county boards and committees, and a map of license plate reader cameras — free, in English, Spanish, Korean, and Vietnamese. Ask by voice, hear answers read aloud, and get meeting-day and new-minutes notifications in the iPhone and iPad app, built from the same Angular code with Capacitor.',
    screenshotPath: '/screenshots/askgwinnett-ios1.jpg',
    url: 'https://www.askgwinnett.com',
    docs: [
      {
        label: 'iPhone and iPad app (App Store)',
        url: 'https://apps.apple.com/us/app/askgwinnett/id6824590924',
      },
      {
        label: 'Architecture (overview)',
        url: `${API_BASE_URL}/docs/AskGWINnett-Architecture-non-technical.pdf`,
      },
      {
        label: 'Architecture (technical)',
        url: `${API_BASE_URL}/docs/AskGWINnett-Architecture.pdf`,
      },
      {
        label: 'Code study guide',
        url: `${API_BASE_URL}/docs/AskGWINnett-Code-Study-Guide.pdf`,
      },
      {
        // Served with Content-Disposition: attachment — browsers can't
        // render pptx inline, so this one downloads rather than opens.
        label: 'Overview deck (PPTX)',
        url: `${API_BASE_URL}/docs/AskGWINnett-Overview-v2.pptx`,
      },
    ],
    patterns: [
      /askgwinnett\.com/gi,
      /www\.askgwinnett\.com/gi,
      /https?:\/\/.*askgwinnett\.com/gi,
      /\bask\s*gwinnett\b/gi,
      /\baskgwinnett\b/gi,
    ],
  },
  lost_corridors: {
    key: 'lost_corridors',
    displayName: 'Lost Corridors',
    category: 'portfolio',
    // Shown as a corner band on the home tile and the Explore card. Typed by hand;
    // this is the one place to raise it.
    downloadsLabel: 'Over 1.55K Downloads',
    screenshotPaths: [
      '/screenshots/lost-corridors-ios-03-exit.jpg',
      '/screenshots/lost-corridors-ios-02-play.jpg',
      '/screenshots/lost-corridors-ios-04-map.jpg',
      '/screenshots/lost-corridors-ios-05-escaped.jpg',
      '/screenshots/lost-corridors3.png',
      '/screenshots/lost-corridors2.png',
      '/screenshots/lost-corridors5.png',
      '/screenshots/lost-corridors6.png',
      '/screenshots/lost-corridors7.png',
      '/screenshots/lost-corridors1.png',
    ],
    // Describes what is LIVE on the App Store (1.0), not what is in review.
    summary:
      "A first-person escape game inspired by the Backrooms, the internet myth of endless liminal spaces you stumble into when you clip out of reality. Every run is a fresh maze of fluorescent-lit carpet halls, crawl tubes, ramps and flooded pools, rendered in WebGL with real physics. Find the door outlined in blue tape before the Bacteria finds you. On the web the open world also grows without end: a server-side engine stitches hand-built structures onto the map's frontier. AI's role was offline, authoring and gating level content before it shipped. On iPhone and iPad it plays offline with touch controls; free, no ads, no accounts.",
    screenshotPath: '/screenshots/lost-corridors-ios-03-exit.jpg',
    url: 'https://www.lostcorridors.com',
    docs: [
      {
        label: 'iPhone and iPad app (App Store)',
        url: 'https://apps.apple.com/us/app/lost-corridors/id6828006802',
      },
    ],
    patterns: [
      /lostcorridors\.com/gi,
      /www\.lostcorridors\.com/gi,
      /https?:\/\/.*lostcorridors\.com/gi,
      /\blost\s*corridors\b/gi,
      /\blostcorridors\b/gi,
    ],
  },
  buzz_buzz_football: {
    key: 'buzz_buzz_football',
    displayName: 'Buzz Buzz Football',
    category: 'portfolio',
    // App Store phone screens first (three to a landscape canvas, like
    // AskGWINnett's), then the website and the game in a desktop browser.
    screenshotPaths: [
      '/screenshots/buzz-buzz-football-ios1.jpg',
      '/screenshots/buzz-buzz-football-ios2.jpg',
      '/screenshots/buzz-buzz-football2.jpg',
      '/screenshots/buzz-buzz-football3.jpg',
      '/screenshots/buzz-buzz-football1.jpg',
    ],
    // Describes what is LIVE on the App Store (1.0), not what is planned.
    summary:
      "The vibrating tabletop football board of the 1970s, as a physics simulation. You pick a formation and a play, switch the board on, and every figure buzzes off the way it was aimed: nobody steers. A full game against a Rookie or a Pro opponent, with four quarters, halftime, sudden-death overtime, running plays, a passing game, kickoffs, punts, field goals and extra points. Free in the browser and as an iPhone and iPad app; no ads, no accounts, plays offline. Brian designed and built all of it: TypeScript, Three.js, his own deterministic physics, Vite, and Capacitor for the App Store build.",
    screenshotPath: '/screenshots/buzz-buzz-football-ios1.jpg',
    url: 'https://www.buzzbuzzfootball.com',
    docs: [
      {
        label: 'iPhone and iPad app (App Store)',
        url: 'https://apps.apple.com/us/app/buzz-buzz-football/id6836442726',
      },
    ],
    patterns: [
      /buzzbuzzfootball\.com/gi,
      /www\.buzzbuzzfootball\.com/gi,
      /https?:\/\/.*buzzbuzzfootball\.com/gi,
      /\bbuzz\s*buzz\s*football\b/gi,
    ],
  },
  zap_baseball: {
    key: 'zap_baseball',
    displayName: 'Zap Baseball',
    category: 'portfolio',
    // The desktop game leads, then the handheld close-up and a finished game.
    screenshotPaths: [
      '/screenshots/zap-baseball1.jpg',
      '/screenshots/zap-baseball2.jpg',
      '/screenshots/zap-baseball3.jpg',
    ],
    // Describes what is LIVE on the App Store (1.0), not what is planned.
    summary:
      "The light-bulb electronic handheld baseball game of the late 1970s, simulated. At bat you time your swing as the pitch runs down a line of red lights to the plate; on defense you pick one of five pitches on the wired remote and mix them up so the computer can't sit on one. A full game against the computer with a line score and a record book of your bests. Free in the browser and as an iPhone and iPad app; no ads, no accounts, plays offline. Brian designed and built all of it: TypeScript, Three.js, his own game logic, Vite, and Capacitor for the App Store build.",
    screenshotPath: '/screenshots/zap-baseball1.jpg',
    url: 'https://www.zapbaseball.com',
    docs: [
      {
        label: 'iPhone and iPad app (App Store)',
        url: 'https://apps.apple.com/us/app/zap-baseball/id6840120801',
      },
    ],
    patterns: [
      /zapbaseball\.com/gi,
      /www\.zapbaseball\.com/gi,
      /https?:\/\/.*zapbaseball\.com/gi,
      /\bzap\s*baseball\b/gi,
    ],
  },
  crash_up_derby: {
    key: 'crash_up_derby',
    displayName: 'Crash-Up Derby',
    category: 'portfolio',
    // The arena mid-heat, a wreck going up, and the end-of-season card.
    screenshotPaths: [
      '/screenshots/crash-up-derby1.jpg',
      '/screenshots/crash-up-derby2.jpg',
      '/screenshots/crash-up-derby3.jpg',
    ],
    // On the App Store for iPad since 2026-12-06.
    summary:
      "A demolition derby game. Six cars in one dirt arena, three 90-second heats against three, four, then five rivals. Your engine is in the front, so you protect it and hit with your back end; finish in the top three to move on. A wrench repairs your engine, a nitro can gives one burst past top speed, and wrecks burn, then blow up. Free in the browser on a computer, tablet or phone, with keyboard, touch or a game controller; no ads, no accounts. Brian designed and built all of it: TypeScript, Three.js, his own driving and collision simulation, and Vite.",
    screenshotPath: '/screenshots/crash-up-derby1.jpg',
    url: 'https://www.crashupderby.com',
    docs: [
      {
        label: 'iPad app (App Store)',
        url: 'https://apps.apple.com/us/app/crash-up-derby/id6842604192',
      },
    ],
    patterns: [
      /crashupderby\.com/gi,
      /www\.crashupderby\.com/gi,
      /https?:\/\/.*crashupderby\.com/gi,
      /\bcrash[\s-]*up\s*derby\b/gi,
    ],
  },
  air_guitar: {
    key: 'air_guitar',
    displayName: 'Play Air Guitar',
    category: 'portfolio',
    // Chord-by-hand-shape leads; the position mode on the virtual neck follows.
    screenshotPaths: [
      '/screenshots/air-guitar1.jpg',
      '/screenshots/air-guitar2.jpg',
    ],
    summary:
      "An air guitar you play with your webcam — no guitar required. On-device hand tracking (MediaPipe) overlays a virtual guitar on your hands: one hand strums, the other picks the chord, either by sliding along the neck (position) or by calibrated hand shapes read by a nearest-template classifier. The sound is synthesized in the browser with a plucked-string Karplus–Strong model, and no video or hand data ever leaves the machine. Free in the browser; no ads, no accounts. Brian built it as a real project to pressure-test the BMAD spec-driven method: TypeScript, Vite, the MediaPipe Hand Landmarker, and the Web Audio API.",
    screenshotPath: '/screenshots/air-guitar1.jpg',
    url: 'https://playairguitar.vercel.app',
    patterns: [
      /playairguitar\.vercel\.app/gi,
      /\bplay\s*air\s*guitar\b/gi,
      /\bair\s*guitar\b/gi,
    ],
  },
  liminal_tours: {
    key: 'liminal_tours',
    displayName: 'Liminal Tours',
    category: 'portfolio',
    screenshotPaths: [
      '/screenshots/liminal-tours1.jpg',
      '/screenshots/liminal-tours2.jpg',
      '/screenshots/liminal-tours3.jpg',
      '/screenshots/liminal-tours4.jpg',
      '/screenshots/liminal-tours5.jpg',
    ],
    summary:
      "A place to walk around in: a suburb that is all indoors. The streets are carpeted, the houses stand under a ceiling, and somebody has left the lamps on. Nothing chases you and there is nothing to win. Wander it yourself with a keyboard and mouse or two thumbs on a phone, or take one of six guided tours that between them pass through every part of the map. The whole world is built in code with TypeScript and three.js, with real lamps and shadows near you and precomputed lamplight beyond. Free in the browser; no ads, no accounts.",
    screenshotPath: '/screenshots/liminal-tours1.jpg',
    url: 'https://www.liminaltours.com',
    patterns: [
      /liminal-?tours\.com/gi,
      /\bliminal\s*tours?\b/gi,
    ],
  },
  stilltrue: {
    key: 'stilltrue',
    displayName: 'stilltrue',
    category: 'portfolio',
    screenshotPaths: [
      '/screenshots/stilltrue1.png',
      '/screenshots/stilltrue2.png',
      '/screenshots/stilltrue3.png',
    ],
    summary:
      'Your tests check your code — stilltrue checks your facts. An open-source npm package + CLI that makes AI-in-the-loop apps falsifiable: scheduled drift checks of curated facts against live sources, plus a staged verify pipeline for AI answers (bring your own judge — any provider, or none). Runs in production validating the facts behind AskGwinnett.',
    screenshotPath: '/screenshots/stilltrue1.png',
    url: 'https://github.com/sg-bfoster/stilltrue',
    docs: [
      {
        label: 'npm package',
        url: 'https://www.npmjs.com/package/stilltrue',
      },
    ],
    patterns: [
      // Deliberately no "still true" (two words) — that phrase occurs in normal prose.
      /\bstilltrue\b/gi,
      /github\.com\/sg-bfoster\/stilltrue/gi,
      /npmjs\.com\/package\/stilltrue/gi,
    ],
    // An explicit "stilltrue" mention is a strong identifier — outranks projects
    // that merely co-occur in the answer (portfolio cap keeps only 2).
    minScore: 5,
    scoreRules: [
      { pattern: /\bstilltrue\b/gi, score: 5 },
      { pattern: /github\.com\/sg-bfoster\/stilltrue/gi, score: 5 },
      { pattern: /npmjs\.com\/package\/stilltrue/gi, score: 5 },
    ],
  },
  callmata: {
    key: 'callmata',
    displayName: 'Callmata',
    category: 'portfolio',
    screenshotPaths: [
      '/screenshots/callmata1.png',
      '/screenshots/callmata2.png',
      '/screenshots/callmata3.png',
    ],
    summary:
      'One private room for your whole family. Tap a name and everyone rings at once — no accounts to juggle, no ads, no algorithm.',
    screenshotPath: '/screenshots/callmata1.png',
    url: 'https://www.callmata.com',
    docs: [
      {
        label: 'Architecture (overview)',
        url: `${API_BASE_URL}/docs/Callmata-Architecture-non-technical.pdf`,
      },
      {
        label: 'Architecture (technical)',
        url: `${API_BASE_URL}/docs/Callmata-Architecture.pdf`,
      },
    ],
    patterns: [
      /callmata\.com/gi,
      /www\.callmata\.com/gi,
      /https?:\/\/.*callmata\.com/gi,
      /\bcall\s*mata\b/gi,
      /\bcallmata\b/gi,
    ],
  },
  rabinai: {
    key: 'rabinai',
    displayName: 'RabinAI',
    category: 'portfolio',
    // RabinAI HAS a site now: www.rabinai.com, the public page about the
    // machine — measured throughput, how swapping works, the build guide.
    // This entry used to say "no website, RabinAI is a server, not a site",
    // which stopped being true the day that site shipped, and left the card
    // offering PDFs when there was somewhere better to send people.
    //
    // The architecture PDFs stay: they are the deeper technical read, and the
    // card can offer both a site to visit and documents to open.
    // The SITE leads, then the PDF title blocks. Ordering matters: the card
    // shows the first image, and leading with a document made RabinAI look
    // like a folder of PDFs rather than something you can go and look at.
    screenshotPaths: [
      '/screenshots/rabinai-site.png',
      '/screenshots/rabinai1.png',
      '/screenshots/rabinai2.png',
    ],
    summary:
      // Names no specific model on purpose. This said "running Qwen3-30B-A3B",
      // which was a constant describing something that changes — the box holds
      // one model at a time and it is swapped from rabinai.com/control. That is
      // the same staleness the status chip and rabinai.com were rebuilt to
      // avoid, and a card claiming one model while the site shows another is
      // worse than a card that declines to say.
      "Brian's self-hosted LLM inference server: a MINISFORUM AI X1 Pro-370 under LM Studio, reached over a Cloudflare Tunnel. It holds one language model at a time, swappable on the fly, answers this assistant first, and falls back to Gemini when the box is cold, busy, or offline — every reply is tagged with the engine that produced it. www.rabinai.com has the live figures.",
    screenshotPath: '/screenshots/rabinai-site.png',
    url: 'https://www.rabinai.com',
    docs: [
      {
        label: 'Architecture (overview)',
        url: `${API_BASE_URL}/docs/RabinAI-Architecture-non-technical.pdf`,
      },
      {
        label: 'Architecture (technical)',
        url: `${API_BASE_URL}/docs/RabinAI-Architecture.pdf`,
      },
      {
        label: 'App flow — how a prompt routes',
        url: `${API_BASE_URL}/docs/RabinAI-App-Flow.pdf`,
      },
      {
        label: 'Case study — from 51 seconds to 15',
        url: `${API_BASE_URL}/docs/RabinAI-Retrieval-Case-Study.pdf`,
      },
    ],
    patterns: [
      // Both forms are anchored so neither can match inside "rabinforest".
      /\brabinai\b/gi,
      /\brabin\s+ai\b/gi,
    ],
    // Same reasoning as stilltrue: an explicit "RabinAI" is a strong
    // identifier. Without the floor this card would surface on any answer
    // that merely mentions Rabin Forest, which is most of them.
    minScore: 5,
    scoreRules: [
      { pattern: /\brabinai\b/gi, score: 5 },
      { pattern: /\brabin\s+ai\b/gi, score: 5 },
    ],
  },
  homebox: {
    key: 'homebox',
    displayName: 'The home box',
    // Not portfolio: hardware mentions should not compete with project cards
    // for the 2–4 portfolio cap. Show beside whatever else matched.
    category: 'hardware',
    chipSuffix: 'hardware',
    urlLabel: 'View on Amazon',
    imageFit: 'contain',
    screenshotPath: '/minisforum.jpg',
    screenshotPaths: ['/minisforum.jpg'],
    // B0F47G69MJ is the 64GB configuration Brian actually bought. It was
    // B0F47QT4XF, which is the 96GB variant — same machine, wrong listing.
    url: 'https://www.amazon.com/MINISFORUM-Pro-370-Desktop-Computer-Graphics/dp/B0F47G69MJ',
    summary:
      "The machine that runs RabinAI. A MINISFORUM AI X1 Pro-370 mini PC — AMD Ryzen AI 9 HX 370 (12 cores / 24 threads), 64GB DDR5, Radeon 890M. No discrete GPU; the 64GB is split evenly, 32GB carved out for the iGPU and 32GB left to the system, so the local model fits alongside everything else. It sits in Brian's basement.",
    docs: [
      {
        label: 'MINISFORUM product page',
        url: 'https://store.minisforum.com/products/minisforum-ai-x1-pro-370-mini-pc',
      },
    ],
    minScore: 3,
    scoreRules: [
      { pattern: /\bminisforum\b/gi, score: 5 },
      { pattern: /\bai\s*x1\b/gi, score: 5 },
      { pattern: /\bpro[-\s]?370\b/gi, score: 5 },
      { pattern: /\bhx\s*370\b/gi, score: 5 },
      { pattern: /\bmini[\s-]?pc\b/gi, score: 4 },
      { pattern: /\bhome\s+gpu\b/gi, score: 4 },
      { pattern: /\bhome\s+(?:inference\s+)?box\b/gi, score: 4 },
      { pattern: /\bthe\s+box\b/gi, score: 3 },
      { pattern: /\bbasement\b/gi, score: 2 },
    ],
  },
};

/**
 * Detects sites mentioned in the given text
 * @param {string} text - The text to search for site mentions
 * @returns {Array} Array of detected site objects with metadata
 */
export const detectSitesInText = (text) => {
  if (!text || typeof text !== 'string') {
    return [];
  }

  // Normalise typographic Unicode before matching. gpt-oss (the box model)
  // emits non-breaking hyphens (U+2011) and en/em dashes inside names — e.g.
  // "Crash‑Up Derby" uses U+2011, not an ASCII '-', so a /[\s-]/ class
  // silently missed it and the card never rendered. Fold every hyphen/dash
  // variant to '-' and non-breaking spaces to ' ' (all 1:1, so match
  // positions are preserved). Hardens every pattern, not just one name.
  const normText = text
    .replace(/[‐-―−]/g, '-')
    .replace(/[   ]/g, ' ');

  const detectedSites = [];
  const foundKeys = new Set(); // Prevent duplicates

  const safeTest = (pattern, value) => {
    try {
      // Patterns are frequently /g; reset to avoid lastIndex issues across calls.
      pattern.lastIndex = 0;
      return pattern.test(value);
    } catch {
      return false;
    }
  };

  const safeSearchIndex = (pattern, value) => {
    try {
      pattern.lastIndex = 0;
      const idx = value.search(pattern);
      return typeof idx === 'number' ? idx : -1;
    } catch {
      return -1;
    }
  };

  // Check each site configuration
  Object.values(SITE_CONFIG).forEach((site) => {
    // Skip if already found
    if (foundKeys.has(site.key)) {
      return;
    }

    // Check if any pattern matches / compute score for portfolio items.
    let score = 0;
    let hasMatch = false;
    let firstMatchPos = -1;

    if (Array.isArray(site.scoreRules) && site.scoreRules.length > 0) {
      score = site.scoreRules.reduce((acc, rule) => {
        if (!rule?.pattern || typeof rule?.score !== 'number') return acc;
        if (safeTest(rule.pattern, normText)) {
          const idx = safeSearchIndex(rule.pattern, normText);
          if (idx !== -1) {
            firstMatchPos = firstMatchPos === -1 ? idx : Math.min(firstMatchPos, idx);
          }
          return acc + rule.score;
        }
        return acc;
      }, 0);
      hasMatch = score >= (typeof site.minScore === 'number' ? site.minScore : 1);
    } else {
      hasMatch = site.patterns.some((pattern) => safeTest(pattern, normText));
      if (hasMatch) {
        const indices = site.patterns
          .map((p) => safeSearchIndex(p, normText))
          .filter((n) => n !== -1);
        firstMatchPos = indices.length > 0 ? Math.min(...indices) : -1;
      }
      score = hasMatch ? 5 : 0;
    }

    if (hasMatch) {
      detectedSites.push({
        ...toDisplaySite(site),
        _score: score,
        _pos: firstMatchPos,
      });
      foundKeys.add(site.key);
    }
  });

  const portfolioAll = detectedSites.filter((s) => s.category === 'portfolio');
  const strongPortfolioCount = portfolioAll.filter((s) => (s._score || 0) >= 5).length;

  // Keep at least 2. If the assistant names several portfolio projects, show
  // them all, in the order named. The cap was 4 until 2026-12-03: a "what has
  // he built" answer names nine, and the four games, listed last, never got a
  // card. Nine is three full rows of the three-across grid.
  const portfolioCap = Math.min(Math.max(strongPortfolioCount, 2), 9);

  const portfolio = portfolioAll
    .sort((a, b) => {
      // Prefer order-of-appearance when there are many strong matches,
      // otherwise prefer score. This keeps the UI aligned with the written response.
      const posA = typeof a._pos === 'number' ? a._pos : -1;
      const posB = typeof b._pos === 'number' ? b._pos : -1;
      if (strongPortfolioCount >= 3 && posA !== -1 && posB !== -1 && posA !== posB) {
        return posA - posB;
      }
      return (b._score || 0) - (a._score || 0);
    })
    .slice(0, portfolioCap);
  const nonPortfolio = detectedSites.filter((s) => s.category !== 'portfolio');
  const capped = [...nonPortfolio, ...portfolio];

  // Remove internal scoring field before returning.
  return capped.map(({ _score, _pos, ...rest }) => rest);
};

/**
 * Get site configuration by key
 * @param {string} key - Site key
 * @returns {Object|null} Site configuration or null if not found
 */
export const getSiteConfig = (key) => {
  return SITE_CONFIG[key] || null;
};

/**
 * Display shape shared by chat thumbnails and the Explore page. Strips
 * detection-only fields (patterns, scoreRules) so a visitor-facing page
 * cannot accidentally depend on them.
 */
export const toDisplaySite = (site) => {
  const screenshotPaths =
    Array.isArray(site.screenshotPaths) && site.screenshotPaths.length > 0
      ? site.screenshotPaths
      : site.screenshotPath
        ? [site.screenshotPath]
        : [];
  return {
    key: site.key,
    category: site.category || 'site',
    displayName: site.displayName,
    screenshotPath: site.screenshotPath || screenshotPaths[0] || null,
    screenshotPaths,
    summary: site.summary || '',
    downloadsLabel: site.downloadsLabel || null,
    url: site.url || null,
    urlLabel: site.urlLabel || null,
    docs: Array.isArray(site.docs) ? site.docs : [],
    chipSuffix: site.chipSuffix || 'screenshot',
    imageFit: site.imageFit || 'cover',
  };
};

/** Every entry in SITE_CONFIG — the Explore page's source of truth. */
export const getAllSites = () => Object.values(SITE_CONFIG).map(toDisplaySite);

/** Payload for the existing screenshot modal (chat thumbnails and Links cards). */
export const screenshotModalFor = (site) => ({
  type: 'screenshot',
  title: site.displayName,
  payload: {
    screenshotPath: site.screenshotPath,
    screenshotPaths: site.screenshotPaths || (site.screenshotPath ? [site.screenshotPath] : []),
    summary: site.summary || '',
    siteName: site.displayName,
    url: site.url || null,
    urlLabel: site.urlLabel || null,
    docs: Array.isArray(site.docs) ? site.docs : [],
    imageFit: site.imageFit || 'cover',
  },
});
