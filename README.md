# Cameron Potter | Engineering Portfolio

This repository holds the code for my mechanical engineering portfolio:

**https://cameronpotter564.github.io**

I study Mechanical Engineering at Georgia Tech and am Manufacturing Lead for HyTech Racing, Georgia Tech's Formula SAE team. The site shows my experience and the projects I've worked on.

## Projects

- **Torsional Rigidity Jig**: a test jig that measures how stiff our Formula SAE chassis is, so we can check our simulations and welding processes.
- **Controller Data Logger**: relay and analog logging for an industrial controller during my internship at Heatcraft.
- **ME 2110 Competition Robot**: lead designer of a competition robot for a Georgia Tech design class.
- **KSU Motorsports**: a year as Manufacturing Lead for Kennesaw State's Formula SAE team, including a front wing redesign that came out 3 times stiffer.
- **Stream Deck**: a custom macro keypad with my own circuit design and software (in progress).

## Where things live

| What | File |
| --- | --- |
| Home page text (intro, experience, project cards, about) | `src/index.html` |
| One page per project | `src/projects/<project>.html` |
| Curiosities page (linked only from the home page footer) | `src/curiosities/index.html` |
| One infographic page per curiosity | `src/curiosities/<topic>.html` |
| Photos and resume | `src/assets/` (project photos in `src/assets/projects/`) |
| Colors and layout | `src/sass/_site.scss` and `src/project-page.scss` |

To change the order of the project cards on the home page, move a whole block between its `START project` and `END project` comments in `src/index.html`.

## How the site gets published

Every time a change is merged into the `master` branch, GitHub Actions builds the site and publishes it to GitHub Pages automatically (see `.github/workflows/deploy.yml`). It usually goes live within a minute or two. If you still see the old version, press Ctrl+Shift+R (Cmd+Shift+R on a Mac) to force a fresh load.

## Running it on your own computer

You need [Node.js](https://nodejs.org/) version 20.

```bash
npm install      # download the tools the site needs (first time only)
npm start        # preview at http://localhost:1234 while you edit
npm run build    # build the final site into the dist/ folder
```

## Credits

Built on the [Simplefolio](https://github.com/cobiwave/simplefolio) template by [Jacobo Martinez](https://github.com/cobiwave), used under the MIT License (see [LICENSE.md](LICENSE.md)). Built with [Parcel](https://parceljs.org/), [Sass](https://sass-lang.com/) and [ScrollReveal.js](https://scrollrevealjs.org/).
