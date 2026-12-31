# LinkedIn Wrapped 26

**Make your own "2026 Wrapped" carousel for LinkedIn. Your AI chatbot asks a few questions and writes the slides. You add photos and post it.**

It looks back on the good parts: what you built, what you tried for the first time, and the people who made it fun.

### [Open the page and start](https://mithilyr.github.io/Linkedin-Wrapped-26/)

It's free. There is no account, no install and no API key. It works with ChatGPT, Claude, Gemini or any other chatbot.

![Four example slides for a made-up person called Amaya](docs/cover.png)

## How to make yours

1. **Copy the prompt.** Press **Copy the prompt** on the [page](https://mithilyr.github.io/Linkedin-Wrapped-26/), or copy it from [PROMPT.md](PROMPT.md).
2. **Send it to your chatbot** in a new chat, and answer its questions. Short answers are fine, and you can say "skip".
3. **Paste its answer** into the page. Your slides appear.
4. **Add your photos.** Tap a picture to change it. Any you leave empty keep a small drawing.
5. **Download the PDF** and post it on LinkedIn with **Add a document**. LinkedIn shows it as slides people can swipe. The page gives you a caption too.

![Slides on the page, with buttons to add photos and edit the words](docs/page.png)

## What the chatbot asks for

| | What to give it |
|---|---|
| **CV** | Attach the PDF or Word file. Remove your phone number and address first. |
| **LinkedIn** | On your profile, choose **More** or **Resources**, then **Save to PDF**, and attach that. Most chatbots can't open LinkedIn links. |
| **GitHub** | Your username. If your chatbot can't open web pages, paste your project names. |
| **Portfolio or other links** | Your website, Behance, Kaggle, certificates, anything you're proud of. |

Then it asks a few short things: where you were in January, what you're proudest of, what was the most fun, who helped you, and what you're looking forward to.

The prompt asks for a happy, confident tone. Want a different mood? Just tell your chatbot.

You don't need all of these. No GitHub? Skip it.

## Four looks

![The same slide in the candy, night, forest and sunset looks](docs/looks.png)

## Is it private?

- **The page never uploads anything.** Your words and photos stay in your browser. The words are saved on your device so you can come back later. Photos are not saved.
- **Your chatbot does see what you give it.** Leave out anything you don't want it to have.
- **Read every slide before you post.** Chatbots make mistakes. The prompt tells yours not to invent anything, but you are the one who knows.
- **Ask people** before you post their photo or name.

## If something goes wrong

- **"That answer can't be read."** Press **Copy the message**, send it to your chatbot, and paste the new answer.
- **Nothing downloads.** Apps like LinkedIn open links in their own small browser. Open the page in Chrome or Safari.
- **A photo won't open.** Use a JPG or PNG.

## Change it

It's plain HTML and JavaScript, with nothing to build. Download the repo and open `index.html`.

| File | What it does |
|---|---|
| `prompt.txt` | The questions and writing rules. Run `python sync.py` after you change it. |
| `draw.js` | The slides: colours, layouts and drawings |
| `app.js` | Reads the answer, handles photos, makes the PDF |

Ideas and fixes are welcome. Please don't put real CVs or photos in issues.

## Licence

[MIT](LICENSE). The fonts, [Bricolage Grotesque](fonts/bricolage-grotesque-LICENSE.txt) and [Gochi Hand](fonts/gochi-hand-LICENSE.txt), use the SIL Open Font License.

Made by [Mithil Rajapakse](https://github.com/mithilyr). Not connected with LinkedIn.
