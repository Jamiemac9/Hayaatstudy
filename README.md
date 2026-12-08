# HayaatStudy

A playful SATs (Key Stage 2, Year 6) study app for Hayaat, age 10.

- **Ways to learn:** Play (lessons with stars), Learn (step-by-step explainers with worked examples and "watch out" tips), Quick check, and My map.
- **Find her way:** a short "What works for you?" check picks a style and highlights the best mode.
- **My map:** where she is in each topic, with focus areas.
- **Grown-up area (PIN):** marks written answers, shows progress and accuracy trends, and switches the Pomodoro timer on or off. Only a grown-up can switch it on.
- **Learn hub:** explainers plus links to outside resources (BBC Bitesize, Doodle Learning, CGP).

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Progress is saved in the browser on that device. Use the grown-up area to download a backup.

## Structure

- `index.html`: the page shell
- `css/styles.css`: styling
- `js/questions.js`: the question bank (maths is generated, reading and grammar are fixed banks)
- `js/learn.js`: explainers, traps and resource links
- `js/app.js`: learning path, lessons, modes, map, Pomodoro
- `js/parent.js`: grown-up dashboard, marking and settings
