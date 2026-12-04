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
    view: { position: [-0.15, 1.66, -1.9], target: [-0.25, 0.92, -2.62] },
  },
  {
    id: 'about',
    label: 'About',
    object: 'Bookshelf',
    view: { position: [-0.4, 1.55, -0.5], target: [-2.7, 1.1, -1.25] },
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
    view: { position: [0.58, 1.16, -1.92], target: [0.5, 0.8, -2.32] },
  },
];

export const sectionById = (id) => SECTIONS.find((s) => s.id === id);
