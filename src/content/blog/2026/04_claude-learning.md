---
title: "Claude Learning"
description: "Lessons learned while using Claude to study, reason, and build software"
date: "2026-12-11"
tags: ["AI", "Learning", "Claude", "Software Development"]
author: "Naveen Kumar"
---

# What is Claude?

Claude is a brilliant AI collaborator developed by Anthropic. What makes Claude such a brilliant collaborator is the combination of what it works from, how it thinks, and what it produces.

- **What Claude works from:** Claude combines the knowledge it learned during training with the context we provide and additional information it retrieves when needed.
- **How Claude thinks:** Claude understands the problem, breaks it down into smaller parts, explores different approaches through reasoning, identifies a suitable solution, and develops a plan to solve it.
- **What Claude produces:** Claude turns ideas into useful outputs in the format we need, such as plans, presentations, and spreadsheets. We are responsible for reviewing and refining Claude's work before sharing it.

## Key Characteristics of Claude

- **Constitutional AI:** Claude is developed using an approach called Constitutional AI, which guides the model to follow a set of principles focused on helpfulness, honesty, and harmlessness. It aims to reduce harmful, unethical, and discriminatory outputs and promote safer, more responsible AI interactions.

- **More Than a Chatbot:** Claude goes beyond basic question-and-answer interactions. It can act as a thinking and problem-solving partner, helping users tackle complex challenges. It supports a wide range of tasks, including research, writing, creative work, coding, summarization and do agentic work. **Agentic work** is when claude work towards a goal, checking its result and taking a decision what to do next.

- **Steerable and Collaborative:** Claude can adapt its responses based on user instructions, preferred tone, writing style, and desired level of detail. This makes it easier to collaborate with the AI, refine ideas, and achieve the desired outcomes through iterative conversations. We can choose a desired model for our work and they vary by capabilities and speed.

- **Available Across Platforms:** Claude is accessible through web browsers, mobile applications, and desktop applications. Users can access their conversations and work across supported platforms, with synchronization depending on their account and application settings.

***

# Claude Capabilities

- **Writing and Content Creation:** Helps with writing social media posts, creating content, drafting emails, and preparing detailed reports and other professional documents.

- **Research and Analysis:** Supports research-oriented tasks, document analysis, and summarization. Its large context window allows it to process substantial amounts of information, making it useful for analyzing lengthy reports, research papers, and multiple documents together. Depending on the model and plan, its context window can support up to 200K or 1M tokens.

- **Coding and Development:** One of Claude's major strengths. It assists with creating desing, creating interactive working prototype, writing code, debugging, refactoring, understanding existing codebases, and developing software applications. With Claude Code, it can also perform coding tasks directly within a development environment.

- **Problem-Solving and Reasoning:** Helps tackle complex problems and cognitively demanding tasks. Its reasoning capabilities allow it to work through multi-step problems, solve challenging mathematical questions, evaluate different approaches, and support strategic decision-making.

- **Learning New Skills:** Acts as a learning companion when exploring new subjects, technologies, or domains. It can explain concepts, provide examples, break down complex topics, and adapt explanations based on the learner's questions and level of understanding.

- **Taking Action:** Claude works through tasks using the apps and tools we give it access to, either once or on a schedule we choose. We can hand off tasks to Claude and review the work it completes.

***

# Ways to Access Claude

- **Claude.ai** – Used for conversations, research, analysis, and creating or editing documents. It is a versatile tool for everyday tasks and productivity.

- **Claude Code** – An agentic coding tool designed primarily for developers. It can generate code, edit existing files, perform file operations, and create Git commits. It is a powerful tool that helps developers automate coding tasks and streamline their day-to-day development workflows.

- **Claude Tag** – Integrates Claude into Slack, allowing users to ask questions and retrieve context from conversations, individual users, channels, and shared files. It helps gather relevant information from previous discussions, providing better context for ongoing conversations and decision-making.

- **Claude Design** – Converts sketches, wireframes, and screenshots into functional prototypes. These prototypes can then be handed over to developers, who can use them as a foundation for further development.

- **Claude for Microsoft 365** – Integrates Claude with Microsoft 365 applications such as Word, Excel, and Outlook. It helps users create, edit, and draft documents, work with spreadsheets, manage emails, and share context across different applications to improve productivity.

***

# Making a Conversation with Claude

## Choosing how to ask

