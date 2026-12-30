import assert from 'node:assert/strict';
import test from 'node:test';
import { QueryClient, onlineManager } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { ApiError } from '../src/lib/api/error.ts';
import {
  financialMutation,
  FinancialResultUnknownError,
} from '../src/lib/api/financial-mutation.ts';

test(
  'offline financial changes fail immediately and do not run on reconnect',
  { timeout: 1500 },
  async () => {
    const client = new QueryClient();
    let requests = 0;
    const mutation = client.getMutationCache().build(
      client,
      financialMutation(async () => ++requests),
    );
    onlineManager.setOnline(false);
    try {
      await assert.rejects(mutation.execute(), {
        message: /اینترنت قطع است و درخواست ارسال نشد/,
      });
      assert.equal(mutation.state.isPaused, false);
      assert.equal(requests, 0);

      onlineManager.setOnline(true);
      await client.resumePausedMutations();
      assert.equal(requests, 0);

      assert.equal(await mutation.execute(), 1);
      assert.equal(requests, 1);
    } finally {
      onlineManager.setOnline(true);
      client.clear();
    }
  },
);

test('a connection failure during a write has an unknown outcome and is never retried', async () => {
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: 2 } },
  });
  let requests = 0;
  const networkError = new ApiError(
    'Network error',
    undefined,
    new AxiosError('Network Error', AxiosError.ERR_NETWORK),
  );
  const mutation = client.getMutationCache().build(
    client,
    financialMutation(async () => {
      requests++;
      throw networkError;
    }),
  );
  try {
    await assert.rejects(mutation.execute(), FinancialResultUnknownError);
    await client.resumePausedMutations();
    assert.equal(requests, 1);
  } finally {
    client.clear();
  }
});

test('financial errors returned by the server reach the caller unchanged', async () => {
  const error = new ApiError('مبلغ معتبر نیست.', 422);
  const options = financialMutation(async () => {
    throw error;
  });
  await assert.rejects(options.mutationFn(), (received) => received === error);
});
