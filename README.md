# NetScope — Computer Networks Lab

NetScope is a self-contained browser project for learning computer-network fundamentals through three interactive modules:

- **Packet Journey:** traces a browser request through DNS, a gateway, TCP/IP, and a web server.
- **OSI Model Explorer:** explains every OSI layer with common protocols and protocol data units.
- **IPv4 Subnet Calculator:** calculates subnet masks, network/broadcast addresses, host ranges, and usable host counts from an IPv4 address and CIDR prefix.

It is deliberately scoped from beginner to early-intermediate level: enough detail for a first networks course, while avoiding enterprise-level routing configuration and protocol captures.

## Run it

Open `index.html` in a modern browser. No installation, server, or third-party packages are required.

## Suggested demo flow

1. Run the packet journey at Normal speed and explain why DNS must happen before the browser can address the server.
2. Select Transport, Network, and Data Link in the OSI explorer to distinguish ports, IP addresses, and MAC addresses.
3. Enter `192.168.10.42/26` in the subnet calculator and ask learners to predict the network range before calculating.
