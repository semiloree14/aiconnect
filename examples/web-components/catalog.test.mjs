// The example's book search: page limits, mood filters, and the full catalog.

import assert from 'node:assert/strict';
import test from 'node:test';
import { BOOK_TOOLS, BOOKS, readMaxPages, searchBooks } from './catalog.mjs';

const titles = (found) => found.books.map((book) => book.title);

test('the catalog contains 15 books', () => {
  assert.equal(BOOKS.length, 15);
  assert.equal(searchBooks({}).books.length, 15);
});

test('a limit given as a number or numeric string keeps books that fit', () => {
  assert.deepEqual(titles(searchBooks({ maxPages: 300 })), [
    'Piranesi',
    'Gilead',
    'The Midnight Library',
    'Before the Coffee Gets Cold',
    'The Alchemist',
  ]);

  for (const maxPages of ['300', ' 300 ', '3e2', '300.5']) {
    assert.deepEqual(
      titles(searchBooks({ maxPages })),
      [
        'Piranesi',
        'Gilead',
        'The Midnight Library',
        'Before the Coffee Gets Cold',
        'The Alchemist',
      ],
      maxPages
    );
  }
});

test('mood and page filters work together', () => {
  assert.deepEqual(titles(searchBooks({ mood: 'calm', maxPages: 250 })), [
    'Gilead',
    'Before the Coffee Gets Cold',
  ]);

  assert.deepEqual(titles(searchBooks({ mood: 'romantic' })), [
    'The Seven Husbands of Evelyn Hugo',
    'Book Lovers',
    'The Song of Achilles',
  ]);
});

test('no limit or null finds books of any length', () => {
  assert.equal(searchBooks({}).books.length, 15);
  assert.equal(searchBooks({ maxPages: null }).books.length, 15);
});

test('an invalid page limit returns an error', () => {
  for (const maxPages of [
    '300 pages',
    'abc',
    '',
    true,
    [300],
    'Infinity',
    Number.NaN,
    { pages: 300 },
  ]) {
    const found = searchBooks({ maxPages });
    assert.ok('error' in found, JSON.stringify(maxPages));
    assert.match(found.error, /^maxPages must be a number of pages/);
  }

  assert.equal(
    readMaxPages('300 pages').error,
    'maxPages must be a number of pages, such as 300, or left out. It was "300 pages".'
  );
});

test('the tool description explains how to list the full catalog', () => {
  assert.match(
    BOOK_TOOLS[0].description,
    /With no arguments it lists every book\./
  );
  assert.deepEqual(
    titles(searchBooks({})),
    BOOKS.map((book) => book.title)
  );
});
