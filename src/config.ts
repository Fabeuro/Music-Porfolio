/**
 * Site-wide settings. Edit these first: they feed the header, footer,
 * about page, contact page and SEO tags.
 */
export const site = {
  name: 'Mathéo Mourot',
  role: 'Game Composer & Sound Designer',
  tagline: 'Music for films, games and late-night headphones.',
  description:
    'Portfolio of Mathéo Mourot, game composer, sound designer and game developer based in Los Angeles.',
  location: 'Los Angeles, CA',
  email: 'matheo.fmourot@gmail.com',

  /** Short status line shown on the home and contact pages. Set to '' to hide. */
  availability: 'Open for commissions from early 2027',

  /**
   * Optional form backend (e.g. a Formspree endpoint like https://formspree.io/f/abcd1234).
   * Leave empty and the contact form opens the visitor's email app instead.
   */
  formEndpoint: '',

  socials: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/matheo-mourot/' },
    { label: 'Instagram', url: 'https://www.instagram.com/carbon_dev/' },
    { label: 'YouTube', url: 'https://www.youtube.com/@CarbonDev' },
  ],
};

export const nav = [
  { label: 'Work', href: '/projects' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];
