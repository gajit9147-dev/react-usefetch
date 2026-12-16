# React useFetch

A small Vite + React app built around a custom hook, `useFetch`, that fetches JSON from a URL and hands the component back three things: `data`, `loading` and `error`.

The demo component, `ProductList`, calls the hook on `https://dummyjson.com/products?limit=30` and renders a responsive grid of product cards (image, title, price), with a loading skeleton and an error state that offers a retry.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build into dist/
npm run preview  # serve the built site
```

## Files

```
src/
  hooks/useFetch.js          the custom hook
  components/ProductList.jsx demo consumer: grid, skeleton, error + retry
  components/ProductList.css styles for the grid and states
  App.jsx, main.jsx, index.css  page shell and global styles
```

## The hook

```js
const { data, loading, error, retry } = useFetch(url);
```

- `data` - the parsed JSON body, or `null` before the first successful response.
- `loading` - `true` while a request is in flight.
- `error` - an `Error` when the request failed, otherwise `null`.
- `retry` - re-runs the same request (used by the Retry button).

## Decisions

**`useCallback` + `AbortController`.** The fetcher is wrapped in `useCallback` keyed on the URL, so the `useEffect` that runs it only fires when the URL really changes (or when a retry bumps a counter). Each effect run creates its own `AbortController` and aborts it in the cleanup, so leaving the component, or switching URLs mid-flight, cancels the old request. Every `setState` after the `await` is guarded by `signal.aborted`, so a late response can never overwrite fresher state. An abort is treated as a cancellation, not an error, so unmounting does not flash a red message.

**Non-OK responses are errors.** `fetch` resolves even on a 404 or 500, so the hook checks `response.ok` and throws `Request failed with status <code>`. That keeps the "did it actually work" decision inside the hook instead of in every component.

**Loading and error are separate state.** A single `status` string would be tidier, but two booleans/objects make the render logic obvious: `loading` drives the skeleton, `error` drives the message, and they are mutually exclusive because the hook clears `error` when a request starts and clears `loading` when it ends. The component never has to guess.

**Retry is a counter, not a re-implementation.** `retry()` bumps `reloadKey`, which is a dependency of the effect, so the effect re-runs and the normal cleanup aborts the previous attempt. The component just calls `retry` and does not need to know how fetching works.

**Images and missing data are handled.** The API returns `images` as an array, and some entries are dead links. The card takes the first absolute URL, falls back to a hatched "No image" tile when there is none, and swaps to that tile if the image fails to load, so the grid never collapses. A missing title or a non-numeric price gets a readable fallback instead of "undefined".

**Styling.** Plain CSS with custom properties, `grid-template-columns: repeat(auto-fill, minmax(...))` for the responsive grid (two columns at phone width, more as it widens), and a `prefers-reduced-motion` guard on the skeleton shimmer. No UI library, so there is nothing between the hook and the page.

**On the API endpoint.** The brief's example endpoint, `https://api.escuelajs.co/api/v1/products` (Platzi Fake Store), has been down since 18 November 2026 - the hostname no longer resolves, so `fetch` rejects with "Failed to fetch" before any HTTP status comes back. The hook is unchanged and takes any URL; the demo points at `dummyjson.com/products`, which returns the same fields the brief describes (`title`, `price`, `images[]`). The component accepts either a bare array or an envelope like `{ products: [...] }`, so swapping the URL back is a one-line change.

**What I would add next.** Caching or de-duplicating identical requests, a request timeout via `AbortSignal.timeout`, optimistic retry with backoff, pagination or a search box over the product list, and tests with Vitest + MSW covering the success, error and abort paths.
