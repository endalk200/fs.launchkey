import { useAtom } from "@effect/atom-react";
import { Button } from "@launchkey/ui/components/button";
import { Spinner } from "@launchkey/ui/components/spinner";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { Exit } from "effect";
import { AsyncResult } from "effect/reactivity";
import { LogOutIcon } from "lucide-react";

import { signOutAtom } from "./atoms";

export function SignOutButton() {
  const router = useRouter();
  const navigate = useNavigate();
  const [result, signOut] = useAtom(signOutAtom, { mode: "promiseExit" });

  const onClick = async () => {
    const exit = await signOut();
    if (Exit.isSuccess(exit)) {
      await router.invalidate();
      await navigate({ to: "/", replace: true });
    }
  };

  const failed = AsyncResult.isFailure(result) && !result.waiting;

  return (
    <>
      {failed && (
        <span role="alert" className="text-sm text-destructive">
          Sign-out failed. Try again.
        </span>
      )}
      <Button variant="ghost" size="sm" onClick={() => void onClick()} disabled={result.waiting}>
        {result.waiting ? (
          <Spinner data-icon="inline-start" />
        ) : (
          <LogOutIcon data-icon="inline-start" />
        )}
        Sign out
      </Button>
    </>
  );
}
