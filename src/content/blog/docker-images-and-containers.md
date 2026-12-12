---
title: "Docker Basics: Images and Containers"
description: "The difference between an image and a container, how image names work, and the handful of commands that cover most day-to-day Docker use."
date: 2026-06-23
tags: ["Docker", "Containers"]
series: "Docker Fundamentals"
seriesOrder: 1
---

Most Docker confusion clears up once two words are separated:

- An **image** is a read-only package. It holds the files, libraries, code and default command an application needs.
- A **container** is a running (or stopped) instance of an image.

One image can start any number of containers, and nothing a container does changes the image.

A container is not a small virtual machine. A VM boots its own kernel. A container is a process on the host, sharing the host's kernel, which is why it starts so quickly. If you want to see what happens underneath, [Docker from the Ground Up](/blog/docker-from-the-ground-up/) follows a `docker run` all the way down.

## Reading an image name

A full image name has three parts:

```text
docker.io/library/nginx:1.28
registry  repository    tag
```

Leave out the registry and Docker uses Docker Hub. Leave out the tag and it uses `latest`. So `nginx` is short for `docker.io/library/nginx:latest`.

`latest` is only a default tag name. It doesn't promise the newest version, and what it points to can change. Name a version for anything you care about.

## Start a container

```bash
docker run -d --name web -p 8080:80 nginx:1.28
```

Docker pulls the image if it isn't already on the machine, creates a container from it, and starts it.

| Flag | Meaning |
|---|---|
| `-d` | Run in the background |
| `--name web` | Give it a name you can use in other commands |
| `-p 8080:80` | Send port 8080 on the host to port 80 in the container |

Open `http://localhost:8080` and nginx answers.

For a throwaway shell, use `-it` for an interactive terminal and `--rm` to delete the container when you leave:

```bash
docker run --rm -it alpine sh
```

## Look at what's running

```bash
docker ps              # running containers
docker ps -a           # include stopped ones
docker logs -f web     # follow the container's output
docker exec -it web sh # open a shell inside it
```

`docker logs` shows what the main process wrote to standard output and standard error. That is why containerized applications usually log there and not to a file.

`docker exec` starts an extra process in a container that is already running. It's for looking around. Anything you change by hand is lost when the container is replaced.

## Stop and remove it

```bash
docker stop web    # ask it to stop
docker start web   # start the same container again
docker rm web      # delete it (stop it first)
```

`docker stop` sends `SIGTERM` so the application can finish cleanly. If it's still running after 10 seconds, Docker sends `SIGKILL`.

Stopping and removing are different. A stopped container still exists, with its files and logs, and `docker ps -a` still lists it. `docker rm` deletes it along with anything written inside it. The image stays until you remove it with `docker image rm`.

## A common mistake: the container that exits immediately

You run a container, and `docker ps` shows nothing. Try:

```bash
docker run -d --name test alpine
docker ps -a
```

The container is there, already exited. Nothing crashed. **A container lives as long as its main process.** Alpine's default command is a shell, and a shell with no terminal attached has nothing to do, so it ends and the container ends with it.

When a container won't stay up, check these two things first:

```bash
docker ps -a       # the exit code, in the STATUS column
docker logs test   # whatever it said before it stopped
```

Exit code 0 means the process finished normally, so the question is why it had nothing left to do. Any other code is an error, and the logs usually explain it.

Next: [writing a Dockerfile](/blog/writing-a-dockerfile/), to build an image of your own.

## Documentation

- [What is a container?](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-an-image/)
- [docker container run](https://docs.docker.com/reference/cli/docker/container/run/)
- [docker container stop](https://docs.docker.com/reference/cli/docker/container/stop/)
