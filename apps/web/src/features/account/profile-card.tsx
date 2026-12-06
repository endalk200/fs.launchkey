import { useAtomRefresh, useAtomValue } from "@effect/atom-react";
import type { Profile } from "@launchkey/api";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@launchkey/ui/components/alert";
import { Button } from "@launchkey/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@launchkey/ui/components/card";
import { Skeleton } from "@launchkey/ui/components/skeleton";
import { DateTime } from "effect";
import { AsyncResult } from "effect/reactivity";
import { CircleAlertIcon } from "lucide-react";

import { profileAtom } from "./atoms";

const memberSince = (profile: Profile) =>
  DateTime.formatUtc(profile.createdAt, { dateStyle: "long", locale: "en-US" });

function ProfileDetails({ profile }: { readonly profile: Profile }) {
  return (
    <dl className="grid gap-4 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-8">
      <dt className="text-muted-foreground">Name</dt>
      <dd className="font-medium">{profile.name}</dd>
      <dt className="text-muted-foreground">Email</dt>
      <dd className="truncate font-medium">{profile.email}</dd>
      <dt className="text-muted-foreground">Member since</dt>
      <dd className="font-medium">{memberSince(profile)}</dd>
    </dl>
  );
}

function ProfileSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true">
      <span className="sr-only">Loading profile…</span>
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-4 w-1/3" />
    </div>
  );
}

function ProfileError({
  message,
  onRetry,
}: {
  readonly message: string;
  readonly onRetry: () => void;
}) {
  return (
    <Alert variant="destructive">
      <CircleAlertIcon />
      <AlertTitle>Couldn&apos;t load your profile</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
      <AlertAction>
        <Button variant="outline" size="sm" onClick={onRetry}>
          Retry
        </Button>
      </AlertAction>
    </Alert>
  );
}

/** Loads the profile over Effect RPC and renders every result state. */
export function ProfileCard() {
  const result = useAtomValue(profileAtom);
  const refresh = useAtomRefresh(profileAtom);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your profile</CardTitle>
        <CardDescription>Fetched from the database over Effect RPC.</CardDescription>
      </CardHeader>
      <CardContent>
        {AsyncResult.builder(result)
          .onInitial(() => <ProfileSkeleton />)
          .onSuccess((profile) => <ProfileDetails profile={profile} />)
          .onErrorTag("RpcClientError", () => (
            <ProfileError
              message="We couldn't reach the server. Check your connection and try again."
              onRetry={refresh}
            />
          ))
          .onError((error) => <ProfileError message={error.message} onRetry={refresh} />)
          .onDefect(() => (
            <ProfileError message="Something went wrong. Please try again." onRetry={refresh} />
          ))
          .render()}
      </CardContent>
    </Card>
  );
}
