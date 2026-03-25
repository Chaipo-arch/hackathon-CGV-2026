# Welcome to React Router!

A modern, production-ready template for building full-stack React applications using React Router.

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/remix-run/react-router-templates/tree/main/default)

## Features

- 🚀 Server-side rendering
- ⚡️ Hot Module Replacement (HMR)
- 📦 Asset bundling and optimization
- 🔄 Data loading and mutations
- 🔒 TypeScript by default
- 🎉 TailwindCSS for styling
- 📖 [React Router docs](https://reactrouter.com/)

# Architecture

```
hackathon
├─ backend-fastapi
│  ├─ main.py
│  └─ requirements.txt
├─ docker
│  ├─ frontend
│  │  └─ Dockerfile
│  ├─ nginx
│  │  └─ nginx.conf
│  └─ python
│     ├─ Dockerfile
│     └─ requirements.txt
├─ docker-compose.yml
├─ extension
│  ├─ background.js
│  ├─ content.js
│  ├─ icons
│  │  ├─ favicon.ico
│  │  ├─ icon128.png
│  │  ├─ icon16.png
│  │  ├─ icon32.png
│  │  └─ icon48.png
│  ├─ manifest.json
│  ├─ mockData.js
│  ├─ popup.css
│  ├─ popup.html
│  └─ popup.js
├─ frontend
│  ├─ .dockerignore
│  ├─ .react-router
│  │  └─ types
│  │     ├─ +future.ts
│  │     ├─ +routes.ts
│  │     ├─ +server-build.d.ts
│  │     └─ app
│  │        ├─ +types
│  │        │  └─ root.ts
│  │        └─ routes
│  │           └─ +types
│  │              ├─ Compare.ts
│  │              ├─ Dashboard.ts
│  │              ├─ home.ts
│  │              └─ SiteDetail.ts
│  ├─ app
│  │  ├─ app.css
│  │  ├─ assets
│  │  │  ├─ icon128.png
│  │  │  └─ icon16.png
│  │  ├─ components
│  │  │  ├─ Breadcrumb.jsx
│  │  │  ├─ Footer.jsx
│  │  │  ├─ Header.jsx
│  │  │  ├─ Layout.jsx
│  │  │  └─ Navbar.jsx
│  │  ├─ data
│  │  │  └─ mockData.js
│  │  ├─ root.tsx
│  │  ├─ routes
│  │  │  ├─ Compare.jsx
│  │  │  ├─ Dashboard.jsx
│  │  │  ├─ home.tsx
│  │  │  └─ SiteDetail.jsx
│  │  ├─ routes.ts
│  │  ├─ services
│  │  │  └─ api.js
│  │  └─ welcome
│  │     ├─ logo-dark.svg
│  │     ├─ logo-light.svg
│  │     └─ welcome.tsx
│  ├─ build
│  │  ├─ client
│  │  │  ├─ assets
│  │  │  │  ├─ chunk-UVKPFVEO-BwactrwG.js
│  │  │  │  ├─ entry.client-qDkKCGQ3.js
│  │  │  │  ├─ home-D4L3F3r3.js
│  │  │  │  ├─ logo-dark-BkaVeYbq.svg
│  │  │  │  ├─ logo-light-DjWqHNIw.svg
│  │  │  │  ├─ manifest-77effb02.js
│  │  │  │  ├─ root-Bdcqlaiy.css
│  │  │  │  └─ root-D7Q_xZGq.js
│  │  │  └─ favicon.ico
│  │  └─ server
│  │     └─ index.js
│  ├─ package-lock.json
│  ├─ package.json
│  ├─ public
│  │  └─ favicon.ico
│  ├─ react-router.config.ts
│  ├─ README.md
│  ├─ tsconfig.json
│  └─ vite.config.ts
└─ README.md

```

## Getting Started

### Installation

Install the dependencies:

```bash
npm install
```

### Development

Start the development server with HMR:

```bash
npm run dev
```

Your application will be available at `http://localhost:5173`.

## Building for Production

Create a production build:

```bash
npm run build
```

## Deployment

### Docker Deployment

To build and run using Docker:

```bash
docker build -t my-app .

# Run the container
docker run -p 3000:3000 my-app
```

The containerized application can be deployed to any platform that supports Docker, including:

- AWS ECS
- Google Cloud Run
- Azure Container Apps
- Digital Ocean App Platform
- Fly.io
- Railway

### DIY Deployment

If you're familiar with deploying Node applications, the built-in app server is production-ready.

Make sure to deploy the output of `npm run build`

```
├── package.json
├── package-lock.json (or pnpm-lock.yaml, or bun.lockb)
├── build/
│   ├── client/    # Static assets
│   └── server/    # Server-side code
```

## Styling

This template comes with [Tailwind CSS](https://tailwindcss.com/) already configured for a simple default starting experience. You can use whatever CSS framework you prefer.

---

Built with ❤️ using React Router.
