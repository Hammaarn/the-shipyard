"use client";

import { useEffect } from "react";
import { useCommunityStore } from "@/lib/store";

export function CommunitySyncBootstrap() {
  const syncFromServer = useCommunityStore((state) => state.syncFromServer);

  useEffect(() => {
    void syncFromServer();
  }, [syncFromServer]);

  return null;
}
