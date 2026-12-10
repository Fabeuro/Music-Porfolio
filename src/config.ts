/**
 * Site-wide settings. Edit these first: they feed the header, footer,
 * about page, contact page and SEO tags.
 */
export const site = {
  name: 'Mathéo Mourot',
  role: 'Game Composer & Sound Designer',
  tagline: 'Helping bring your world to life',
  description:
    'Portfolio of Mathéo Mourot, game composer, sound designer and game developer based in Los Angeles.',
  location: 'Los Angeles, CA',
  email: 'matheo.fmourot@gmail.com',

  /** Short status line shown on the home and contact pages. Set to '' to hide. */
  availability: 'Open for commissions from early 2027',

  /**
   * Where the contact form sends messages. FormSubmit (formsubmit.co) emails each message to the
   * address in the URL; the very first message sends you an "Activate Form" link to click once.
   * Leave empty and the contact form opens the visitor's email app instead.
   */
  formEndpoint: 'https://formsubmit.co/ajax/matheo.fmourot@gmail.com',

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
