# TaskFlow

TaskFlow is a portfolio project for learning how to design and build a workflow management app. The starter experience is an original, responsive task dashboard; it uses the screenshots as broad product inspiration, not as a visual template.

## What works today

- View seeded tasks in a three-stage board or a compact list.
- Create tasks with a project, due date, and priority.
- Move tasks between To do, In progress, and Done, or remove them.
- Search task titles, details, and projects; filter by project.
- Keep tasks in browser local storage between visits.
- Use the layout on narrow screens with a collapsible navigation panel.

The current version is a frontend learning milestone. It has no account system or remote API yet; browser-local tasks are specific to the current browser.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To create and check a production build:

```sh
npm run lint
npm run build
npm run preview
```

## Learning roadmap

1. Add focused component and browser tests for task workflows.
2. Introduce a REST API and database, then replace local storage with API-backed data.
3. Add authentication, user roles, and task assignment.
4. Add automated checks and deployment with GitHub Actions.

## Stack

- React and TypeScript
- Vite
- Lucide icons
- Browser local storage for this first milestone
