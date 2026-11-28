# react-tracked-effect

[![npm version](https://img.shields.io/npm/v/react-tracked-effect.svg)](https://www.npmjs.com/package/react-tracked-effect)

Track React & Next.js `useEffect` execution and measure lifecycle duration using Performance API marks.

When a screen fires a burst of effects that set state, fetch, or subscribe, it's hard to tell which ones ran, in what order, and how long each one lived. `useTrackedEffect` is a drop-in `useEffect` that logs and times each run. It does nothing in production.

```
🚀 fetchUser started
🚀 syncCart started
🧹 fetchUser cleaned up
🚀 fetchUser started
```

## Install

```bash
npm i react-tracked-effect
```

Requires React 18+. Ships ESM + CJS with types, marked `'use client'` for the Next.js App Router.

## Usage

Swap `useEffect` for `useTrackedEffect` and add a name:

```tsx
import { useTrackedEffect } from 'react-tracked-effect';

useTrackedEffect(() => {
  const ctrl = new AbortController();
  fetch(`/api/users/${id}`, { signal: ctrl.signal }).then(/* ... */);
  return () => ctrl.abort();
}, [id], 'fetchUser');
```

Each run, from start to cleanup, is recorded as a `📊 Effect: <name>` measure. To see the measures:

- **DevTools → Performance**: record a session and look at the **Timings** track.
- **In code**: `performance.getEntriesByType('measure')`.

## API

```ts
useTrackedEffect(effect, deps, name, options?)
```

| Param     | Type                          | Description                                |
| --------- | ----------------------------- | ------------------------------------------ |
| `effect`  | `EffectCallback`              | Same as `useEffect`.                       |
| `deps`    | `DependencyList \| undefined` | Same as `useEffect`.                       |
| `name`    | `string`                      | Label for logs and performance entries.    |
| `options` | `TrackedEffectOptions`        | See below.                                 |

| Option    | Default                              | Description                              |
| --------- | ------------------------------------ | ---------------------------------------- |
| `enabled` | `process.env.NODE_ENV !== 'production'` | Turns marks and logging on or off.    |
| `log`     | `true`                               | Logs start/cleanup to the console.       |

```tsx
// Keep the measures but turn off console output for a noisy effect
useTrackedEffect(fn, deps, 'pollPrices', { log: false });

// Track in a production build too, e.g. while profiling a preview deploy
useTrackedEffect(fn, deps, 'hydrateStore', { enabled: true });
```

## Notes

- Marks are keyed by `name` + `useId()`, so several instances of one component don't collide.
- A measure is recorded at **cleanup**: when deps change or the component unmounts.
- With StrictMode in development, every effect mounts, cleans up, and mounts again. Expect the extra pair of log lines.
- `react-hooks/exhaustive-deps` doesn't check custom hooks by default. To have it check this one, add it to the rule's options:
  ```json
  "react-hooks/exhaustive-deps": ["warn", { "additionalHooks": "useTrackedEffect" }]
  ```

## Example

### Performance report
![demo-performance](images/image.png)

### Console
![Demo console](images/image-1.png)

## License

MIT
