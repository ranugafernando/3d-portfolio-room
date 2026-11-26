// ─────────────────────────────────────────────────────────────
//  This is the only file you need to edit to make the room yours.
// ─────────────────────────────────────────────────────────────

const config = {
  name: 'Your Name',
  role: 'Full-stack developer',
  tagline: 'I build fast, friendly web apps and the occasional 3D thing.',

  // Used for the clickable hint dots, screen glow and buttons.
  accent: '#ff7a45',

  // Bookshelf → About
  about:
    'I am a developer who likes turning rough ideas into products people enjoy using. ' +
    'Lately I have been working with React, Node.js and Three.js.',
  skills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Three.js', 'MongoDB', 'Java', 'Python'],

  // Laptop → Projects (the first few titles also appear on the laptop screen)
  projects: [
    {
      title: 'Project One',
      description: 'A short sentence on what it does and why it is interesting.',
      tech: ['React', 'Node.js'],
      link: 'https://example.com',
      repo: 'https://github.com/your-username/project-one',
    },
    {
      title: 'Project Two',
      description: 'Another project. Keep it to one or two lines.',
      tech: ['Three.js', 'Vite'],
      link: '',
      repo: 'https://github.com/your-username/project-two',
    },
    {
      title: 'Project Three',
      description: 'Leave link or repo empty to hide that button.',
      tech: ['Python'],
      link: '',
      repo: '',
    },
  ],

  // Picture frame → Resume. Put your PDF in /public and set the path, or leave '' to hide the button.
  resume: {
    url: '',
    highlights: [
      '2024 – now · Software Engineer, Company Name',
      '2022 – 2024 · Junior Developer, Another Company',
      'BSc Computer Science, Your University',
    ],
  },

  // Phone → Contact. Leave any of these '' to hide it.
  contact: {
    email: 'you@example.com',
    github: 'https://github.com/your-username',
    linkedin: 'https://www.linkedin.com/in/your-username',
    x: '',
  },
};

export default config;
