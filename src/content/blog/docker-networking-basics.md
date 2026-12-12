---
title: "Docker Basics: Networking"
description: "How containers reach each other by name, what publishing a port really does, and why localhost inside a container isn't your machine."
date: 2026-08-04
tags: ["Docker", "Containers"]
series: "Docker Fundamentals"
seriesOrder: 4
---

Docker networking comes down to two questions: how do containers talk to each other, and how does anything outside reach them? They have separate answers.

## Container to container: use a network

If you don't choose a network, a container joins the default one, called `bridge`. Containers there can reach each other, but only by IP address, and those addresses can change.

Create your own network instead:

```bash
docker network create app-net

docker run -d --name db --network app-net \
  -e POSTGRES_PASSWORD=change-me postgres:17

docker run --rm -it --network app-net postgres:17 \
  psql -h db -U postgres
```

The second container connects to a host called `db`. On a network you create, Docker runs a small DNS server that turns container names into addresses, so names work without any configuration. This is the main reason to create a network, even for two containers.

Notice there's no `-p` anywhere. Containers on the same user-defined network can already reach every port on each other. Containers on other networks can't, so separate networks also keep unrelated applications apart.

## Outside to container: publish a port

By default nothing outside the host can connect to a container. `-p` changes that:

```bash
docker run -d --name web -p 8080:80 nginx:1.28
```

The order is `host:container`. Traffic to port 8080 on the host goes to port 80 in the container.

Two things that sound similar don't do this:

- `EXPOSE` in a Dockerfile is documentation. It publishes nothing.
- Putting containers on a shared network connects them to each other, not to the outside.

## Be careful what you publish

`-p 8080:80` listens on **every** address the host has. On a laptop that can include the office Wi-Fi, and on a server with a public address it can include the internet. The Docker documentation says plainly that publishing ports is insecure by default.

If only your own machine needs access, say so:

```bash
docker run -d -p 127.0.0.1:8080:80 nginx:1.28
```

If only other containers need access, as with most databases, don't publish the port at all.

## Useful commands

```bash
docker network ls                    # list networks
docker network inspect app-net       # who is connected, and their addresses
docker network connect app-net web   # attach a running container
docker port web                      # what a container publishes
```

You'll also meet two special modes. `--network none` gives a container no outside connectivity. `--network host` skips network isolation, so the container uses the host's network directly and `-p` has no effect.

## A common mistake: localhost

An application in one container tries to reach a database in another at `localhost:5432` and gets "connection refused".

Each container has its own network, with its own `localhost`. Inside the application's container, `localhost` means that container, and no database is running there. Use the other container's name instead: `db:5432`.

The same thing happens in reverse. If an application inside a container listens only on `127.0.0.1`, publishing its port won't help, because the traffic doesn't arrive on the container's loopback address. Configure the application to listen on `0.0.0.0` inside the container, and control who can reach it with `-p`.

When two containers can't talk, check in this order:

1. Are both on the same network? Use `docker network inspect`.
2. Is it a network you created? Names don't resolve on the default one.
3. Are you using the container's name and the **container's** port, not the published one?
4. Is the application listening on `0.0.0.0`?

Next: [Docker Compose](/blog/docker-compose-basics/), which sets up the network for you.

## Documentation

- [Networking overview](https://docs.docker.com/engine/network/)
- [Bridge network driver](https://docs.docker.com/engine/network/drivers/bridge/)
- [Port publishing and mapping](https://docs.docker.com/engine/network/port-publishing/)
