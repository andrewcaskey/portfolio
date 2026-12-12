---
title: "Linux Basics: Finding Your Way Around the Filesystem"
description: "What lives in /etc, /var, /usr, /tmp and /proc, and where to look first when you log in to an unfamiliar server."
date: 2026-09-01
tags: ["Linux", "Operations"]
series: "Linux Fundamentals"
seriesOrder: 1
---

Linux has no drive letters. Everything hangs off one directory, `/`, and other disks are attached somewhere beneath it. The layout is a convention shared by most distributions, so once you know it, you can find things on a server you've never seen before.

It's documented on the machine itself. Run `man hier`.

## The directories that matter

| Directory | What's in it |
|---|---|
| `/etc` | Configuration for this machine |
| `/usr` | Installed programs and libraries |
| `/var` | Data that changes and grows: logs, databases, queues |
| `/home` | Users' own directories |
| `/root` | The root user's home directory |
| `/tmp` | Temporary files, which can be deleted without notice |
| `/run` | Information about the system since it booted |
| `/opt` | Add-on software packages |
| `/boot` | Files needed to boot, including the kernel |
| `/dev` | Devices, represented as files |
| `/proc`, `/sys` | Live information from the kernel |

The split follows a simple idea. `/usr` is what was installed, `/etc` is how this machine is configured, and `/var` is what it has produced since. That tells you what to back up: packages can be reinstalled, but `/etc`, `/home` and much of `/var` can't.

## Where programs live

Programs from your distribution's packages are in `/usr/bin`, with administration tools in `/usr/sbin`. Software you install yourself usually goes in `/usr/local/bin`, which keeps it away from the files the package manager owns.

On many current distributions `/bin` is just a link to `/usr/bin`:

```console
$ ls -ld /bin
lrwxrwxrwx 1 root root 7 Apr 22  2024 /bin -> usr/bin
```

To find out which program a command runs, use `command -v`:

```console
$ command -v ss
/usr/bin/ss
```

## /proc isn't on disk

`/proc` looks like a directory full of files, but the kernel generates the contents when you read them. There's a numbered directory for each running process:

```bash
cat /proc/meminfo          # memory, in detail
cat /proc/loadavg          # load average
ls -l /proc/1234/exe       # which program process 1234 is running
sudo ls -l /proc/1234/fd   # which files it has open
```

Tools such as `ps` and `free` get their information from here. `/proc/self` always refers to whichever process is reading it.

## Where to look first

| Question | Look in |
|---|---|
| How is this service configured? | `/etc/<service>/` |
| What did it log? | `/var/log/`, or `journalctl` on systemd systems |
| Where does it keep its data? | `/var/lib/<service>/` |
| What services did an admin add? | `/etc/systemd/system/` |
| What is this machine running? | `/etc/os-release` |

A package can put things elsewhere, but these are the right first guesses.

## A common mistake: deleting a big log file

The disk is full. `df` says so, and `du` helps find the cause:

```bash
df -h                                     # how full each filesystem is
sudo du -xh --max-depth=1 /var | sort -h  # what's using the space
```

You find a huge file in `/var/log`, delete it with `rm`, and `df` still reports a full disk.

`rm` removes the **name**. If a process still has the file open, the data stays until that process closes it. So the service goes on writing to a file you can no longer see. Find these with:

```bash
sudo lsof +L1     # open files with no remaining name
```

Restarting the service, or telling it to reopen its logs, releases the space. If you need the space right away and can't restart anything, empty the file instead of deleting it:

```bash
sudo truncate -s 0 /var/log/example.log
```

Either way, check why the file grew. Logs are normally rotated automatically, so a huge one usually means that rotation isn't set up or that something is logging far too much.

Next: [file permissions](/blog/linux-file-permissions/).

## Documentation

- [hier(7)](https://man7.org/linux/man-pages/man7/hier.7.html): the filesystem layout
- [proc(5)](https://man7.org/linux/man-pages/man5/proc.5.html): what's in `/proc`
- [unlink(2)](https://man7.org/linux/man-pages/man2/unlink.2.html): what happens when a file is deleted
