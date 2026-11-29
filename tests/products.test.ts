/** @jest-environment node */

import { test, expect } from '@jest/globals';

test('products page contains the word Products', async () => {
  const response = await fetch('http://localhost:3001/products-test');
  const html = await response.text();

  expect(response.status).toBe(200);
  expect(html).toMatch('products');
});