- **Ask and Get an Answer:** We can ask Claude a simple question and get an answer.
*Example:* Ask Claude, "What is the difference between HTTP and HTTPS?"

- **Hand Off a Task:** We can hand off a task to Claude and let it work towards completion.
*Example:* Ask Claude to analyse an Excel file, identify trends, and prepare a summary report.

- **Think Together:** We can think through a task with Claude to gain a better understanding and clarity before taking action.
*Example:* Discuss with Claude how to design a software application, explore different architectural approaches, and decide which one best fits our requirements.

## Set a Goal

We communicate with Claude through prompts. A single prompt can lead Claude in many different directions depending on how it interprets our request. To get the desired outcome, we need to set a clear goal by defining two things:

- **What you want:** Clearly describe the result you expect and what it should achieve.
- **What good looks like:** Define the standards, structure, and constraints the output should follow.

**Example questions:**

- **What you want:** "Write a blog post explaining what the Internet is and how it works."
- **What good looks like:** "Write for beginners using simple English, explain concepts step by step with practical examples, and organize the content with clear headings and bullet points."

## Bringing Context

In the goal, we define only what we want and how we want it. In the context, we provide additional information that helps Claude understand our goal better. This may include facts, priorities, background information, and relevant files.

- **What files have context:** We can attach files manually or use connectors to give Claude access to apps such as Google Drive. Claude can refer to and analyse relevant files to understand the subject better.
- **What only we know:** We can provide information that is not available in the files but is important to the task. If Claude needs more clarity, it can ask follow-up questions to gather the missing information.

## Refine the draft

We should treat what Claude produces as a first draft, even when it looks complete. We can refine it further through the following approaches:

- **Ask follow-up questions:** Explore the topic from a different angle or ask Claude to explain the reasoning behind its decisions.
*Example:* "Why did you choose this approach? Are there any alternative solutions?"

- **Give feedback:** Tell Claude what worked well and what needs improvement. This helps it produce a better version in the next draft.
*Example:* "The explanation is good, but simplify the technical terms and add more practical examples."

- **Add new information:** Provide additional details or decisions that were not covered in the initial prompt but are important to the task.
*Example:* "Also consider that the application must support mobile devices and handle 10,000 concurrent users."

## Verify the result

Refining helps shape the work to meet our goals. Like any AI model, Claude can make mistakes, so we should verify its work before fully relying on it.

- **Accuracy:** Facts, numbers, dates, and quotes should match their original and current sources. We can ask Claude to identify where the information comes from and cross-check it against the source, or verify it manually.
- **Completeness:** We can ask Claude to identify any missing details and check whether the results fully align with what we asked for and the goals we want to achieve.
- **Reasoning:** We can ask Claude to explain the reasoning behind its solution, including how it reached its conclusions and what assumptions it made. Its conclusions should be supported by facts and sound reasoning.

***

# Connectors (Now called Plugins)

Work-related live information is spread across multiple places, such as Google Drive, Gmail, chats, and calendars. This information changes frequently as we collaborate and work as a team. We can connect these apps to Claude so it can access the latest information and use it while working with us. These integrations are called **Connectors**.

Connectors bring several capabilities to Claude:

- **Up-to-date information:** Claude can access the latest information from connected apps and use it while working with us.
- **Sources we can check:** We can check where Claude gets its information from. If Claude does not provide the sources proactively, we can ask it to show them.
- **Changes we can approve:** Claude can also make changes in connected apps, such as sending messages in Slack or updating data in Google Sheets. Depending on the permissions granted, Claude may ask for our approval before making these changes.

## Set Up a Connector

To add a connector, open Claude and select **Plugins** from the `+` menu in the prompt box.

![Open Plugins from the Claude prompt menu](/images/claude-learning/plus-menu.png)

The Plugins window lists the plugins included in your account under **Your plugins**, with a **Popular plugins** section for discovering other integrations.

![Browse available Claude plugins](/images/claude-learning/popular-plugins.png)

Choose an integration to open its details and begin setup. For example, Google Drive is listed as a connector from Google:

![Google Drive listed as a Claude plugin](/images/claude-learning/claude-plugins.png)

Claude then asks you to sign in with Google and review the access the connector will receive. Grant access only for the actions and data you are comfortable using:

