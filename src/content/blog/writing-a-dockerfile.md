---
title: "Docker Basics: Writing a Dockerfile"
description: "The instructions you need for a first Dockerfile, why their order decides how fast it builds, and what belongs in .dockerignore."
date: 2026-07-07
tags: ["Docker", "Containers"]
series: "Docker Fundamentals"
seriesOrder: 2
---

A Dockerfile is a list of steps for building an image. Docker runs them from top to bottom and saves the result. Here is a complete one for a small Node.js application:

```dockerfile
FROM node:24-slim
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

USER node
EXPOSE 3000
CMD ["node", "src/index.js"]
```

## What each line does

| Instruction | Purpose |
|---|---|
| `FROM` | The image to start from |
| `WORKDIR` | The directory later instructions run in, created if needed |
| `COPY` | Copies files from your project into the image |
| `RUN` | Runs a command **while building**, such as installing packages |
| `USER` | The user that later steps and the container run as |
| `EXPOSE` | Documents the port the application listens on |
| `CMD` | The default command **when a container starts** |

`RUN` and `CMD` are the pair people mix up. `RUN` happens once, at build time, and its result is saved in the image. `CMD` happens every time a container starts.

`EXPOSE` doesn't open anything. You still need `-p` when you run the container.

## Build and run it

```bash
docker build -t todo-app .
docker run -d --name todo -p 3000:3000 todo-app
```

`-t` names the image. The `.` at the end is the **build context**, the directory Docker can copy files from. `COPY` can't reach anything outside it.

## Why the order matters

Each instruction that changes files creates a layer, and Docker caches layers between builds. A step is reused if neither the instruction nor its inputs have changed. Once one step has to run again, **every step after it runs again too**.

That's why the example copies the package files first and the rest of the code later. Compare it with the shorter version:

```dockerfile
COPY . .
RUN npm ci
```

Here any edit to any file invalidates the `COPY`, so every build reinstalls every dependency. In the first version, editing source code leaves the `npm ci` layer cached, and only a change to the package files triggers an install.

The rule: put what changes rarely at the top and what changes often at the bottom.

The cache has one blind spot. For `RUN`, Docker looks only at the text of the command, so it won't notice that a newer package has been released. To rebuild everything on a fresh base image:

```bash
docker build --pull --no-cache -t todo-app .
```

## Add a .dockerignore

`COPY . .` copies everything in the context, including things you don't want. A `.dockerignore` file next to the Dockerfile keeps them out:

```text
**/node_modules
.git
.env
```

This keeps builds small, and it keeps secrets such as `.env` out of the image. Deleting a secret in a later step doesn't help, because it's still stored in the earlier layer.

## Small habits worth having

- **Choose a small base image.** A `slim` or `alpine` variant has less to download and less to patch.
- **Don't run as root if you don't need to.** The official Node image includes a `node` user, which the example switches to. If the application writes files, that user needs permission on the directory.
- **Leave build tools behind.** A multi-stage build compiles in one stage and copies only the result into a clean final image.

## A common mistake: the shell form of CMD

These look equivalent:

```dockerfile
CMD node src/index.js
CMD ["node", "src/index.js"]
```

The first is the shell form. Docker runs it through `/bin/sh -c`, which puts a shell between Docker and your application. The stop signal may go to the shell and never reach your code, so `docker stop` waits 10 seconds and then kills it.

The second is the exec form. It runs your program directly, so it receives the signal. Use that one. The program still has to handle `SIGTERM` to shut down cleanly, but now it gets the chance.

Next: [volumes and bind mounts](/blog/docker-volumes-and-bind-mounts/), for data that has to outlive a container.

## Documentation

- [Write your first Dockerfile](https://docs.docker.com/get-started/docker-concepts/building-images/writing-a-dockerfile/)
- [How image layers and the build cache work](https://docs.docker.com/get-started/docker-concepts/building-images/understanding-image-layers/)
- [Building best practices](https://docs.docker.com/build/building/best-practices/)
