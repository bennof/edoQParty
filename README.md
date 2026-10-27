# Edo Jeopardy

A classroom Jeopardy-style quiz game built with Svelte, TypeScript, and Vite.

## Features

- Load all quiz files from the `public/quizzes/` directory.
- Import additional quizzes as JSON files.
- Add teams, reveal questions and answers, award points, and review final scores.
- Switch the interface between German and English. The selected language is saved in the browser.
- Quiz content is kept as authored; only the application interface is translated.

## Getting started

Install dependencies and start the development server:

```sh
npm install
npm run dev
```

## Quiz data format

Place quiz files (`*.json`) in `public/quizzes/`. A file can contain a collection, which maps quiz names to a quiz:

```json
{
  "Example quiz": {
    "categories": [
      {
        "title": "Example category",
        "questions": [
          {
            "value": 100,
            "question": "Example question?",
            "answer": "Example answer"
          }
        ]
      }
    ]
  }
}
```

Each quiz needs at least one category, and each category needs at least one question. Names, titles, questions, and answers must not be blank. Question values must be finite, positive numbers. Team names must be unique.

A file (in the directory or imported in the app) can contain either a collection in this format or one quiz object. For a single quiz, the filename (without `.json`) becomes its name. If a quiz name already exists, the filename is appended, e.g. `Physik (more)`. Files are loaded in alphabetical order. Files that cannot be loaded are skipped and listed on the game selection screen.

## Deployment with nginx

The app only uses relative paths, so the contents of `dist/` can be mounted at any location (e.g. `/jeopardy/` or `/schule/spiele/jeopardy/`). Open it with a trailing slash; if it is opened without one, the page adds it.

The app reads the quiz list from `quizzes/index.json` (relative to the app). This is not a real file: nginx answers it with the JSON directory listing of `quizzes/`:

```nginx
location = /jeopardy {
    return 301 /jeopardy/;
}

location /jeopardy/ {
    alias /var/www/edoJeopardy/;
    index index.html;
}

location /jeopardy/quizzes/ {
    alias /var/www/edoJeopardy/quizzes/;
    autoindex on;
    autoindex_format json;
    # quizzes/index.json -> JSON listing of quizzes/
    rewrite ^(.*/quizzes/)index\.json$ $1 break;
}
```

Add or remove quizzes by copying `*.json` files into that directory; no rebuild is needed. During `npm run dev` and `npm run preview`, a small Vite plugin generates `quizzes/index.json` in the same format on every request, so there is no file to maintain. An `index.json` in the listing is never loaded as a quiz.

## Checks

```sh
npm test
npm run check
npm run build
```

## License

This project is licensed under the MIT License. See [LICENSE](./LICENSE).

Question dialogs support keyboard navigation: use Tab to select controls, Enter or Space to activate them, and Escape to close the question without awarding points.
