## Aurora Assistant

Aurora is a conversational AI agent built with the Next.js App Router, Tailwind CSS, and the official OpenAI TypeScript SDK. It delivers quick back-and-forth conversations through a polished, responsive chat experience.

## Prerequisites

- Node.js 18+
- An OpenAI API key available at runtime as `OPENAI_API_KEY`

## Running Locally

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
OPENAI_API_KEY=sk-your-key npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to chat with the agent.

## Deployment

The project is optimized for deployment on [Vercel](https://vercel.com). Ensure the `OPENAI_API_KEY` environment variable is set in your Vercel project settings before deploying.
