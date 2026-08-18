# To Do List Solaris: Mission Queue

> A responsive task and project manager that combines practical productivity workflows with the refined visual language of the Solaris universe.

[![MIT License](https://img.shields.io/badge/License-MIT-d5a73f.svg)](./LICENSE)

[Live Demo](https://progritit.github.io/to_do_list/) · [GitHub Repository](https://github.com/progritit/to_do_list)

## Preview

![To Do List Solaris: Mission Queue desktop and mobile interface preview](./design/previews/todolist_preview.png)

## Overview

To Do List Solaris: Mission Queue is a browser-based single-page application for organizing missions across projects, deadlines, priorities, and workflow statuses. It provides focused views for the work due today, upcoming missions, the complete queue, and finished work.

The application was created for [The Odin Project's Todo List assignment](https://www.theodinproject.com/lessons/node-path-javascript-todo-list). It fulfills the project's object-oriented design, modular architecture, project organization, date handling, and persistent-storage requirements while expanding the conventional todo-list experience with a distinctive celestial executive-planner identity.

The project is implemented entirely on the frontend. It does not require a backend, account, or external database.

## Key Features

### Mission management

- Create, inspect, edit, complete, and delete missions.
- Record a title, description, due date, priority, status, notes, and project assignment.
- Move missions between **Todo**, **In Progress**, and **Completed** statuses.
- Distinguish high, medium, and low priorities with compact labels, icons, and color accents.
- Display contextual progress summaries and purpose-built empty states.

### Project management

- Use **Inbox** as the permanent default project.
- Create, rename, describe, and delete custom projects.
- Protect Inbox from being renamed or deleted.
- Reassign a deleted project's missions to Inbox instead of deleting them.

### Smart views and discovery

- Navigate between **Today**, **Upcoming**, **All Missions**, and **Completed** views.
- Separate overdue and current missions in the Today view.
- Group upcoming missions chronologically for easier planning.
- Search across mission and project information.
- Filter missions by status and priority.
- Sort missions by completion state, due date, priority, and title.

### Persistence and interface

- Save every project and mission mutation to `localStorage`.
- Restore `Project` and `Todo` class instances when stored JSON is loaded.
- Handle missing, empty, and corrupted stored data without crashing the interface.
- Adapt the workspace, sidebar, task rows, forms, and controls across desktop, tablet, and mobile layouts.
- Provide labeled forms, visible keyboard focus, confirmation dialogs, and non-color status cues.

## Technology Stack

| Technology | Role |
| --- | --- |
| HTML5 | Semantic document structure and application entry template |
| CSS3 | Responsive layouts, component styling, transitions, and the Solaris visual system |
| Vanilla JavaScript | Models, application state, DOM rendering, forms, filtering, and interactions |
| Webpack 5 | Development server, asset processing, and production bundling |
| npm | Dependency and project-script management |
| [`date-fns`](https://date-fns.org/) | ISO date parsing, comparison, grouping, and display formatting |
| Web Storage API | Browser-local persistence through `localStorage` |
| Git and GitHub | Version control and source hosting |
| GitHub Pages | Static production deployment |

## Architecture

The codebase separates domain logic, application state, persistence, data selection, and DOM concerns. Models and state operations do not depend on the interface, allowing the application's behavior to remain independent from its presentation.

| Layer | Responsibility |
| --- | --- |
| `models/` | Defines validated `Todo` and `Project` instances and their entity-level behavior |
| `state/ApplicationState.js` | Owns projects and missions, applies CRUD operations, protects Inbox, and notifies subscribers after mutations |
| `ui/taskSelectors.js` | Derives smart views, chronological groups, searches, filters, sorting, and date presentation |
| `ui/AppShell.js` | Renders the responsive application shell, navigation, projects, progress information, and mission rows |
| `ui/forms.js` | Produces task, project, and deletion-confirmation form markup and validates submitted values |
| `ui/formController.js` | Coordinates modal behavior and translates form interactions into state mutations |
| `storage/localStorage.js` | Serializes state, reloads stored data, reconstructs class instances, and handles invalid stored values safely |
| `index.js` | Loads the initial state, connects persistence, and mounts the application |

The principal data flow is:

`User interaction → Application state mutation → State notification → localStorage save → UI rerender`

Because JSON cannot preserve class methods, stored objects are passed back through the application state and model constructors during loading. The storage layer also keeps defensive backup and recovery values so malformed data does not cause the application to fail during startup.

### Project structure

```text
.
├── design/
│   └── previews/
├── src/
│   ├── assets/
│   │   ├── branding/
│   │   ├── decorations/
│   │   ├── fonts/
│   │   └── icons/
│   ├── config/
│   │   └── appConfig.js
│   ├── models/
│   ├── state/
│   │   └── ApplicationState.js
│   ├── storage/
│   │   └── localStorage.js
│   ├── ui/
│   │   ├── AppShell.js
│   │   ├── formController.js
│   │   ├── forms.js
│   │   └── taskSelectors.js
│   ├── constants.js
│   ├── index.js
│   ├── styles.css
│   └── template.html
├── webpack.common.js
├── webpack.dev.js
├── webpack.prod.js
├── package.json
└── LICENSE
```

## Getting Started

### Prerequisites

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) with npm

No environment variables are required.

### Installation

Clone the repository and enter the project directory:

```bash
git clone https://github.com/progritit/to_do_list.git
cd to_do_list
```

Install the project dependencies:

```bash
npm install
```

Start the Webpack development server:

```bash
npm run dev
```

Webpack will open the application in the browser and update it as source files change.

### Production build

Create an optimized build in `dist/`:

```bash
npm run build
```

To inspect the generated files through a local static server, Python 3 can optionally be used:

```bash
python3 -m http.server 4173 --directory dist
```

Then visit `http://localhost:4173`.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Webpack development server with development settings |
| `npm run build` | Generates an optimized production bundle in `dist/` |
| `npm run predeploy` | Builds the project automatically before deployment |
| `npm run deploy` | Publishes the contents of `dist/` to the `gh-pages` branch |

The project does not currently define an automated test command.

## Usage

1. Select **Inbox** or create a custom project from the sidebar.
2. Choose **Add Mission** and complete the mission form.
3. Open a mission to edit its details, assignment, priority, due date, or status.
4. Use the completion control to finish or reopen a mission.
5. Navigate through Today, Upcoming, All Missions, and Completed to change planning context.
6. Enter text in **Search missions** or apply status and priority filters to narrow the visible queue.
7. Edit a project's information from its project view when needed.
8. Confirm deletion actions before removing a mission or project. Missions assigned to a deleted project are moved safely to Inbox.

## Data Persistence and Limitations

Application data is stored locally under the website's origin using the browser's `localStorage`. This makes the project useful without a server while keeping its architecture aligned with the scope of The Odin Project assignment.

The storage model has a few deliberate limitations:

- Data belongs to the browser profile and origin where it was created.
- Missions are not synchronized between browsers, devices, local development, and the deployed website.
- Incognito or private windows use separate temporary storage.
- Closing all private windows or clearing site data can remove the corresponding saved missions.
- The application does not provide accounts, authentication, a backend, cloud synchronization, or notifications.

## Testing and Quality Checks

The current project uses manual functional and interface testing rather than an automated test suite. The completed checks cover:

- Creating, editing, completing, reopening, and deleting missions.
- Creating, renaming, and deleting projects.
- Preserving Inbox and moving missions there when their project is deleted.
- Refreshing after project and mission mutations to verify persistence.
- Starting with missing or empty `localStorage` data.
- Recovering safely from malformed stored JSON.
- Today, overdue, upcoming, all-mission, and completed collections.
- ISO due-date handling, chronological grouping, and sorting.
- Search and combined status and priority filters.
- Filtered and project-specific empty states.
- Required-field feedback and deletion confirmations.
- Keyboard navigation, labeled fields, visible focus states, and modal interactions.
- Layout behavior and horizontal-overflow checks across desktop, tablet, and mobile viewport widths.
- Successful development and optimized production builds.

## Deployment

Webpack creates the production bundle and prepares imported styles, fonts, icons, and images for static hosting. The project is deployed to GitHub Pages with:

```bash
npm run deploy
```

The `predeploy` lifecycle builds the latest source before the `dist/` directory is published to the `gh-pages` branch.

## Design and Accessibility

Mission Queue interprets the Solaris universe as a **celestial executive planner**: deep eclipse navy and charcoal-plum foundations, warm ivory mission surfaces, champagne-gold structure, coral urgency, amber medium priority, and sage completion states. Editorial serif headings are paired with a readable sans-serif interface typeface, with orbital decorations used sparingly so task scanning remains the priority.

The interface provides responsive desktop, tablet, and mobile arrangements, including a collapsible sidebar and compact mobile navigation. Native controls, semantic headings, explicit form labels, keyboard focus treatments, and contextual validation support interaction beyond pointer input. Priority, status, overdue, and completion states combine text or icons with color instead of relying on color alone.

## Future Improvements

Potential additions beyond the current MVP include:

- Mission subtasks and checklists.
- Drag-and-drop ordering.
- Optional reminders and notifications.
- Accounts and cross-device cloud synchronization.
- Automated unit and interface testing.

## Credits

- Assignment and learning requirements: [The Odin Project](https://www.theodinproject.com/lessons/node-path-javascript-todo-list)
- Date utilities: [`date-fns`](https://date-fns.org/)
- Typography: [Cormorant Garamond](https://fonts.google.com/specimen/Cormorant+Garamond) and [Inter](https://fonts.google.com/specimen/Inter)
- Interface identity, custom visual assets, and development: [Clebson Web Dev](https://github.com/progritit)

## License

This project is available under the [MIT License](./LICENSE).
