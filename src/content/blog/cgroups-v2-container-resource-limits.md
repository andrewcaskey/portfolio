---
title: "Cgroups: How a Container's Limits Actually Work"
description: "A container's memory limit is a number in a file. What docker run --memory, --cpus and --pids-limit write, what happens when a limit is hit, and the swap default that catches people out."
date: 2026-06-09
tags: ["Docker", "Containers", "Linux"]
series: "Docker Deep Dive"
seriesOrder: 3
---

[Part 2](/blog/linux-namespaces-container-isolation/) ended on a gap: namespaces decide what a process can see, and say nothing about how much it can use. By default a Docker container has no resource limits at all, so one busy container can starve everything else on the host.

Limits come from control groups, or cgroups. The model is small:

> A cgroup is a directory. One file lists the processes in it, and each limit is a number in another file. The kernel enforces whatever the files say.

This post covers cgroup v2, which current Linux distributions use. To check a host, run `stat -fc %T /sys/fs/cgroup`. The answer `cgroup2fs` means v2.

## From flags to files

When you pass a limit to `docker run`, it ends up as a value in one of these files:

| `docker run` flag | cgroup v2 file | What it does |
|---|---|---|
| `--memory 50m` | `memory.max` | Hard memory limit |
| `--memory-swap` | `memory.swap.max` | Swap allowance (the flag is memory plus swap, the file is swap only) |
| `--memory-reservation` | `memory.low` | Memory the kernel tries to protect |
| `--cpus 0.5` | `cpu.max` | Hard CPU limit |
| `--cpu-shares` | `cpu.weight` | Share of CPU when there is competition |
| `--pids-limit 20` | `pids.max` | Maximum number of processes and threads |

You can read them back from inside a container:

```console
$ docker run -d --name demo --memory 50m --cpus 0.5 --pids-limit 20 python:3-alpine sleep 300
$ docker exec demo sh -c 'cd /sys/fs/cgroup && head memory.max memory.swap.max cpu.max pids.max'
==> memory.max <==
52428800

==> memory.swap.max <==
52428800

==> cpu.max <==
50000 100000

==> pids.max <==
20
```

Those are the limits as the kernel sees them, whatever any other tool reports.

## Memory: the process is killed

When a container reaches `memory.max`, the kernel first tries to reclaim memory, mostly by dropping cached file data. If that isn't enough, it kills a process in that cgroup. Here is a script that allocates 10 MB at a time under a 50 MB limit:

```console
$ docker run --name oom --memory 50m --memory-swap 50m python:3-alpine python -c "
import itertools
c = []
for i in itertools.count(1):
    c.append(bytearray(10 * 1024 * 1024))
    print('allocated', i * 10, 'MB', flush=True)
"; echo exit status: $?
allocated 10 MB
allocated 20 MB
allocated 30 MB
allocated 40 MB
exit status: 137
$ docker inspect -f 'OOMKilled={{.State.OOMKilled}} ExitCode={{.State.ExitCode}}' oom
OOMKilled=true ExitCode=137
```

Exit code 137 is 128 + 9, meaning the process died from signal 9, `SIGKILL`. On its own, 137 only tells you something sent `SIGKILL`. `OOMKilled=true` is what points to memory.

**Watch the swap default.** In the first example I never asked for swap, yet `memory.swap.max` was also 50 MB. If you set `--memory` without `--memory-swap`, and the host has swap, the container can use as much swap again as it has memory. That 50 MB container can really hold 100 MB, half of it on disk. Setting `--memory-swap` to the same value as `--memory` turns swap off for the container.

## CPU: the process is paused

Going over a CPU limit doesn't kill anything. `cpu.max` holds a budget and a period in microseconds, so `50000 100000` means 50 ms of CPU time in every 100 ms. Once the budget is spent, the whole container waits for the next period.

The budget is shared by every thread in the container. Four busy threads on four cores spend 50 ms in about 12.5 ms, then all four sit idle for the rest of the period. The host looks half empty while the application is slow.

To see whether this is happening, read `cpu.stat`:

```bash
docker exec demo cat /sys/fs/cgroup/cpu.stat
```

`nr_periods` counts the periods and `nr_throttled` counts how many of them hit the limit. If the second is a large fraction of the first, the container is short of CPU.

`--cpu-shares` is different. It isn't a limit, only a priority that matters when containers compete for the same CPU.

## Processes: new ones fail to start

With `--pids-limit 20`, an attempt to create process number 21 fails with "Resource temporarily unavailable". Everything already running carries on. Threads count too, so leave room for applications that use a lot of them.

## A common mistake: trusting `free` and `nproc`

Inside a container, `/proc/meminfo` still describes the host, and so do tools that read it, such as `free`. `nproc` ignores a `--cpus` limit as well. A program that sizes its thread pool or cache from those numbers is planning for a machine it doesn't have.

The container's real limits are in `/sys/fs/cgroup/memory.max` and `/sys/fs/cgroup/cpu.max`. If a program doesn't read them itself, set its memory and thread settings explicitly.

That completes the picture this series started with: a container is an ordinary Linux process with a restricted view (namespaces) and a restricted budget (cgroups).

## Documentation

- [Resource constraints](https://docs.docker.com/engine/containers/resource_constraints/) (Docker)
- [Control Group v2](https://docs.kernel.org/admin-guide/cgroup-v2.html) (Linux kernel)
- [cgroups(7)](https://man7.org/linux/man-pages/man7/cgroups.7.html) (man page)
