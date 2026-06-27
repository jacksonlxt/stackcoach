# StackCoach

StackCoach is a Dota 2 coding prompt coach for Java learners. It helps learners copy a strong ChatGPT prompt that turns Java concepts into familiar Dota 2 analogies.

## Product Direction

The app does not try to replace ChatGPT or become a full lesson platform. It helps learners start better coaching sessions by choosing a Java topic, learner level, and Dota 2 role lens.

## MVP Scope

- Java-only prompt generator
- Dota 2 role lenses: carry, support, mid, offlane, roaming / jungle
- Topics: variables, methods, if statements, loops, classes, objects, arrays, ArrayList
- Copyable ChatGPT prompt
- Open ChatGPT link
- Local copy count, last copied topic, and last copied date
- Responsive minimalist interface with neutral surfaces, subtle borders, and restrained accent color
- Suggested public repo name: `stackcoach`
- Suggested GitHub Pages shape: `https://YOUR_GITHUB_USERNAME.github.io/stackcoach/`

## Long-Term Roadmap

1. Add prompt templates for debugging, project ideas, and code review.
2. Add a small history of copied prompts.
3. Add optional language choices after Java is working well.
4. Add shareable prompt links with topic and role preselected.
5. Add analytics only after the local MVP proves that learners copy prompts.
6. Keep future features aligned with the coach identity: explain prompts, debug prompts, quiz prompts, project idea prompts, saved prompt history, and shareable prompt links.

## Build Notes

This prototype is plain HTML, CSS, and JavaScript. It uses `localStorage` for local prompt-copy progress and does not use accounts, a backend, or the OpenAI API.
