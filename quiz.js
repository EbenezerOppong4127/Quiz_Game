'use strict';

const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const readlineSync = require('readline-sync');

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────

const QUESTIONS_FILE = path.join(__dirname, 'questions.json');
const VALID_ANSWERS = ['A', 'B', 'C', 'D'];
const CATEGORIES = ['All', 'Geography', 'Science', 'Technology', 'Literature', 'Math', 'History'];
const MAX_STREAK_BONUS = 5; // factorial capped at factorial(5) = 120

// ─────────────────────────────────────────────────────────────────────────────
// FUNCTIONS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Loads and parses questions from a JSON file on disk.
 * Throws a custom error if the file is missing or contains no questions.
 * @param {string} filePath - Absolute path to the questions JSON file
 * @returns {Array<Object>} Parsed array of question objects
 */
function loadQuestions(filePath) {
  try {
    // Read raw file content synchronously
    const raw = fs.readFileSync(filePath, 'utf-8');
    const questions = JSON.parse(raw);

    // Guard: must be a non-empty array
    if (!Array.isArray(questions) || questions.length === 0) {
      throw new Error('Questions file not found or empty');
    }

    return questions;
  } catch (err) {
    // Re-throw with a clear message so caller can display it
    throw new Error(`Questions file not found or empty: ${err.message}`);
  }
}

/**
 * Shuffles an array in-place using the Fisher-Yates algorithm.
 * Returns the same array reference after shuffling.
 * @param {Array} arr - The array to shuffle
 * @returns {Array} The shuffled array
 */
