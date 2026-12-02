# agentwaves

List the tasks for a feature with their dependencies and the files each touches. AgentWaves groups them into waves that can run in parallel without colliding.

Running several coding agents at once only works if they do not edit the same files or start before their dependencies land. Paste a task list and AgentWaves orders it into waves: every task in a wave is independent and touches different files, so agents can run side by side and you can review each wave before the next starts. It also flags cycles, unknown dependencies and file hot spots. Runs in your browser.

## Run it

Open `index.html`. No build step, nothing leaves the browser.

## Tests

```bash
node test.js
```

The tests load the same logic the page runs (`core.js`, embedded in `index.html`) and check it against hand-computed cases, edge cases and the built-in sample.

## Scope

A planning aid. Review each agent's output before merging the wave.
