// Everything this site says about Sabhya. Same content as sabhya.me's src/data.ts.
window.SABHYA = (() => {
  const GH = "https://github.com/SabhyaAggarwal";
  return {
    GH,
    profile: {
      name: "Sabhya Aggarwal",
      location: "Delhi, India",
      tagline: "I make circuit boards, keyboards and software, mostly for fun.",
      about: [
        "I'm a student in Delhi and I've been building things on GitHub since May 2025. Some weeks I'm routing a PCB in KiCad, other weeks I'm deep in a TypeScript or Go project.",
        "The biggest thing I work on is PancakeSlicer, a 3D printer slicer that can do non-planar prints. I'm one of its main contributors. I've also made a few boards of my own: a keyboard that switches between steno and QWERTY, a macropad, a DuinoCoin miner, and an RP2040 board I made look cheap on purpose.",
        "I'm in the Hack Club Slack a lot. I've contributed to the YSWS catalog and I run a couple of bots there. I use Arch, btw.",
      ],
      stack: ["C++", "TypeScript", "Python", "Go", "Swift", "React", "Docker", "KiCad", "Onshape", "Fusion", "QMK", "RP2040", "Arch Linux"],
    },
    projects: [
      {
        id: "pancake", title: "PancakeSlicer", role: "Core contributor", kind: "software",
        blurb: "A slicer for 3D printers that can print in curved, non-planar layers. It's built on OrcaSlicer's engine, runs in the browser from one Docker container (or as a desktop app), and sends prints straight to Bambu, Klipper, OctoPrint or PrusaLink.",
        tags: ["C++", "TypeScript", "Docker", "Non-planar"],
        links: [{ label: "pancake.cooking", href: "https://pancake.cooking/" }, { label: "GitHub", href: "https://github.com/ZimengXiong/PancakeSlicer" }],
      },
      {
        id: "gritloom", title: "GritLoom", kind: "software",
        blurb: "Tracks how long you actually spend building when you work with AI tools. A small Go program on your computer works it out from your editor, tests and git, and you can export the results to show someone.",
        tags: ["Go", "SQLite", "React", "Privacy"],
        links: [{ label: "GitHub", href: GH + "/gritloom" }],
      },
      {
        id: "spacesweep", title: "SpaceSweep", kind: "software",
        blurb: "A Mac app that finds what's eating your disk: Xcode leftovers, package caches, old build folders and downloads you forgot about. It shows when you last opened each one and how safe it is to delete.",
        tags: ["Swift", "SwiftUI", "macOS"],
        links: [{ label: "GitHub", href: GH + "/SpaceSweep" }],
      },
      {
        id: "hackpack", title: "Hack Pack, reverse engineered", kind: "hardware",
        blurb: "Docs for every CrunchLabs Hack Pack box: code that compiles, rebuilt CAD files, parts lists and wiring. Enough to build one without buying the kit.",
        tags: ["C++", "CAD", "Arduino", "Docs"],
        links: [{ label: "GitHub", href: GH + "/hackpack-reverse-engineered-public" }],
      },
      {
        id: "keyboards", title: "Keyboards & macropads", kind: "hardware",
        blurb: "Polyglot switches between stenography and QWERTY. The Number Pad runs on a XIAO RP2040, and SabhyaPad is a six-key macropad running QMK. I designed them in KiCad and Onshape.",
        tags: ["KiCad", "QMK", "RP2040", "Onshape"],
        links: [{ label: "Polyglot", href: GH + "/Polyglot-Keyboard" }, { label: "Number Pad", href: GH + "/Number-Pad" }, { label: "SabhyaPad", href: GH + "/SabhyaPad" }],
      },
      {
        id: "duinominer", title: "DuinoMiner", kind: "hardware",
        blurb: "A board with three Raspberry Pi Picos that mine DuinoCoin, a Wemos D1 mini for Wi-Fi, and an OLED screen that walks you through setup. It earns basically nothing, but it was fun to make.",
        tags: ["PCB", "RP2040", "ESP8266"],
        links: [{ label: "GitHub", href: GH + "/DuinoMiner" }],
      },
      {
        id: "anyclaude", title: "AnyClaude & tools", kind: "software",
        blurb: "AnyClaude lets you point Claude Code at your own AI gateway. Also: Flick-Fetch, a yt-dlp downloader I made for the boot.dev hackathon, and a Manim generator that turns a plain-English description into a math animation.",
        tags: ["Shell", "Python", "Flask"],
        links: [{ label: "AnyClaude", href: GH + "/AnyClaude" }, { label: "Flick-Fetch", href: GH + "/boot.dev-Hackathon-Entry" }, { label: "Manim AI", href: GH + "/Manim-AI-Code-Generator" }],
      },
    ],
    more: [
      { title: "SabhyaBoard", blurb: "A custom RP2040 dev board designed to look like a cheap knock-off.", href: GH + "/SabhyaBoard", tag: "PCB" },
      { title: "Tamagotchi", blurb: "A caseless virtual pet you use as the bare PCB.", href: GH + "/Tamagotchi", tag: "PCB" },
      { title: "USB-C Hub", blurb: "One USB-C upstream, two USB-C downstream ports.", href: GH + "/SABHYA_USB_HUB", tag: "PCB" },
      { title: "Pathfinder", blurb: "Three switches, RGB logic and a rainbow when you press them all.", href: GH + "/Pathfinder", tag: "PCB" },
      { title: "YSWS Catalog", blurb: "Contributor to Hack Club's You Ship, We Ship catalog.", href: "https://github.com/hackclub/YSWS-Catalog", tag: "Community" },
      { title: "Multiplayer Chess", blurb: "Real-time chess in the browser.", href: GH + "/Multiplayer-Chess", tag: "Web" },
    ],
    domains: ["sabhya.me", "sabhya.ai", "sabhya.cfd", "sabhya.vip", "sabhya.host"],
  };
})();