function shuffleQuestions(arr) {
  // Walk backwards from the last element
  for (let i = arr.length - 1; i > 0; i--) {
    // Pick a random index from 0 to i (inclusive)
    const j = Math.floor(Math.random() * (i + 1));
    // Swap elements at i and j
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Displays a single question with its choices in yellow text.
 * @param {Object} question - Question object with question, choices, answer, category fields
 * @param {number} index - Zero-based index of this question in the current set
 * @param {number} total - Total number of questions in this round
 * @returns {void}
 */
function displayQuestion(question, index, total) {
  console.log('');
  // Print the question header in yellow
  console.log(chalk.yellow(`Question ${index + 1} of ${total}: ${question.question}`));
  console.log(chalk.yellow(`Category: [${question.category}]`));
  console.log('');

  // Print each choice on its own line
  question.choices.forEach((choice) => {
    console.log(chalk.white(`  ${choice}`));
  });
  console.log('');
}

/**
 * Validates that the player's answer is one of A, B, C, or D.
 * Throws a custom error if the answer is invalid.
 * @param {string} answer - The uppercased answer string entered by the player
 * @returns {string} The validated answer (unchanged)
 */
function validateAnswer(answer) {
  if (!VALID_ANSWERS.includes(answer)) {
    throw new Error(`Invalid answer: must be A, B, C or D (got "${answer}")`);
  }
  return answer;
}

/**
 * Recursively computes n! (n factorial).
 * Base case: factorial(0) = 1, factorial(1) = 1.
 * Used to calculate streak bonus multipliers.
 * @param {number} n - Non-negative integer to compute factorial of
 * @returns {number} n!
 */
function factorial(n) {
  // Base case: 0! and 1! are both 1
  if (n <= 1) return 1;
  // Recursive step: n! = n * (n-1)!
  return n * factorial(n - 1);
}

/**
 * Uses .reduce() and .map() on the results array to compute summary data.
 * @param {Array<Object>} results - Array of result objects: { question, correct, playerAnswer, correctAnswer }
 * @returns {{ totalCorrect: number, summary: Array<string> }} Aggregated score and formatted summary lines
 */
function calculateResults(results) {
  // Use .reduce() to sum correct answers into a single total
  const totalCorrect = results.reduce((acc, r) => acc + (r.correct ? 1 : 0), 0);

  // Use .map() to build a formatted summary string for each question
  const summary = results.map((r, i) => {
    const status = r.correct
      ? chalk.green('✓ Correct')
      : chalk.red(`✗ Wrong (Answer: ${r.correctAnswer})`);
    return `  Q${i + 1}: ${r.question.slice(0, 45)}... → ${status}`;
  });

  return { totalCorrect, summary };
}

/**
 * Displays the final results screen including score, performance grade,
 * and a per-question summary table.
 * @param {string} playerName - The name the player entered at the start
 * @param {Array<Object>} results - Array of result objects from the game loop
 * @param {number} total - Total number of questions asked this round
 * @returns {void}
 */
function displayResults(playerName, results, total) {
  const { totalCorrect, summary } = calculateResults(results);
  const percentage = Math.round((totalCorrect / total) * 100);

  console.log('');
  console.log(chalk.blue('═'.repeat(52)));
  console.log(chalk.blue(`  FINAL RESULTS — ${playerName.toUpperCase()}`));
  console.log(chalk.blue('═'.repeat(52)));
  console.log(chalk.blue(`  Score: ${totalCorrect} / ${total}  (${percentage}%)`));

  // Choose performance message based on percentage bracket
  let grade;
  if (percentage >= 90) {
    grade = 'Excellent! 🏆';
  } else if (percentage >= 70) {
    grade = 'Good job! 👍';
  } else if (percentage >= 50) {
    grade = 'Keep practicing! 📚';
  } else {
    grade = 'Keep trying! 💪';
  }

  console.log(chalk.blue(`  ${grade}`));
  console.log(chalk.blue('─'.repeat(52)));

  // Print per-question summary built by .map() in calculateResults()
  console.log(chalk.white('  Question Summary:'));
  summary.forEach((line) => console.log(line));

  console.log(chalk.blue('═'.repeat(52)));
  console.log('');
}

/**
 * Prompts the player to play again and returns their boolean response.
 * @returns {boolean} true if the player wants to play again, false otherwise
 */
function askPlayAgain() {
  const response = readlineSync.question(chalk.cyan('Play again? (yes / no): ')).trim().toLowerCase();
  return response === 'yes' || response === 'y';
}

/**
 * Main entry point. Orchestrates the full quiz: welcome banner,
 * question loading, category selection, game loop, and results.
 * Calls itself recursively via askPlayAgain() to support replay.
 * @returns {void}
 */
function main() {
  // ── Welcome banner ──────────────────────────────────────────────────────────
  console.log('');
  console.log(chalk.cyan('╔══════════════════════════════════════════╗'));
  console.log(chalk.cyan('║       JAVASCRIPT TERMINAL QUIZ GAME      ║'));
  console.log(chalk.cyan('║          CSE 310 — BYU-Idaho             ║'));
  console.log(chalk.cyan('╚══════════════════════════════════════════╝'));
  console.log('');

  // ── Load questions from disk with error handling ────────────────────────────
  let allQuestions;
  try {
    allQuestions = loadQuestions(QUESTIONS_FILE);
  } catch (err) {
    console.log(chalk.red(`ERROR: ${err.message}`));
    process.exit(1);
  }

  // ── Player name ─────────────────────────────────────────────────────────────
  const playerName = readlineSync.question(chalk.cyan('Enter your name: ')).trim() || 'Player';

  // ── Category selection ───────────────────────────────────────────────────────
  console.log('');
  console.log(chalk.cyan('Available categories:'));
  CATEGORIES.forEach((cat, i) => console.log(chalk.white(`  ${i + 1}. ${cat}`)));
  console.log('');

  const catInput = readlineSync.question(chalk.cyan('Choose a category (name or number): ')).trim();

  // Resolve the chosen category either by number or by name match
  let chosenCategory;
  const catIndex = parseInt(catInput, 10);
  if (!isNaN(catIndex) && catIndex >= 1 && catIndex <= CATEGORIES.length) {
    chosenCategory = CATEGORIES[catIndex - 1];
  } else {
    // Case-insensitive match against the CATEGORIES list
    chosenCategory = CATEGORIES.find(
      (c) => c.toLowerCase() === catInput.toLowerCase()
    ) || 'All';
  }

  console.log(chalk.cyan(`\nCategory selected: ${chosenCategory}\n`));

  // Use .filter() to narrow questions to the chosen category
  const filtered =
    chosenCategory === 'All'
      ? allQuestions
      : allQuestions.filter((q) => q.category === chosenCategory);

  if (filtered.length === 0) {
    console.log(chalk.red(`No questions found for category "${chosenCategory}". Exiting.`));
    return;
  }

  // Shuffle so each round feels fresh
  const questions = shuffleQuestions([...filtered]);
  const total = questions.length;

  // Use .forEach() to announce the question list being loaded (module requirement)
  const questionTexts = questions.map((q) => q.question);
  console.log(chalk.white(`Loading ${total} question(s):`));
  questionTexts.forEach((text, i) => console.log(chalk.gray(`  ${i + 1}. ${text}`)));
  console.log('');

  // ── Game loop ────────────────────────────────────────────────────────────────
  const results = [];   // accumulate per-question result objects
  let streak = 0;        // consecutive correct answers
  let totalBonusPoints = 0;

  for (let i = 0; i < questions.length; i++) {
    const question = questions[i];

    // Display question and choices
    displayQuestion(question, i, total);

    // Prompt player, retry on invalid input
    let playerAnswer;
    while (true) {
      const raw = readlineSync.question(chalk.cyan('Your answer (A/B/C/D): ')).trim().toUpperCase();
      try {
        playerAnswer = validateAnswer(raw);
        break; // valid input — exit retry loop
      } catch (err) {
        // Friendly message for invalid answer
        console.log(chalk.red(`  ⚠  ${err.message}. Please try again.`));
      }
    }

    const isCorrect = playerAnswer === question.answer;

    if (isCorrect) {
      streak++;
      // Cap streak bonus at MAX_STREAK_BONUS to keep numbers manageable
      const bonusStreak = Math.min(streak, MAX_STREAK_BONUS);
      const bonus = factorial(bonusStreak);
      totalBonusPoints += bonus;
      console.log(chalk.green(`  ✓ Correct! Streak: ${streak} → Bonus multiplier: ${bonus}`));
    } else {
      streak = 0;
      console.log(chalk.red(`  ✗ Wrong! The correct answer was ${question.answer}`));
    }

    // Record result for summary
    results.push({
      question: question.question,
      correct: isCorrect,
      playerAnswer,
      correctAnswer: question.answer,
    });
  }

  // ── Display final results ────────────────────────────────────────────────────
  displayResults(playerName, results, total);
  console.log(chalk.blue(`  Total bonus points earned: ${totalBonusPoints}`));
  console.log('');

  // ── Play again? ──────────────────────────────────────────────────────────────
  if (askPlayAgain()) {
    main(); // restart the whole game
  } else {
    console.log(chalk.cyan('\nThanks for playing! Goodbye.\n'));
  }
}

// ── Start the game ────────────────────────────────────────────────────────────
main();