![Review Claude's Google Drive permissions](/images/claude-learning/google-drive-permissions.png)

After connecting Google Drive, it becomes available in Claude. You can then refer to files in the prompt while Claude uses the integration and the permissions you granted:

![Using the Google Drive connector in a Claude conversation](/images/claude-learning/google-drive-example.png)

## Permission for Connectors

- We connect Claude to apps using your own account, so it has only the permissions we have.
- When connecting an app, we can set the scope, choose which actions need prior approval, and decide how much autonomy to give Claude.
- We can disconnect an app at any time, which immediately removes Claude's access to it.

***

# Artifacts

Artifacts are shareable outputs that we create by collaborating with Claude. We can edit them and share them with others. Examples include docs, slides, sheets, designs, data and whiteboards. Claude builds artifacts using information from our conversations, files, and connected apps.

![Claude creates a senior developer resume template in Claude Docs](/images/claude-learning/claude-resume-artifact.png)

- **A first version** of the artifact is built from the context we have already given. We always have something to start with, so we're not starting from scratch.
- **Edit without starting over.** We can edit or restructure the whole content without starting over.
- We can revise the artifacts together when we have new information to add, so we can **always come back to them**.

## Ways to Edit Artifacts

We can edit artifacts in three ways:

- Ask in the conversation.
- Leave a comment and tag Claude.
- Edit the artifacts manually.

## Sharing Essentials

- **Privacy:** Our artifacts stay private until we share them.
- **Visibility:** Viewers don't see our conversation with Claude. Some older Team and Enterprise artifacts expose its files, so we check them before sharing.
- **Least access:** We give only the access each person needs: View, Commenter, Contributor (adds or changes data) or Editor (can ask Claude for changes).
- **Organization limits:** On Team and Enterprise, sharing outside the organization depends on whether it's allowed.
- **Export:** An exported file is a separate copy and won't receive later updates.

***

# Projects

Some goals take months to reach and require multiple conversations. Each conversation needs the initial background and context from previous discussions to build further.

This is where **Claude Projects** come into the picture. It is a dedicated space where we can keep all related work in one place. We start the project with initial context, and Claude builds memory from the conversations as we go. As a result, every conversation draws on the project's instructions, files, and structured memory topics, continuously building on our progress. This allows Claude to pick up right where we left off, giving us one place to come back to.

Beyond that, Claude acts as a **coordinator** for all our requests. For a quick question, the coordinator handles it directly in the main conversation. For larger requests, it splits the work into multiple tasks and hands them over to new threads—or uses existing threads that already have the relevant context. These threads can **run in parallel**, each completing its work independently before reporting back to the main conversation, and we can view the individual thread conversations whenever needed.

If necessary, a thread can also spin up **sub-agents** to handle smaller pieces of work and report back to the thread that created them.

**Project (coordinator) → threads → sub-agents (when needed)**

## Hands-on: adding context to a project

Let's compare what Claude creates for the same prompt with and without project context.

### Create the project

Create a project called **Signup Form** and describe the goal: "I want to create a sign up. So users can sign up to my site."

<img
  src="/images/claude-learning/project-create.png"
  alt="Creating the Signup Form project"
  style="width: min(100%, 640px); margin: 24px auto;"
/>

### Round 1: start with an empty project

Start a new chat in the project and send:

```text
Create a signup form component.
```

![Claude's first signup form response in a new project](/images/claude-learning/project-round-1.png)

The first draft uses React and includes all three fields, but it is JSX rather than TypeScript. It assumes Tailwind, uses an eight-character password minimum, and only provides the `/api/signup` request as optional example code. The screenshot doesn't show whether errors appear below each field.

### Round 2: add instructions and a rules file

Add this to the project's **Instructions**:

```text
You are a frontend developer on our team. Follow the project files and keep explanations short.
```

Add a project file called `rules.md`:

```markdown
- React, TypeScript, Tailwind CSS
- Fields: name, email, password
- Submit to POST /api/signup
- Password needs at least 10 characters
- Show errors below each field
```

![Project instructions and rules.md added to Signup Form](/images/claude-learning/project-context.png)

Start a **new chat** in the project and send the same prompt:

```text
Create a signup form component.
```

![Claude's signup form response with project context](/images/claude-learning/project-round-2.png)

This version uses React and TypeScript, includes all three fields, submits JSON to `/api/signup`, enforces a 10-character password minimum, and reports errors below each field. Check the full code to confirm it uses Tailwind CSS.

***

# Skills

We can teach claude how do a task, same we show somebody. It is our way of working, it is saved, so that Claude can use it. Skill is method we have saved for Claude to follow.

Our way of working, consistent results, no re-explaining.