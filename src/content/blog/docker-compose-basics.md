---
title: "Docker Basics: Docker Compose"
description: "Describe an application and its database in one file, start both with one command, and avoid the startup-order trap."
date: 2026-08-18
tags: ["Docker", "Containers"]
series: "Docker Fundamentals"
seriesOrder: 5
---

By now a simple application needs a network, a volume and two long `docker run` commands, typed in the right order. Docker Compose puts all of it in one file you can commit alongside the code.

## The file

Create `compose.yaml` in the project directory:

```yaml
services:
  web:
    build: .
    ports:
      - "127.0.0.1:3000:3000"
    environment:
      DATABASE_URL: postgres://postgres:change-me@db:5432/postgres
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:17
    environment:
      POSTGRES_PASSWORD: change-me
    volumes:
      - db-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  db-data:
```

Everything here has appeared earlier in this series:

- **Services** are the containers to run. `web` is built from the local [Dockerfile](/blog/writing-a-dockerfile/), and `db` uses a ready-made image.
- **Volumes** keep the data. `db-data` is a [named volume](/blog/docker-volumes-and-bind-mounts/).
- **Networks** aren't mentioned because you don't need to. Compose creates one for the project and connects every service to it.

That last point is why `DATABASE_URL` uses the host `db`. On a Compose network each service is reachable by its service name. The port is the container's own, 5432, and the database isn't published to the host at all.

A password in the file is fine for a local example. For anything real, keep it out of version control.

## The commands

```bash
docker compose up -d          # create and start everything
docker compose ps             # what's running
docker compose logs -f web    # follow one service's output
docker compose exec db psql -U postgres
docker compose down           # stop and remove it
```

Run `docker compose up -d` again after editing the file. Compose compares the file with what's running and recreates only the services that changed.

It doesn't rebuild your image when the source code changes. For that, ask:

```bash
docker compose up -d --build
```

## What `down` deletes

`docker compose down` removes the containers and the project's network. Named volumes stay, so the database is still there next time.

```bash
docker compose down -v
```

With `-v` the named volumes declared in the file are deleted too. That's handy for starting from scratch, and painful if you didn't mean it.

## A common mistake: started isn't ready

The short form of `depends_on` looks like enough:

```yaml
depends_on:
  - db
```

This starts `db` before `web`, but Compose waits only until the database container is **running**, not until the database accepts connections. Postgres takes a few seconds to initialize the first time. The application tries to connect, fails and exits. Run it again and it works, which makes the problem look random.

The file above fixes it in two parts. The `healthcheck` on `db` defines what ready means, using Postgres's own `pg_isready`. The `condition: service_healthy` on `web` tells Compose to wait for that check to pass.

This only covers startup. A database can also restart while the application is running, so the application should still retry its connection.

## Where Compose fits

Compose is a good fit for local development, automated tests and small single-server setups. It manages containers on one Docker host. Spreading them across several machines is the job of an orchestrator such as Kubernetes, though the ideas carry over: services, networks, volumes and health checks all have equivalents there.

That's the end of the fundamentals: images, Dockerfiles, storage, networking, and one file that ties them together. To go further down, the [Docker Deep Dive](/blog/docker-from-the-ground-up/) series looks at what the kernel is doing underneath.

## Documentation

- [How Compose works](https://docs.docker.com/compose/intro/compose-application-model/)
- [Networking in Compose](https://docs.docker.com/compose/how-tos/networking/)
- [Control startup order](https://docs.docker.com/compose/how-tos/startup-order/)
- [docker compose down](https://docs.docker.com/reference/cli/docker/compose/down/)
