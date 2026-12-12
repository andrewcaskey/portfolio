---
title: "Docker Basics: Volumes and Bind Mounts"
description: "Why data disappears with a container, when to use a volume or a bind mount, and what happens when you mount over files that are already there."
date: 2026-07-21
tags: ["Docker", "Containers"]
series: "Docker Fundamentals"
seriesOrder: 3
---

An image is read-only. When a container starts, Docker adds one thin writable layer on top, and everything the container writes goes there. Remove the container and that layer goes with it.

That's fine for an application you can recreate at any time. It isn't fine for a database. Data that has to survive needs to live outside the container, in a **mount**.

## The three kinds you'll use

| Type | Where the data lives | Good for |
|---|---|---|
| Volume | Storage managed by Docker | Databases, uploads, anything persistent |
| Bind mount | A path you choose on the host | Source code in development, config files |
| tmpfs | The host's memory | Temporary data that shouldn't reach disk |

To the application inside the container they all look like an ordinary directory.

## Volumes

```bash
docker volume create app-data
docker run -d --name db \
  --mount type=volume,src=app-data,dst=/var/lib/postgresql/data \
  -e POSTGRES_PASSWORD=change-me \
  postgres:17
```

Remove the container, start a new one with the same `--mount`, and the database is still there. The volume has its own lifetime and stays until you delete it:

```bash
docker volume ls
docker volume inspect app-data
docker volume rm app-data     # deletes the data
```

The path inside the container matters. Mount the volume anywhere other than where the application writes, and the data won't be in it. For Postgres 17 and earlier it's `/var/lib/postgresql/data`. From version 18 the image uses `/var/lib/postgresql`. The image's page on Docker Hub is the place to check.

## Bind mounts

A bind mount puts a host directory inside the container. Both sides see the same files, so an edit on one side shows up on the other immediately:

```bash
docker run --rm -it \
  --mount type=bind,src="$(pwd)",dst=/app \
  -w /app \
  node:24-slim bash
```

That makes them useful in development: edit in your usual editor, run inside the container.

It also means the container can change or delete your real files, because bind mounts are writable by default. If it only needs to read them, add `readonly`:

```bash
--mount type=bind,src="$(pwd)/nginx.conf",dst=/etc/nginx/nginx.conf,readonly
```

## `-v` or `--mount`?

You'll see the shorter `-v` form everywhere:

```bash
-v app-data:/var/lib/postgresql/data    # a name, so a volume
-v "$(pwd)":/app                        # a path, so a bind mount
-v "$(pwd)":/app:ro                     # read-only
```

Both work, with one useful difference. If the host path doesn't exist, `-v` quietly creates an empty **directory** there, while `--mount` stops with an error. A typo in a `-v` path to a config file gives you a directory where the file should be and a confusing failure later. `--mount` is longer, but it tells you straight away.

## A common mistake: mounting over existing files

What happens to files already in the image at the path you mount over? It depends on the type:

- **Bind mount:** the image's files are hidden. You see only what's in the host directory.
- **Empty volume:** Docker first copies the image's files into the volume, so they appear to still be there.
- **Volume that already has data:** the image's files are hidden, as with a bind mount.

The first case catches people in development. The image has `/app/node_modules` from its build, you bind mount your project onto `/app`, and the application can't find its dependencies. They're still in the image, underneath the mount.

The third explains a different puzzle: you rebuild an image with new files, but the container keeps showing the old ones. The volume was filled the first time and isn't refreshed.

## Cleaning up

Removing a container doesn't remove its named volumes, so they pile up. `docker volume prune` removes unused volumes. By default it takes only anonymous ones, and `--all` includes named ones. Check `docker volume ls` first, because there's no undo.

Next: [networking](/blog/docker-networking-basics/), and how containers find each other.

## Documentation

- [Storage](https://docs.docker.com/engine/storage/)
- [Volumes](https://docs.docker.com/engine/storage/volumes/)
- [Bind mounts](https://docs.docker.com/engine/storage/bind-mounts/)
- [postgres image](https://hub.docker.com/_/postgres)
