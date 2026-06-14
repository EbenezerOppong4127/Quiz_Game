# Language — JavaScript

**Name:** Tro Opong Ebenezer Jules Samuel
**Date:** June 2026
**Course:** CSE 310 Applied Programming — BYU-Idaho

## Demo Video
[Click here to watch the demo](https://youtu.be/GnAdvc3QOS8)

## GitHub Repository
[https://github.com/EbenezerOppong4127/Quiz_Game](https://github.com/EbenezerOppong4127/Quiz_Game)

## Overview
This is a Node.js terminal-based trivia quiz game that tests players across six categories: Geography, Science, Technology, Literature, Math, and History. Players choose a category, answer multiple-choice questions, and earn bonus points through correct-answer streaks calculated using a recursive factorial function. The game displays colored output using the chalk library and loops until the player decides to quit.

## Development Environment
- **Runtime:** Node.js
- **Language:** JavaScript (ES6+)
- **Libraries used:**
  | Library | Purpose |
  |---------|---------|
  | chalk | Colored terminal output (green/red/yellow/blue) |
  | readline-sync | Synchronous terminal input from the user |
  | fs (built-in) | Read questions.json from disk |

## How to Run
1. Install Node.js from https://nodejs.org
2. Clone the repository
3. Run: `npm install`
4. Run: `npm start` or `node quiz.js`

## JavaScript Features Demonstrated
| Requirement | Implementation |
|-------------|----------------|
| Output to screen | console.log() with chalk colors |
| Array ES6 functions | .filter() .map() .reduce() .forEach() |
| Recursion | factorial(n) function for bonus scoring |
| NPM library | chalk@4 and readline-sync |
| Exception handling | try/catch on file read and answer validation |

## Time Log
| Day | Task | Hours |
|-----|------|-------|
| Mon Week 1 | Read MDN JavaScript docs, watch Node.js tutorial, install Node.js | 3 |
| Tue Week 1 | Create GitHub repo, set up project, create questions.json | 3 |
| Wed Week 1 | Write displayQuestion() and game loop structure | 3 |
| Thu Week 1 | Write validateAnswer() with try/catch, test input handling | 2 |
| Fri Week 1 | Write factorial() recursion and bonus system | 3 |
| Sat Week 1 | Implement fs file reading and category filter with .filter() | 2 |
| Mon Week 2 | Add chalk colors, readline-sync, test full game | 3 |
| Tue Week 2 | Write calculateResults() using .reduce() and .map() | 2 |
| Wed Week 2 | Add comments to all functions, verify 100+ lines | 2 |
| Thu Week 2 | Record video with Zoom, upload to YouTube | 2 |
| Fri Week 2 | Complete README, final GitHub push, submit Canvas | 1 |
| Sat Week 2 | Post in Microsoft Teams JavaScript channel | 1 |
| **Total** | | **27 hrs** |

## Learning Reflection
Building this quiz game in Node.js helped me understand how JavaScript handles synchronous I/O through the readline-sync library and how fs.readFileSync() reads local files at runtime. Writing the recursive factorial() function made the concept of recursion click for me in a practical way—seeing streak bonuses grow with each correct answer in a row made the algorithm feel real rather than theoretical. I would do two things differently next time: I would write unit tests for each function early rather than testing the whole game at once, and I would separate the game logic into multiple files to keep quiz.js from growing too long. Overall, this project gave me solid practice with ES6 features like arrow functions, destructuring, template literals, and the full suite of array methods.
