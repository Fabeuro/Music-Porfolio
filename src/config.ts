/**
 * Site-wide settings. Edit these first — they feed the header, footer,
 * about page, contact page and SEO tags.
 */
export const site = {
  name: 'Your Name',
  role: 'Composer & Producer',
  tagline: 'Music for films, games and late-night headphones.',
  description:
    'Portfolio of Your Name — composer and producer writing music for film, games and independent releases.',
  location: 'City, Country',
  email: 'hello@example.com',

  /** Short status line shown on the home and contact pages. Set to '' to hide. */
  availability: 'Open for commissions — early 2027',

  /**
   * Optional form backend (e.g. a Formspree endpoint like https://formspree.io/f/abcd1234).
   * Leave empty and the contact form opens the visitor's email app instead.
   */
  formEndpoint: '',

  socials: [
    { label: 'Spotify', url: 'https://open.spotify.com/' },
    { label: 'Bandcamp', url: 'https://bandcamp.com/' },
    { label: 'SoundCloud', url: 'https://soundcloud.com/' },
    { label: 'Instagram', url: 'https://instagram.com/' },
    { label: 'YouTube', url: 'https://youtube.com/' },
  ],
};

export const nav = [
  { label: 'Work', href: '/projects' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];
