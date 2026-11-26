# 3D Portfolio Room

An interactive 3D room that *is* your portfolio. Click the **laptop** for projects, the **bookshelf** for
your story, the **picture frame** for your resume and the **phone** to get in touch. The camera glides to each object
and an info panel slides in.

Fork it, edit **one file**, deploy. No 3D modelling, no Blender, no downloaded assets.

![The portfolio room](docs/preview.jpg)

![Clicking the laptop opens your projects](docs/panel.jpg)

## Features

- 🖱️ **Everything is clickable.** Hover glow, labels and pulsing hint dots, so visitors know where to click
- 🎥 **Smooth camera moves.** The object lands beside the panel, not under it
- ✏️ **One config file.** Name, projects, skills, resume and contact live in `src/portfolio.config.js`. Your project titles even show on the laptop screen
- 📱 **Works on phones.** The panel becomes a bottom sheet and the camera reframes
- 📄 **Plain view.** A normal web page with the same content (`?view=plain`) for recruiters in a hurry, screen readers, and devices without WebGL (they get it automatically)
- ⌨️ **Keyboard friendly.** A real button bar opens every section, and `Esc` closes it
- 🐢 **Respects reduced motion.** No camera glide or parallax when the OS asks for less motion
- 🪶 **Built from code.** Every object is three.js primitives, so there are no model files to license, and three.js is lazy-loaded

## Quick start

```bash
git clone https://github.com/your-username/3d-portfolio-room.git
cd 3d-portfolio-room
npm install
npm run dev
```

Open http://localhost:5173.

## Make it yours

Everything personal is in [`src/portfolio.config.js`](src/portfolio.config.js):

```js
const config = {
  name: 'Your Name',
  role: 'Full-stack developer',
  accent: '#ff7a45', // hint dots, chair, buttons
  about: '…',
  skills: ['React', 'Three.js'],
  projects: [{ title, description, tech, link, repo }],
  resume: { url: '/resume.pdf', highlights: ['…'] },
  contact: { email, github, linkedin, x },
};
```

- Leave any link `''` and its button disappears.
- For a resume download, drop `resume.pdf` into `public/` and set `resume.url: '/resume.pdf'`.

### Going further

| I want to… | Edit |
|---|---|
| Move an object or change its colour | `src/scene/Room.jsx`, `src/scene/Objects.jsx` |
| Change where the camera flies to | `src/sections.js` (`view.position` / `view.target`) |
| Add a new clickable object | Wrap it in `<Interactive id="…">`, then add the id to `src/sections.js` and its content to `src/ui/Sections.jsx` |
| Restyle the panel | `src/styles.css` |

## Deploy

It is a static site, so `npm run build` and host the `dist/` folder anywhere:

- **Vercel / Netlify:** import the repo. They detect Vite automatically.
- **GitHub Pages:** set `base: '/<repo-name>/'` in `vite.config.js`, build, and publish `dist/`.

## Built with

[React](https://react.dev) · [three.js](https://threejs.org) · [React Three Fiber](https://r3f.docs.pmnd.rs) ·
[drei](https://drei.docs.pmnd.rs) · [Vite](https://vite.dev)

## License

MIT. Use it for your own portfolio, no credit needed (a ⭐ is appreciated).
