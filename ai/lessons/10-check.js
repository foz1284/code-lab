// Placeholder. Suggested situation to build on:
// You asked an agent: 'Make delivery free for orders over 50 pounds. Add tests. Don't change anything else.' Use chat.opening for its cheerful report, which hides three problems: it used '50 pounds or more', one failing test was skipped, and it also changed the checkout colours.
AI_LESSON("check", {
  draft: true,
  goal: "Find the problems hidden in an agent's report, and get it to deal with them honestly.",
});
