---
title: "Linux Basics: File Permissions"
description: "How to read rwxr-xr-x, what 644 and 755 mean, why execute is different on directories, and what to check before reaching for chmod 777."
date: 2026-09-15
tags: ["Linux", "Security"]
series: "Linux Fundamentals"
seriesOrder: 2
---

Every file on Linux has an owner, a group, and a set of permissions. `ls -l` shows all three, in lines shaped like this:

```text
-rwxr--r--  1  alice  staff  <size> <date>  hello.sh
```

After the first character, which is the file type (`-` for a file, `d` for a directory, `l` for a link), the letters come in three sets of three:

```text
rwx     r--     r--
owner   group   others
```

`r` is read, `w` is write and `x` is execute. Here the owner, `alice`, can do everything. The group, `staff`, and everyone else can only read.

## The kernel uses only one set

When a process opens a file, the kernel asks:

1. Is it running as the file's owner? Use the owner's set.
2. If not, is it in the file's group? Use the group's set.
3. Otherwise, use the set for others.

It stops at the first match and doesn't combine them. If the owner's set is empty, the owner is refused even when everyone else is allowed. Root is the exception and bypasses most of these checks.

## Numbers and letters

`chmod` changes permissions, and it accepts two styles. In numbers, read is 4, write is 2 and execute is 1. Add them up for each set:

| Number | Letters | Typical use |
|---|---|---|
| `644` | `rw-r--r--` | Ordinary files |
| `600` | `rw-------` | Private files, such as SSH keys |
| `755` | `rwxr-xr-x` | Programs and directories |
| `700` | `rwx------` | Private directories |

Letters are better for changing one thing and leaving the rest alone:

```bash
chmod u+x deploy.sh     # let the owner execute it
chmod go-w notes.txt    # stop group and others writing
chmod 600 ~/.ssh/id_ed25519
```

`u`, `g`, `o` and `a` stand for user (the owner), group, others and all.

To change who owns a file, use `chown`, which normally needs root:

```bash
sudo chown www-data:www-data /srv/app/uploads
```

## Directories are different

On a directory, the same letters mean something else:

- `r`: list the names inside
- `w`: add, remove and rename entries (this also needs `x`)
- `x`: pass through it to reach what's inside

Take away `x`, and you can see names but not reach the files:

```console
$ chmod 644 d
$ ls d
f
$ cat d/f
cat: d/f: Permission denied
```

Two things follow from this. To open `/srv/app/config.yml`, a process needs `x` on `/`, `/srv` and `/srv/app`, as well as `r` on the file. And deleting a file depends on the **directory's** permissions, not the file's, so a read-only file in a directory you can write to can still be deleted.

That would be a problem in `/tmp`, where everyone can write. The sticky bit solves it:

```console
$ stat -c '%a %A %n' /tmp
1777 drwxrwxrwt /tmp
```

The `t` at the end, or the leading `1`, means ordinary users can only remove or rename their own files there.

## A common mistake: chmod 777

Something says "Permission denied", and the quick answer online is `chmod -R 777`. It often makes the error go away by letting every user and every process on the machine change those files. It also marks every file as executable, and some programs, SSH among them, refuse to use private files that are open to others.

Find the actual cause instead. It takes two questions:

```bash
ps -o user= -p 1234                  # which user is the process running as?
namei -l /srv/app/config.yml         # permissions at every step of the path
```

`namei -l` lists the owner and mode of each directory down to the file, so the one blocking access stands out. The fix is usually small: correct the owner, or add one permission for the group.

For a whole tree, a capital `X` adds execute to directories but not to ordinary files, unless they already have it:

```bash
sudo chmod -R u=rwX,g=rX,o= /srv/app
```

If the permissions all look right and access is still refused, check for an access control list with `getfacl`, or a security module such as SELinux or AppArmor. They apply on top of the basic permissions.

Next: [processes and signals](/blog/linux-processes-and-signals/).

## Documentation

- [chmod(1)](https://man7.org/linux/man-pages/man1/chmod.1.html): changing permissions
- [inode(7)](https://man7.org/linux/man-pages/man7/inode.7.html): what's stored about each file
- [path_resolution(7)](https://man7.org/linux/man-pages/man7/path_resolution.7.html): how the kernel checks access along a path
