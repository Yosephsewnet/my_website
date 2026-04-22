import type { EntityCollection } from "../types/domain";

export const nowIso = () => new Date().toISOString();

export function createCollection<T extends { id: string }>(
  items: T[] = [],
): EntityCollection<T> {
  const byId = Object.fromEntries(items.map((item) => [item.id, item]));

  return {
    byId,
    allIds: items.map((item) => item.id),
    updatedAt: nowIso(),
  };
}

export function upsertEntity<T extends { id: string }>(
  collection: EntityCollection<T>,
  entity: T,
): EntityCollection<T> {
  const exists = collection.allIds.includes(entity.id);

  return {
    byId: {
      ...collection.byId,
      [entity.id]: entity,
    },
    allIds: exists ? collection.allIds : [entity.id, ...collection.allIds],
    updatedAt: nowIso(),
  };
}

export function removeEntity<T extends { id: string }>(
  collection: EntityCollection<T>,
  entityId: string,
): EntityCollection<T> {
  const nextById = { ...collection.byId };
  delete nextById[entityId];

  return {
    byId: nextById,
    allIds: collection.allIds.filter((id) => id !== entityId),
    updatedAt: nowIso(),
  };
}

export function collectionToArray<T extends { id: string }>(
  collection: EntityCollection<T>,
): T[] {
  return collection.allIds
    .map((id) => collection.byId[id])
    .filter((item): item is T => Boolean(item));
}
