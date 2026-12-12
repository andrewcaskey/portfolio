---
title: "Linux Basics: Processes and Signals"
description: "Reading ps output, what the process states mean, how to stop a process properly, and why you can't kill a zombie."
date: 2026-09-29
tags: ["Linux", "Operations"]
series: "Linux Fundamentals"
seriesOrder: 3
---

A process is a running program. Each has a number, its PID, and a parent, the process that started it. Follow the parents upward and you reach PID 1, the first process the kernel starts. On most servers that's systemd.

## See what's running

```bash
ps aux                  # every process, with CPU and memory
ps -ef --forest         # every process, as a tree
ps aux --sort=-%mem     # biggest memory users first
pgrep -a nginx          # find by name
top                     # live view
```

`ps` is a snapshot of one moment. Use `top` to watch things change.

The `STAT` column shows what each process is doing:

| Code | Meaning |
|---|---|
| `R` | Running, or ready to run |
| `S` | Sleeping, waiting for something to happen |
| `D` | Sleeping and can't be interrupted, usually waiting for a disk |
| `T` | Stopped |
| `Z` | Zombie: finished, but not yet cleaned up |

Most processes are in `S` nearly all the time, which is normal. A web server with no requests is asleep. Several processes stuck in `D` point to a storage problem, whether that's a local disk or a network mount.

## Signals

You control a process by sending it a signal. These cover most needs:

| Signal | Number | Meaning |
|---|---|---|
| `SIGTERM` | 15 | Please stop |
| `SIGKILL` | 9 | Stop now |
| `SIGINT` | 2 | Interrupt, what Ctrl+C sends |
| `SIGHUP` | 1 | Terminal closed. Many services treat it as "reload your configuration" |

`kill` sends a signal, and despite the name the default is the polite one:

```bash
kill 1234          # SIGTERM
kill -HUP 1234     # SIGHUP
kill -KILL 1234    # SIGKILL, the same as kill -9
```

The difference between `SIGTERM` and `SIGKILL` matters. A program can catch `SIGTERM` and use it to finish requests, save data and delete temporary files. `SIGKILL` can't be caught, blocked or ignored. The program never finds out; the kernel just ends it.

So send `SIGTERM` first, give it a few seconds, and use `SIGKILL` only if it's still there.

## Exit codes

When a process ends, it leaves a number behind. 0 means success and anything else means failure. If a signal ended it, the shell reports 128 plus the signal number:

```console
$ sleep 60 & kill $!; wait $!; echo "exit $?"
exit 143
$ sleep 60 & kill -KILL $!; wait $!; echo "exit $?"
exit 137
```

143 is 128 + 15, so `SIGTERM`. 137 is 128 + 9, so `SIGKILL`. You'll see the same numbers from containers, where 137 often means the [memory limit](/blog/cgroups-v2-container-resource-limits/) was reached.

## A common mistake: trying to kill a zombie

A process in state `Z` won't go away, even with `kill -9`:

```console
$ ps -o pid,ppid,stat,comm -p 21
    PID    PPID STAT COMMAND
     21      20 Z    python3
```

It can't be killed because it's already dead. When a process ends, the kernel keeps a small record of its exit code until the parent collects it. A zombie is that record. It uses no CPU and almost no memory.

The problem is the parent, which hasn't asked for the result. That's a bug in the parent, so look there, using the `PPID` column. Once the parent exits, the zombies are handed to PID 1, which cleans them up.

One zombie is harmless. A number that keeps growing isn't, because each one holds on to a PID and the supply is limited.

A process stuck in `D` can also seem impossible to kill, for a different reason: it's usually waiting for a device, and the signal isn't acted on until the wait ends. Fix the disk or network mount, and the process will respond.

Next: [systemd services and logs](/blog/linux-systemd-services-and-logs/), where something else manages the processes for you.

## Documentation

- [ps(1)](https://man7.org/linux/man-pages/man1/ps.1.html): listing processes and state codes
- [signal(7)](https://man7.org/linux/man-pages/man7/signal.7.html): the signals and their default actions
- [kill(1)](https://man7.org/linux/man-pages/man1/kill.1.html): sending signals
- [wait(2)](https://man7.org/linux/man-pages/man2/wait.2.html): how parents collect exit codes, and zombies
