# react-tracked-effect

[![npm version](https://img.shields.io/npm/v/react-tracked-effect.svg)](https://www.npmjs.com/package/react-tracked-effect)

A drop-in replacement for `useEffect` that makes your effects easy to track:

1. **Named effects in the console.** Give each effect a name and see when it starts and cleans up.
2. **Performance timings.** Each run of an effect is recorded with the browser Performance API, so you can see how long one effect (or several together) took in DevTools.

Works with React 18+ and Next.js. It does nothing in production builds.

## Install

```bash
npm i react-tracked-effect
```

## Usage

Replace `useEffect` with `useTrackedEffect` and add a name as the third argument:

```tsx
import { useState } from 'react';
import { useTrackedEffect } from 'react-tracked-effect';

function UserProfile({ userId }: { userId: string }) {
  const [user, setUser] = useState(null);

  useTrackedEffect(() => {
    fetch(`/api/users/${userId}`)
      .then((res) => res.json())
      .then(setUser);
  }, [userId], 'fetchUser');

  return <div>{user?.name}</div>;
}
```

## Console output

```text
🚀 fetchUser started        ← component mounts
🧹 fetchUser cleaned up     ← userId changes...
🚀 fetchUser started        ← ...and the effect runs again
🧹 fetchUser cleaned up     ← component unmounts
```

In development with `<StrictMode>`, React runs every effect twice on mount, so you'll see an extra `started` / `cleaned up` pair at the start.

![Console output](media/image-1.png)

## Performance timings

Each run of an effect, from start to cleanup, is saved as a performance measure named `📊 Effect: <name>`.

**In DevTools:** open the **Performance** tab, record, and look at the **Timings** track:

![Performance timings](media/image.png)

**In code:**

```ts
// All runs of one effect
performance.getEntriesByName('📊 Effect: fetchUser');

// All tracked effects
performance
  .getEntriesByType('measure')
  .filter((m) => m.name.startsWith('📊 Effect:'));
```


## Demo

### Console Ouput

![Console Output](media/console-demo.gif)


### Performance reports

![Performance reports](media/performance-demo.gif)


## Options

An optional fourth argument controls what gets tracked:

```ts
useTrackedEffect(effect, deps, name, { enabled, log });
```

| Option    | Type      | Default                        | What it does                                                      |
| --------- | --------- | ------------------------------ | ----------------------------------------------------------------- |
| `enabled` | `boolean` | `true` in dev, `false` in prod | Turns all tracking (console messages and timings) on or off.      |
| `log`     | `boolean` | `true`                         | Turns the console messages on or off. Timings are still recorded. |

Your effect always runs normally. These options only change what gets tracked.

### Hide the console messages for a noisy effect

For an effect that runs often (polling, timers, subscriptions), turn off the console messages but keep the timings:

```tsx
useTrackedEffect(() => {
  const id = setInterval(refreshPrices, 1000);
  return () => clearInterval(id);
}, [], 'pollPrices', { log: false });
```

### Track an effect in a production build

Tracking is off in production by default. Set `enabled: true` to measure an effect in a production or preview build:

```tsx
useTrackedEffect(() => {
  hydrateStore();
}, [], 'hydrateStore', { enabled: true });
```

### Turn off tracking for one effect

```tsx
useTrackedEffect(fn, deps, 'trackingSetup', { enabled: false });
```

## License

MIT
