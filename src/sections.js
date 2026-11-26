// Each section is one clickable object in the room.
// `view` is where the camera flies to when the object is clicked.

export const OVERVIEW = {
  position: [4.4, 3.5, 4.8],
  target: [-0.5, 1.0, -1.0],
};

export const SECTIONS = [
  {
    id: 'projects',
    label: 'Projects',
    object: 'Laptop',
    view: { position: [-0.15, 1.62, -1.9], target: [-0.25, 0.88, -2.62] },
  },
  {
    id: 'about',
    label: 'About',
    object: 'Bookshelf',
    view: { position: [-0.6, 1.55, -0.5], target: [-2.75, 1.15, -1.25] },
  },
  {
    id: 'resume',
    label: 'Resume',
    object: 'Picture frame',
    view: { position: [0.1, 1.85, -1.05], target: [0.1, 1.85, -2.98] },
  },
  {
    id: 'contact',
    label: 'Contact',
    object: 'Phone',
    view: { position: [0.58, 1.12, -2.02], target: [0.5, 0.76, -2.42] },
  },
];

export const sectionById = (id) => SECTIONS.find((s) => s.id === id);
