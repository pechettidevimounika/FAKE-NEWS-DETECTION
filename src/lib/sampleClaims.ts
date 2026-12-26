import type { SampleClaim } from '../../shared/types';

export const SAMPLE_CLAIMS: SampleClaim[] = [
  {
    id: 'sample-science',
    category: 'Science',
    mode: 'claim',
    title: 'Humans only use 10% of their brains',
    content:
      'Scientists confirmed last year that humans only use 10 percent of their brain capacity, and taking a newly discovered herbal capsule unlocks the remaining 90 percent within weeks.',
  },
  {
    id: 'sample-history',
    category: 'Environment',
    mode: 'claim',
    title: 'Global renewable electricity milestone',
    content:
      'According to energy agency reports from 2024, renewable energy sources including wind, solar, and hydro generated more than 30 percent of the world’s electricity for the first time in recorded history.',
  },
  {
    id: 'sample-article',
    category: 'Public Policy',
    mode: 'article',
    title: 'Viral post with urgent framing',
    content:
      'BREAKING: Officials are secretly rushing an emergency law tonight to BAN all cash transactions nationwide by the end of the month! Share this before they delete it — a friend who works downtown confirmed banks are already shutting down ATMs permanently starting Monday.',
  },
  {
    id: 'sample-url',
    category: 'Technology',
    mode: 'url',
    title: 'Verify a Wikipedia overview page',
    content: 'https://en.wikipedia.org/wiki/James_Webb_Space_Telescope',
  },
];
