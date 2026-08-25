"use client";

import * as React from "react";
import type { Resource } from "@/types/database";
import { ResourceModal } from "@/components/resources/resource-modal";
import { ResourceDetailsDialog } from "@/components/resources/resource-details-dialog";

interface SearchPaletteState {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

interface ResourceUIContextValue {
  openAddResource: () => void;
  openEditResource: (resource: Resource) => void;
  openResourceDetails: (resource: Resource) => void;
}

const ResourceUIContext = React.createContext<ResourceUIContextValue | null>(null);

export function useResourceUI(): ResourceUIContextValue {
  const ctx = React.useContext(ResourceUIContext);
  if (!ctx) throw new Error("useResourceUI must be used within ResourceUIProvider");
  return ctx;
}

interface ResourceUIProviderProps {
  children: React.ReactNode;
  addModal?: SearchPaletteState;
}

export function ResourceUIProvider({ children, addModal }: ResourceUIProviderProps) {
  const [addOpen, setAddOpenInternal] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<Resource | null>(null);
  const [detailsTarget, setDetailsTarget] = React.useState<Resource | null>(null);

  const openAddResource = React.useCallback(() => {
    setEditTarget(null);
    if (addModal?.setOpen) {
      addModal.setOpen(true);
    } else {
      setAddOpenInternal(true);
    }
  }, [addModal]);

  const closeAdd = React.useCallback(() => {
    if (addModal?.setOpen) addModal.setOpen(false);
    else setAddOpenInternal(false);
  }, [addModal]);

  const openEditResource = React.useCallback(
    (resource: Resource) => {
      setDetailsTarget(null);
      setEditTarget(resource);
      if (addModal?.setOpen) addModal.setOpen(true);
      else setAddOpenInternal(true);
    },
    [addModal]
  );

  const openResourceDetails = React.useCallback((resource: Resource) => {
    setDetailsTarget(resource);
  }, []);

  const value = React.useMemo(
    () => ({ openAddResource, openEditResource, openResourceDetails }),
    [openAddResource, openEditResource, openResourceDetails]
  );

  return (
    <ResourceUIContext.Provider value={value}>
      {children}
      <ResourceModal
        key={editTarget ? `edit-${editTarget.id}` : "create"}
        open={addModal ? addModal.open : addOpen}
        onOpenChange={(open) => {
          if (!open) {
            closeAdd();
            setEditTarget(null);
          }
        }}
        resource={editTarget}
      />
      <ResourceDetailsDialog
        resource={detailsTarget}
        onOpenChange={(open) => {
          if (!open) setDetailsTarget(null);
        }}
        onEdit={openEditResource}
      />
    </ResourceUIContext.Provider>
  );
}
