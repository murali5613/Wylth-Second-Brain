# Wylth Reel Second Brain

A small "second brain" for scripting a 30-45 second Wylth reel for mutual fund distributors, built for the Wylth AI Implementation Intern assignment.

## Structure
```
wylth-second-brain/
├── CLAUDE.md                              router: role, task, rules, output format
├── README.md                              this file
├── prompts-log.md                         every prompt used
├── context/
│   ├── about-wylth.md                     product facts (sourced)
│   ├── audience-mfd.md                    audience, pains, scene bank
│   └── brand-voice-and-compliance.md      tone and compliance guardrails
├── references/
│   ├── kallaway-hooks.md                  hook framework and checklist
│   └── reel-formats.md                    reel structure and timing
└── outputs/                               scripts and final reel
```

## Design choice
This is a Level 1-2 second brain: a router file (CLAUDE.md) plus a small set of markdown knowledge files. It is the lowest level that solves the task. A later version could add connections (e.g. a CRM) and scheduled agents.

## How to use
Start a Claude chat with all files loaded and say: "Read CLAUDE.md and follow it. Write the reel."
