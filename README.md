# Usage

From the ROOT directory:

## Run both frontend and backend together
`npm run dev`

## Or run them individually:

`npm run dev:frontend`

`npm run dev:backend`

## Install a package in frontend workspace
`npm install axios --workspace=frontend`

## Install a package in backend workspace
`npm install @nestjs/typeorm --workspace=backend`


## Your Final Structure
```
bugflow-imp/                         ← Root (run commands here)
├── package.json                     ← ✅ Already correct!
├── node_modules/                    ← Shared workspace modules
├── product-plan/                    ← Copy Design OS export here
│
├── frontend/
│   ├── package.json                 ← name: "frontend"
│   ├── node_modules/                ← Frontend-specific modules
│   ├── src/
│   ├── vite.config.ts
│   └── tailwind.config.js
│
└── backend/
    ├── package.json                 ← name: "backend"
    ├── node_modules/                ← Backend-specific modules
    ├── src/
    └── nest-cli.json

```
## Terminal Output Style

change output style with these scripts:

- Default: `"dev": "concurrently \"npm:dev:*\""`


- Colored: `"dev": "concurrently -c \"blue,green\" \"npm:dev:*\""`

- Colored and Bolded: `"dev": "concurrently -n \"FRONTEND,BACKEND\" -c \"magenta.bold,green.bold\" \"npm run dev:frontend\" \"npm run dev:backend\""`

