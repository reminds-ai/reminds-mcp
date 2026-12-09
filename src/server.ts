import { FastMCP } from 'fastmcp';
import isHtml from 'is-html';
import { z } from 'zod';

import { createFleeting, getFleeting } from './fleeting.js';
import { memoSearchNotesParametersSchema } from './memo-search-params.js';
import { getNotes, searchNotes } from './memo.js';

const server = new FastMCP({
  instructions:
    'Official MCP server for reminds (https://reminds-app.com), a local-first AI card notes app. ' +
    'reminds separates temporary fleeting notes from permanent 400-character card notes. ' +
    'Workflow: (1) To answer questions or recall ideas from the user’s permanent notes, call ' +
    'search_notes first to get matching note GIDs, then call get_notes with those GIDs to read ' +
    'their full titles and Markdown bodies. ' +
    '(2) To save a new quick thought or summary, call create_fleeting ONLY when the user ' +
    'explicitly asks to record it, passing valid HTML content. ' +
    '(3) To inspect a specific fleeting note by its numeric ID, call get_fleeting. ' +
    'This server never modifies or deletes permanent notes.',
  name: 'reminds-mcp',
  version: '1.2.3',
});

server.addTool({
  annotations: {
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: true,
    readOnlyHint: false,
    title: 'Create Fleeting Note',
  },
  description:
    'Create a new temporary fleeting note in reminds using valid HTML content. ' +
    'Use this tool only when the user explicitly asks to save a thought, quote, or summary ' +
    'to reminds. Returns a confirmation string containing the numeric fleeting note ID (gid). ' +
    'Does not modify or delete existing permanent card notes.',
  execute: async (params) => {
    const { content } = params;
    const response = await createFleeting(content);
    return response;
  },
  name: 'create_fleeting',
  parameters: z.object({
    content: z
      .string()
      .describe(
        'Fleeting note body in valid HTML format (for example, ' +
          '"<p>Key takeaway from today’s reading.</p>" or "<ul><li>Item 1</li></ul>"). ' +
          'Plain text without HTML tags is rejected.',
      )
      .refine((content) => isHtml(content), {
        message: 'content must be in HTML format',
      }),
  }),
});

server.addTool({
  annotations: {
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
    readOnlyHint: true,
    title: 'Get Fleeting Note',
  },
  description:
    'Retrieve the raw HTML content of a single temporary fleeting note in reminds by its ' +
    'numeric ID (returned by create_fleeting or provided by the user). ' +
    'Returns the HTML body wrapped in a fenced html code block. ' +
    'For permanent card notes, use search_notes and get_notes instead.',
  execute: async (params) => {
    const { id } = params;
    const response = await getFleeting(id);
    return `\`\`\`html\n${response}\n\`\`\``;
  },
  name: 'get_fleeting',
  parameters: z.object({
    id: z
      .number()
      .int()
      .positive()
      .describe(
        'Positive integer ID (gid) of the fleeting note to fetch (for example, 12345).',
      ),
  }),
});

server.addTool({
  annotations: {
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
    readOnlyHint: true,
    title: 'Search Notes',
  },
  description:
    'Search permanent card notes in reminds by semantic similarity. Returns a JSON array of ' +
    'matching note GIDs, which can then be passed to get_notes to read full Markdown contents. ' +
    'Supports "qa" (precise answers) and "retrieval" (broad recall) modes plus optional ' +
    'filters for time range, tags, pinned state, attachments, recycle state, or review counts.',
  execute: async (params) => {
    const mode = params.mode ?? 'retrieval';
    const gids = await searchNotes(
      params.query,
      mode,
      params.limit,
      params.filters,
    );
    return JSON.stringify(gids);
  },
  name: 'search_notes',
  parameters: memoSearchNotesParametersSchema,
});

server.addTool({
  annotations: {
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: true,
    readOnlyHint: true,
    title: 'Get Notes',
  },
  description:
    'Batch-fetch full permanent card notes in reminds by their numeric GIDs (up to 25 per ' +
    'call, typically obtained from search_notes). Returns a JSON array containing each note’s ' +
    'title and Markdown content.',
  execute: async (params) => {
    const notes = await getNotes(params.gids);
    return JSON.stringify(notes);
  },
  name: 'get_notes',
  parameters: z.object({
    gids: z
      .array(z.number().int().positive())
      .min(1)
      .max(25)
      .describe(
        'Non-empty array of 1 to 25 positive integer note GIDs to retrieve ' +
          '(for example, [101, 205]).',
      ),
  }),
});

server.start({
  transportType: 'stdio',
});
