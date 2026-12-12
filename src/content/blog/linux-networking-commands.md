---
title: "Linux Basics: Networking Commands"
description: "A short, ordered way to answer \"why can't I connect?\" using getent, ip, ss and curl."
date: 2026-10-27
tags: ["Linux", "Operations"]
series: "Linux Fundamentals"
seriesOrder: 5
---

"I can't connect" has only a few possible causes. The name doesn't resolve, there's no route, nothing is listening, or something in between is blocking it. Checking them in order is faster than guessing, and a few commands cover all four.

Older guides use `ifconfig`, `route` and `netstat`. On current systems `ip` and `ss` do those jobs.

## The commands

```bash
ip -br addr     # this machine's addresses, one interface per line
ip route        # where traffic goes
ss -tln         # TCP ports something is listening on
ss -t           # established TCP connections
```

The letters for `ss` are worth learning: `-t` for TCP, `-u` for UDP, `-l` for listening, `-n` for numbers instead of names, and `-p` to show the process. For `-p` you need `sudo` to see other users' processes.

## 1. Does the name resolve?

```bash
getent ahosts example.com
```

This looks the name up the way most programs do, including entries in `/etc/hosts`. Tools such as `dig` ask a DNS server directly, so they can give a different answer from the one your application gets.

No output means the name didn't resolve. Check the spelling, `/etc/hosts` and `/etc/resolv.conf`. If you get an address, make sure it's the one you expected. An old entry in `/etc/hosts` can waste an afternoon.

## 2. Is there a route?

```bash
ip route get 192.0.2.10
```

The kernel answers with the route it would use: the gateway (`via`), the interface (`dev`) and the source address (`src`). It sends nothing, so it only tells you what this machine would do, not whether the other end is reachable.

In the full `ip route` table, the `default` line handles everything without a more specific match. If it's missing, the machine can reach its local network and nothing else.

## 3. Is anything listening?

On the server, not the client:

```bash
sudo ss -tlnp
```

Find the port in the `Local Address:Port` column. If it isn't there, the service isn't running or is using a different port, so go to [its status and logs](/blog/linux-systemd-services-and-logs/).

If it is there, look at the address in front of the port:

| Address | Who can connect |
|---|---|
| `0.0.0.0:8000` | Anyone who can reach the machine, over IPv4 |
| `[::]:8000` | The same over IPv6, and usually IPv4 too |
| `127.0.0.1:8000` | Only this machine |
| `10.0.0.5:8000` | Only through that address |

## 4. Can you connect?

From the client:

```bash
curl -v --connect-timeout 5 http://server.example.com:8000/
```

`-v` shows each step, so you can see how far it gets. The kind of failure is the useful part:

- **Connection refused:** you got an answer, and it was no. Usually the machine is up but nothing is listening on that address and port. Go back to step 3.
- **Timed out:** no answer at all. A firewall may be silently dropping the traffic, the machine may be down, or the address may be wrong.
- **An HTTP error such as 404 or 502:** the network is fine. The problem is in the application or a proxy in front of it.

For a timeout, check the firewall on the server (`sudo nft list ruleset`, or `ufw` or `firewalld` if you use them), and then any outside the machine, such as a cloud security group.

A failed `ping` doesn't prove much, because many networks block it. Test the port you actually need.

## A common mistake: listening on 127.0.0.1

The service is running. `curl http://localhost:8000` works on the server. From anywhere else, the connection is refused.

Step 3 shows why: the service is listening on `127.0.0.1`, which accepts connections only from the same machine. Many programs default to this because it's the safe choice. Look for a setting called `bind`, `listen` or `host`, and set it to the address you want to serve.

Before changing it to `0.0.0.0`, ask whether it should be reachable at all. For a database used only by an application on the same server, `127.0.0.1` is right. The same trap exists in containers, as covered in [Docker networking](/blog/docker-networking-basics/).

That ends this series: where things are, who can use them, what's running, what keeps it running, and how it talks to the rest of the world.

## Documentation

- [ip(8)](https://man7.org/linux/man-pages/man8/ip.8.html) and [ip-route(8)](https://man7.org/linux/man-pages/man8/ip-route.8.html): addresses and routes
- [ss(8)](https://man7.org/linux/man-pages/man8/ss.8.html): sockets
- [getent(1)](https://man7.org/linux/man-pages/man1/getent.1.html): looking up names
