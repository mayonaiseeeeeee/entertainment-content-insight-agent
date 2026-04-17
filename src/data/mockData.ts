// ─── Fan Feedback: sample comment blocks ─────────────────────────────────────

export interface SampleScenario {
  id: string;
  label: string;
  description: string;
  text: string;
}

export const sampleScenarios: SampleScenario[] = [
  {
    id: 'concert-response',
    label: 'Concert Response',
    description: 'Post-show fan reactions across social platforms',
    text: `The stage production alone justified the ticket price. One of the most impressive live shows I have attended.
Setlist was close to perfect — they actually listened to the fan polls this time.
Standing section management was completely chaotic. I waited in the wrong queue for hours.
Ticket prices have become genuinely inaccessible. People flew internationally and still couldn't get seated sections.
The fan experience package was worth every penny — early access made it unforgettable.
The choreography for the new title track is the most ambitious they have attempted. The execution was flawless.
General admission queue management needs a complete overhaul. The process felt deeply unfair.
The encore was emotionally overwhelming. I have never seen an artist make a 60,000-person arena feel that intimate.`,
  },
  {
    id: 'album-release',
    label: 'Album Release',
    description: 'Fan reactions during the first week of a new release',
    text: `This album completely exceeded every expectation. Sonically it is the most cohesive project they have released.
The title track required a few listens to fully click but now it is in constant rotation.
Several b-side tracks felt like filler. The second half of the tracklist does not match the quality of the opening.
Streaming numbers have not reflected the actual quality. The marketing rollout felt underplanned for a release of this scale.
Physical album packaging is the best they have ever done. The art direction and photo quality are exceptional.
The unexpected collaboration track completely works. The two artists have incredible chemistry together.
Replayability on this album is remarkable. Three weeks in and I am still discovering new layers in the production.`,
  },
  {
    id: 'general-pulse',
    label: 'General Fan Pulse',
    description: 'Broad sentiment across a recent activity window',
    text: `The platform crashes every single time there is a live event. This is a basic infrastructure issue that should have been resolved years ago.
The recent documentary gave important context to how much work goes into each project. It genuinely changed how I listen to the music.
The comeback schedule felt rushed. The gap between announcement and release was unrealistically short for something of this scope.
Uncertainty around management decisions has created real anxiety throughout the fandom that is hard to ignore.
The creative growth they have shown over the past two years is remarkable. Each project feels like a genuine step forward.
Merchandise prices have increased significantly while the quality has not improved at all. That feels disrespectful to the fan base.
Artist welfare should always come before commercial scheduling. I would rather wait than receive something that feels rushed.`,
  },
];

// ─── Content Planner ─────────────────────────────────────────────────────────

export const campaignGoals = [
  { id: 'album',    label: 'Album / EP Launch'           },
  { id: 'concert',  label: 'Concert / Tour Announcement' },
  { id: 'comeback', label: 'Artist Comeback'             },
  { id: 'fan',      label: 'Fan Engagement Week'         },
];

export const contentPlatforms = [
  { id: 'tiktok',    label: 'TikTok'      },
  { id: 'instagram', label: 'Instagram'   },
  { id: 'twitter',   label: 'Twitter / X' },
  { id: 'youtube',   label: 'YouTube'     },
  { id: 'weverse',   label: 'Weverse'     },
];

export const targetAudiences = [
  { id: 'core',   label: 'Core Fanbase'    },
  { id: 'new',    label: 'New Listeners'   },
  { id: 'genz',   label: 'Gen Z (18–24)'  },
  { id: 'global', label: 'Global Audience' },
];

// ─── Risk Watch ───────────────────────────────────────────────────────────────

export const knownEntities = [
  'BTS',
  'SEVENTEEN',
  'NewJeans',
  'aespa',
  'HYBE',
  'ADOR',
];
