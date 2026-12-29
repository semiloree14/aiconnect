// The bookshop's catalog and its one search tool, which the MCP server of server.mjs serves to the chat.

export const BOOKS = [
  {
    title: 'The Left Hand of Darkness',
    author: 'Ursula K. Le Guin',
    mood: ['thoughtful', 'cold'],
    pages: 304,
  },
  {
    title: 'Piranesi',
    author: 'Susanna Clarke',
    mood: ['dreamy', 'calm', 'mysterious'],
    pages: 272,
  },
  {
    title: 'The Hobbit',
    author: 'J. R. R. Tolkien',
    mood: ['cosy', 'adventurous'],
    pages: 310,
  },
  {
    title: 'Project Hail Mary',
    author: 'Andy Weir',
    mood: ['funny', 'adventurous', 'hopeful'],
    pages: 496,
  },
  {
    title: 'Gilead',
    author: 'Marilynne Robinson',
    mood: ['calm', 'thoughtful', 'hopeful'],
    pages: 247,
  },
  {
    title: 'The Seven Husbands of Evelyn Hugo',
    author: 'Taylor Jenkins Reid',
    mood: ['romantic', 'emotional'],
    pages: 400,
  },
  {
    title: 'Book Lovers',
    author: 'Emily Henry',
    mood: ['romantic', 'funny'],
    pages: 384,
  },
  {
    title: 'The Midnight Library',
    author: 'Matt Haig',
    mood: ['hopeful', 'thoughtful'],
    pages: 288,
  },
  {
    title: 'Before the Coffee Gets Cold',
    author: 'Toshikazu Kawaguchi',
    mood: ['calm', 'emotional'],
    pages: 224,
  },
  {
    title: 'The Song of Achilles',
    author: 'Madeline Miller',
    mood: ['romantic', 'heartbreaking'],
    pages: 416,
  },
  {
    title: 'The House in the Cerulean Sea',
    author: 'TJ Klune',
    mood: ['cosy', 'hopeful'],
    pages: 400,
  },
  {
    title: 'The Silent Patient',
    author: 'Alex Michaelides',
    mood: ['mysterious', 'suspenseful'],
    pages: 336,
  },
  {
    title: "A Good Girl's Guide to Murder",
    author: 'Holly Jackson',
    mood: ['mysterious', 'adventurous'],
    pages: 400,
  },
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    mood: ['motivational', 'thoughtful'],
    pages: 320,
  },
  {
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    mood: ['hopeful', 'adventurous'],
    pages: 208,
  },
];

// The catalog's mood words, offered to the model as the only values of `mood`.
export const MOODS = [...new Set(BOOKS.flatMap((book) => book.mood))].sort();

// A limit above the longest book filters nothing, so the schema stops there.
const LONGEST_BOOK = Math.max(...BOOKS.map((book) => book.pages));

export const SEARCH_BOOKS = 'search_books';

export const BOOK_TOOLS = [
  {
    name: SEARCH_BOOKS,
    description:
      'Find books in the catalog by mood and maximum length. With no arguments it lists every book.',
    inputSchema: {
      type: 'object',
      properties: {
        mood: {
          type: 'string',
          enum: MOODS,
          description:
            'The mood the visitor asks for. Leave it out for any mood.',
        },
        maxPages: {
          type: 'number',
          maximum: LONGEST_BOOK,
          description:
            'The most pages a book may have. Leave it out for any length.',
        },
      },
    },
    annotations: { readOnlyHint: true },
  },
];

// The page limit the model sent. Numeric strings are accepted too.
export function readMaxPages(value) {
  if (value === undefined || value === null) {
    return { maxPages: Infinity };
  }
  const number =
    typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof number === 'number' && Number.isFinite(number)) {
    return { maxPages: number };
  }
  return {
    error: `maxPages must be a number of pages, such as 300, or left out. It was ${JSON.stringify(
      value
    )}.`,
  };
}

// The books of the mood and the page limit, or the error the model reads when maxPages is not a number.
export function searchBooks(args) {
  const limit = readMaxPages(args.maxPages);
  if ('error' in limit) {
    return limit;
  }
  const mood = typeof args.mood === 'string' ? args.mood.toLowerCase() : null;
  return {
    books: BOOKS.filter(
      (book) =>
        (!mood || book.mood.includes(mood)) && book.pages <= limit.maxPages
    ),
  };
}
