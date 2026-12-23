# Coding standards

Read by the reviewer. The type check, the linter and the tests enforce the mechanical rules; these are the judgement calls.

## Japanese content

Keigo answers, Accepted Answers, Example Sentences and the prose of Guides and Form pages must be natural, correct Japanese at the level they state. Check the Japanese itself, not only that the tests pass: a test proves that the engine and the data agree, not that the Japanese is right.

## Domain terms

Use the terms in `GLOSSARY.md` in code, tests, UI text and docs, and none of their _Avoid_ words.

## Comments

- A comment says why, in one line. The code says what.
- A known limit gets a comment in the form `shortcut: <the limit>, <when to upgrade>`.

## Golden Table

Golden Table rows (`src/engine/goldenTable.test.ts`) are hand-written from textbook tables. A row that is generated from `data/rules.json` only compares the rules with themselves.

## Tests

A test that belongs to an issue names it in its title, for example `(issue #30)`.
