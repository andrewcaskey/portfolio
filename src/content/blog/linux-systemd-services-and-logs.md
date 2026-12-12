---
title: "Linux Basics: systemd Services and Logs"
description: "Managing services with systemctl, writing a small unit file, reading logs with journalctl, and the difference between reload and daemon-reload."
date: 2026-10-13
tags: ["Linux", "Operations"]
series: "Linux Fundamentals"
seriesOrder: 4
---

On most Linux servers, systemd is the first process to start, and it starts everything else. It also restarts services that fail and collects their logs. Two commands cover daily use: `systemctl` to control services and `journalctl` to read what they said.

## Controlling a service

```bash
systemctl status nginx          # is it running, plus recent log lines
sudo systemctl start nginx      # start it now
sudo systemctl stop nginx       # stop it now
sudo systemctl restart nginx    # stop, then start
sudo systemctl enable nginx     # start it at every boot
systemctl --failed              # what's broken
```

`start` and `enable` are separate. `start` affects only the present, and `enable` only future boots. A service that was started but never enabled works until the next reboot and then doesn't come back. To do both at once:

```bash
sudo systemctl enable --now nginx
```

## Writing a service

systemd calls the things it manages units, and describes each one in a text file. Your own go in `/etc/systemd/system/`. Here is `/etc/systemd/system/hello.service`, which serves a directory over HTTP:

```ini
[Unit]
Description=Hello web server
Wants=network-online.target
After=network-online.target

[Service]
Type=exec
User=www-data
WorkingDirectory=/srv/hello
ExecStart=/usr/bin/python3 -m http.server 8000
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
```

- **`[Unit]`** describes it and its relationships. `Wants=` asks for another unit to be started too, and `After=` sets the order. They're independent, so you often need both.
- **`[Service]`** says how to run it. Set `User=`, because the default is root. `Restart=on-failure` restarts it after a crash but leaves it alone after a clean exit.
- **`[Install]`** is what `enable` uses. `multi-user.target` is the normal running state of a server.

Create the directory, load the file and start the service:

```bash
sudo mkdir -p /srv/hello
sudo systemctl daemon-reload
sudo systemctl enable --now hello
systemctl status hello
```

`ExecStart` isn't run by a shell. Pipes, `&&` and `>` don't work there. If you need them, put the commands in a script and run that.

## Reading the logs

Whatever a service prints goes to the journal, so there's often no log file to look for:

```bash
journalctl -u hello                      # everything from this service
journalctl -u hello -f                   # follow it live
journalctl -u hello -n 50                # last 50 lines
journalctl -u hello --since "1 hour ago"
journalctl -u hello -b                   # since the last boot
journalctl -p err -b                     # errors from everything
```

Without `sudo` you may see only your own messages. Members of the `systemd-journal` or `adm` group can read everything.

When a service won't start, `systemctl status` gives the short version and `journalctl -u` the full one. Look at the first error, not the last. With automatic restarts, the same failure repeats, and the final line is often just systemd giving up.

## A common mistake: reload and daemon-reload

They sound alike and do different things:

| Command | What's re-read |
|---|---|
| `systemctl reload nginx` | nginx re-reads **its own** configuration, such as `nginx.conf` |
| `systemctl daemon-reload` | systemd re-reads **unit files**, such as `nginx.service` |

If you edit a unit file and only restart the service, systemd uses the old version it has in memory and prints a warning that's easy to miss. After changing a unit file, do both:

```bash
sudo systemctl daemon-reload
sudo systemctl restart hello
```

To change a unit that came from a package, don't edit the original, because an update can overwrite it. Use:

```bash
sudo systemctl edit nginx
```

That creates a small override file holding only your changes, and reloads systemd for you when you save. You still need to restart the service. `systemctl cat nginx` shows the original and your overrides together.

Next: [networking commands](/blog/linux-networking-commands/).

## Documentation

- [systemctl(1)](https://man7.org/linux/man-pages/man1/systemctl.1.html): controlling services
- [systemd.unit(5)](https://man7.org/linux/man-pages/man5/systemd.unit.5.html): unit files, dependencies and ordering
- [systemd.service(5)](https://man7.org/linux/man-pages/man5/systemd.service.5.html): the `[Service]` section
- [journalctl(1)](https://man7.org/linux/man-pages/man1/journalctl.1.html): reading logs
