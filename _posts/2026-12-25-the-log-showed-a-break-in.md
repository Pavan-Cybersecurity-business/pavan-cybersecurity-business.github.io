---
title: "The log showed a break-in. My script missed it."
technique: Brute-force login
picture: rack
lesson: '“Someone is trying” and “someone got in” are two different alerts.'
summary: "My Python log checker spotted five failed logins and raised the alarm. It said nothing about the sixth attempt, which worked."
tested_on: "A practice log with example addresses, from a programming exercise"
tools: "Python"
code: "https://github.com/Pavan-Cybersecurity-business/B1-programming/blob/main1/week7/execrise%202%20raw%20appachi%20server%20log%20input/exercise-2.py"
date: 2026-12-25 12:00
---

For a programming exercise I wrote a Python script that reads a web server log and reports anything suspicious. It gave me a tidy report with five incidents. Then I read the log itself, line by line, and saw that the most important event wasn't in the report.

## How the attack works

In a brute-force attack, someone tries one password after another until one works. A login page that allows endless guesses makes this easy. In the log it shows up as many failed logins from the same address in a short time.

## What my script caught

One address failed to log in five times in five seconds. `401` is the server's way of saying "wrong login".

```text
11:01:02  203.0.113.77  POST /login  401
11:01:03  203.0.113.77  POST /login  401
11:01:04  203.0.113.77  POST /login  401
11:01:05  203.0.113.77  POST /login  401
11:01:06  203.0.113.77  POST /login  401
```

My script counts the failed logins from each address and raises an alert from the third one on. So far, so good.

## What it missed

Three minutes later the same address is back:

```text
11:04:01  203.0.113.77  POST /login  200
```

`200` means it worked. Whoever was guessing is now logged in, and my report didn't mention it, because the script only ever looked at failures.

It missed a second thing too. Another visitor sent requests labelled `sqlmap`, a tool that searches websites for SQL injection. That label sits at the end of each log line, and my script never read that far.

## The fix

The warning sign isn't the failures alone. It's failures followed by a success from the same address. This short script looks for that, and for the label:

```python
import re
from collections import defaultdict

LINE = re.compile(r'(\S+) - - \[(.*?)\] "(\S+) (\S+) \S+" (\d{3})')
failed = defaultdict(int)

for line in open("server.log"):
    match = LINE.match(line)
    if not match:
        continue
    ip, when, method, url, status = match.groups()

    if url == "/login" and status == "401":
        failed[ip] += 1
    elif url == "/login" and method == "POST" and status == "200":
        if failed[ip] >= 3:
            print(f"CRITICAL {ip} got in at {when}")
        failed[ip] = 0

    if "sqlmap" in line:
        print(f"WARNING  {ip} is using sqlmap on {url}")
```

On the same log it prints:

```text
WARNING  198.51.100.88 is using sqlmap on /
WARNING  198.51.100.88 is using sqlmap on /login
WARNING  198.51.100.88 is using sqlmap on /login
CRITICAL 203.0.113.77 got in at 14/Mar/2024:11:04:01 -0400
```

On a real website I'd also want to stop the guessing itself: slow down or block repeated logins, and ask for a second factor so that a guessed password isn't enough.

This is still a simple rule. Someone who spreads the guesses over many addresses would slip past it.

## What I learned

- "Someone is trying" and "someone got in" are different alerts, and the second one matters more.
- A clean report only shows what I told the script to look for.
- Read the raw data at least once before trusting the summary.
