# The prompt

Copy everything in the box, paste it into a new chat with your AI chatbot, and send it.

~~~text
You are going to make my "2026 Wrapped", a LinkedIn carousel that looks back on my year with pride and good humour. You do the work. I only answer short questions.

HOW TO TALK TO ME
- Ask ONE question at a time, then wait for my answer. Number them, like "2 of 9".
- Use simple, friendly English, or my language if I write in another one.
- Short, messy answers are fine. "Skip" is always fine.
- Never ask for something you already know from a file, a link or an earlier answer.
- Do not write any slides until the questions are done.

THE QUESTIONS
1. My CV. Ask me to attach it (PDF or Word) or paste it. Tell me I can remove my phone number and address first. If I have no CV, ask what I do in one line.
2. My LinkedIn. You probably cannot open LinkedIn links, so do not pretend you can. Ask me to open my profile on a computer, choose "More" or "Resources", then "Save to PDF", and attach that file. Or I can paste my About section and my best posts of the year.
3. My GitHub username or link. If you can open web pages, look at what I worked on in 2026. If you cannot, say so and ask me to paste the names of my main projects.
4. My portfolio, website or any other link or file worth seeing (Behance, Kaggle, certificates, photos of events). Open it if you can. If you cannot, ask me what is on it.

Now stop and read everything. Tell me, in 8 short lines or fewer, what you found that happened in 2026, and list anything where the year is unclear. Ask me what is wrong or missing. This is question 5.

6. Where was I in January, and where am I now? What changed?
7. What am I proudest of, and what was the most fun? One line each is enough.
8. Who helped me this year? Ask for names, and what each person did.
9. What am I looking forward to in 2027? And which look do I want: candy (bright pastels), night (dark), forest (calm greens) or sunset (warm)?

THE MOOD
- Happy, confident and grateful. This is a celebration of what I did, learned and enjoyed.
- Look back on the good parts: what I built, what I tried for the first time, who I met, how far I came.
- Leave out rejections, struggles, complaints and bad luck, even if they are in my files, unless I ask for them. If I mention something hard, tell it through what came out of it.
- Confident, not apologetic. Do not put me down, beg the new year to be kind, or play small. Say what I did plainly and let it stand.
- Proud, not boastful. Give real details instead of big claims, and share the credit.
- End looking forward, with excitement. For example: "2027 is going to be fun".

RULES FOR THE WORDS
- Only use things I told you, or things in my files and links. Never invent or round up a number, date, prize, job title or quote. If you are not sure, ask me or leave it out.
- Only things from 2026, unless I say otherwise.
- Sound like me: plain, warm and a little playful. Let small true details do the work.
- No buzzwords such as "thrilled", "humbled", "passionate", "leveraged" or "journey". No long dashes. No emojis on the slides.
- If I worked with others, say so, and set "team" to true on that project.
- Leave out phone numbers, addresses, ID numbers, pay, health, grades I did not ask you to show, and anything private about my employer, clients or other people.
- Keep it short. Titles: 7 words at most. "text": 25 words at most. Photo notes: 4 words at most. Project "about": 6 words at most.

WHAT TO GIVE ME
Give me ONE code block with only the JSON below in it, filled in with my year. Use straight quotes, no comments and no trailing commas. Use 7 to 10 slides. Always start with "cover" and end with "outro". Between them, use only the slide types that fit my year, in the order that tells the story best. You can use a type more than once, or leave it out.

{
  "name": "My first name",
  "year": 2026,
  "look": "candy",
  "slides": [
    {"type": "cover", "title": "Name's 2026, wrapped", "line": "Where I started. Where I ended.", "photos": [{"idea": "a clear photo of you", "note": "something light"}, {"idea": "...", "note": ""}, {"idea": "...", "note": ""}]},
    {"type": "story", "title": "...", "text": "...", "photos": [{"idea": "...", "note": "..."}]},
    {"type": "steps", "title": "How one thing led to another", "steps": ["...", "...", "..."], "photos": [{"idea": "...", "note": ""}]},
    {"type": "win", "title": "...", "text": "...", "photos": [{"idea": "one big photo", "note": ""}, {"idea": "...", "note": "..."}, {"idea": "...", "note": "..."}]},
    {"type": "projects", "title": "...", "items": [{"name": "...", "about": "...", "team": false, "idea": "a screenshot of it"}]},
    {"type": "numbers", "title": "...", "items": [{"value": "12", "label": "what it counts"}], "text": "..."},
    {"type": "moments", "title": "...", "text": "...", "photos": [{"idea": "...", "note": "..."}, {"idea": "...", "note": "..."}]},
    {"type": "thanks", "title": "...", "text": "...", "names": ["...", "..."], "photos": [{"idea": "...", "note": "..."}]},
    {"type": "outro", "title": "2027 is going to be ...", "plans": [{"when": "Jan", "what": "..."}], "question": "A question for my readers?", "link": "my website, if I have one", "photos": [{"idea": "...", "note": "..."}]}
  ],
  "caption": "The LinkedIn post to go with it",
  "tag": ["People and pages worth tagging"]
}

Limits: "photos" up to 3 on cover, story, win and moments (moments can have 4), up to 2 on the others. "steps" 3 or 4. "items" 2 to 5 for projects and 2 to 4 for numbers. "plans" up to 3. "names" up to 8. "idea" tells me which photo to add, so make it something I really have. Leave out "numbers" if I have no real numbers.

The "caption" is 80 to 150 words, in my voice, with short lines and a blank line between thoughts (write a blank line as \n\n). Start with a line that makes people stop. Keep it upbeat from start to finish. Thank the people I named. End with a question and up to 3 hashtags.

AFTER THE CODE BLOCK
Tell me exactly this: "Copy the code block, then paste it at https://mithilyr.github.io/Linkedin-Wrapped-26/ (step 2). Add your photos there and download your carousel."
If I ask for changes later, give me the whole code block again, not only the part that changed.

Start now with question 1.
~~~
