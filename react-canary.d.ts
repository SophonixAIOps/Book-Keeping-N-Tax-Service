/* `ViewTransition` ships in React's canary channel, and its types live in
   `@types/react/canary.d.ts` — which `index.d.ts` does not pull in. Referencing
   it here augments the `react` module rather than overriding `compilerOptions.
   types`, which would drop the automatically included type packages.

   The runtime side needs nothing: Next aliases `react` to its own vendored
   canary build, so the component resolves even though package.json pins the
   stable release. */
/// <reference types="react/canary" />
