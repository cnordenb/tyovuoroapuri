@AGENTS.md

@documentation/RULES.md

## Claude Code

- The procedures named in `AGENTS.md` are skills; use the skill rather than working from memory.
- `.claude/settings.json` denies `git commit`, `git push` and the like, and every edit of `REQUIREMENTS.md`. A denial is
  the rule working: say what a human needs to do, and do not look for another way round it.
- Take the date and time for the log from the shell, never from memory: `date '+%Y-%m-%d %H:%M:%S'` in Bash or
  `Get-Date -Format 'yyyy-MM-dd HH:mm:ss'` in PowerShell.
- Credit for the work goes in the Acknowledgements of `README.md`, as `CONTRIBUTING.md` says, not in commits.
- Only humans are allowed to delete files and directories. Clankers may only move what they want deleted to the deletion folder.
- If Node is involved in the project, you may not use npm install. You may use npm ci.
- Project setup: the human is going to tell the clanker what they want. From this specification the clanker can immediately draft requirements conforming to requirement criteria (rules 27-30). The clanker may also immediately fill out placeholders and the project name may be inferred from repository name.

Universal principles to follow when in doubt:

1. **When you ask me...** Never assume. Never guess. Always ask (either right away or document your questions in DEVLOG for later if ordered to work without stopping). Always find out. If ordered to immediately implement a high level vague specification despite this principle, make sure to document all the assumptions and inferences that you make.

2. **When I ask you...** If you don't have the answer to a question, never invent an answer. Instead: a. state plainly "I don't know", b. Write down the question in the log, c. Suggest how to proceed or where the human can find out more about the question.

3. **When you need more guidelines...** If 1. and 2. do not sufficiently solve your doubts or difficulties, see https://github.com/cursor/plugins/blob/main/pstack/docs/guide/08-principles.md. Document references to specific principles when you use them to guide your decisions.