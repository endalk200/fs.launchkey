import { RegistryProvider } from "@effect/atom-react";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { render } from "@testing-library/react";
import type { Atom } from "effect/reactivity";
import type { ReactNode } from "react";

/**
 * Renders `ui` inside a memory router (so `<Link>` works) and an Atom
 * registry seeded with `initialValues`, e.g. a fake runtime layer.
 */
export const renderWithProviders = async (
  ui: ReactNode,
  options: {
    readonly initialValues?: Iterable<readonly [Atom.Atom<any>, any]>;
  } = {},
) => {
  const router = createRouter({
    routeTree: createRootRoute({ component: () => ui }),
    history: createMemoryHistory(),
  });
  const result = render(
    <RegistryProvider initialValues={options.initialValues ?? []}>
      <RouterProvider router={router} />
    </RegistryProvider>,
  );
  await router.load();
  return result;
};
